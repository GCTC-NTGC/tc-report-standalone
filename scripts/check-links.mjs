#!/usr/bin/env node
/**
 * Checks that the built site works when opened from disk (file://).
 *
 * For every HTML and CSS file in _site/, finds each href, src and url(...) and:
 * - fails on root-relative links ("/foo"), which break without a server;
 * - resolves relative links against the file's folder and fails if the target is
 *   missing or is a folder (file:// shows a folder listing, not index.html);
 * - fails on any link to the GC Digital Talent site (talent.canada.ca).
 * External http(s), mailto, tel, data and in-page "#" links are otherwise skipped.
 *
 * Usage: node scripts/check-links.mjs [siteDir]   (default: _site)
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const siteDir = path.resolve(process.argv[2] ?? "_site");

/** Recursively lists every file path under a folder. */
const listFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(dir, entry.name);
    return entry.isDirectory() ? listFiles(entryPath) : [entryPath];
  });

/** Extracts link targets from HTML attributes and CSS/inline-style url(...) calls. */
const extractLinks = (text) => [
  ...[...text.matchAll(/\s(?:href|src)\s*=\s*["']([^"']*)["']/g)].map((match) => match[1]),
  ...[...text.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)].map((match) => match[1]),
];

/** Returns a problem description for one link, or null if it is fine. */
const checkLink = (file, link) => {
  const trimmed = link.trim();
  switch (true) {
    case /talent\.canada\.ca/i.test(trimmed):
      return "links to GC Digital Talent";
    case trimmed === "" || trimmed.startsWith("#"):
    case /^(https?:|mailto:|tel:|data:)/i.test(trimmed):
      return null;
    case trimmed.startsWith("/"):
      return "root-relative link (breaks under file://)";
    default: {
      const targetPath = path.resolve(path.dirname(file), decodeURI(trimmed.split(/[?#]/)[0]));
      const stats = statSync(targetPath, { throwIfNoEntry: false });
      return !stats ? "missing target" : stats.isDirectory() ? "points at a folder, not a file" : null;
    }
  }
};

// Outside a <pre>/<code> context, this site only emits links via the attributes and url() forms above.
const problems = listFiles(siteDir)
  .filter((file) => /\.(html|css)$/.test(file))
  .flatMap((file) =>
    extractLinks(readFileSync(file, "utf8"))
      .map((link) => ({ link, problem: checkLink(file, link) }))
      .filter(({ problem }) => problem)
      .map(({ link, problem }) => `${path.relative(siteDir, file)}: ${problem}: ${link}`),
  );

const uniqueProblems = [...new Set(problems)];
uniqueProblems.forEach((problem) => console.error(problem));
console.log(uniqueProblems.length ? `\n${uniqueProblems.length} broken link(s).` : "All links OK.");
process.exit(uniqueProblems.length ? 1 : 0);
