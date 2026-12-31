#!/usr/bin/env bash
# On a pull request the first parent of GitHub's merge commit is the base.
set -euo pipefail
mkdir -p tmp
base=$(mktemp -d tmp/scanner-base.XXXXXX)
trap 'rm -rf "$base"' EXIT
git archive "${1:-HEAD^}" src index.d.ts tsconfig.json package.json | tar -x -C "$base"
node_modules/.bin/tsc -p "$base"
SCANNER_REFERENCE="$base/build/index.js" npm run test:scanner
