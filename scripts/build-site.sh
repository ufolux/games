#!/bin/sh
# Puts every game into _site/, writes the home page from the games' info.json files,
# then checks that each local file a page names is there.
set -eu
cd "$(dirname "$0")/.."
rm -rf ./_site
mkdir _site
cp -R home/. _site/
for dir in games/*/; do
  name=$(basename "$dir")
  cp -R "games/$name/game" "_site/$name"
done
node scripts/build-home.js
node scripts/check-site.js
