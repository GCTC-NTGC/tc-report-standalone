# tc-report
A web version of the Talent Cloud results report, in English and French.

This project is built with [Jekyll](https://jekyllrb.com/) and the [Hydrogen](https://hydrogen.design/) CSS design system. The `/_site` folder contains the generated output.

The output is a fully self-contained static site: every link is relative and all fonts, images and scripts are bundled. It can be zipped, downloaded and opened directly in a browser (`file://`), without a web server or an internet connection.

## Building

Requires Node.js and Docker.

```
npm ci
npm run build        # Hydrogen CSS, then Jekyll (in Docker) into _site/
npm run check-links  # verifies every link in _site/ resolves to a file, and none point at a server root
npm run package      # build + check-links, then zips _site/ into dist/tc-report.zip
```

To rebuild on change while editing: `docker run --rm --volume="${PWD}:/srv/jekyll" -it jekyll/jekyll:4.2.0 jekyll build --watch`

## Viewing

Unzip `dist/tc-report.zip` and open `index.html` (the language picker) in a browser.

## Full-report PDFs

`talent-cloud-report-en.pdf` and `talent-cloud-report-fr.pdf` at the repo root are the full report as PDFs. They are hosted separately on the Open Government portal, and are excluded from the build so they don't double the size of the zip.

## `_site` branch

A branch `_site` can be created which contains only the content of the `/_site` folder, with the command `git subtree split --prefix _site -b _site`

For more info on `git subtree`, check out the following links:
- https://gist.github.com/SKempin/b7857a6ff6bddb05717cc17a44091202
- https://www.atlassian.com/git/tutorials/git-subtree
- https://jrsmith3.github.io/merging-a-subdirectory-from-another-repo-via-git-subtree.html

## Licences

Open Sans (`assets/fonts/`) is licensed under the SIL Open Font License; see `assets/fonts/OFL.txt`.
