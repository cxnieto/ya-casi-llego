#!/bin/sh
# Rebuilds stage.js after a change in src/.
cd "$(dirname "$0")" && NODE_PATH=node_modules npx esbuild ../src/stage.js --bundle --minify --format=esm --outfile=../stage.js --legal-comments=eof
