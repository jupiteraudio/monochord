#!/bin/sh
# Builds, tests and puts dist/ on the branch gh-pages, which GitHub Pages serves as the site.
set -e
cd "$(dirname "$0")/.."
node tools/build.mjs && npm test >/dev/null
touch dist/.nojekyll
git add -A dist && git diff --cached --quiet || git commit -qm "Build the site"
git push -q origin "$(git subtree split -q --prefix dist HEAD)":refs/heads/gh-pages --force
echo "gh-pages updated"
