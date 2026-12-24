# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is `@repomix/strip-comments`, a fork of [strip-comments](https://github.com/jonschlinkert/strip-comments) maintained for use in the Repomix project. It strips line and/or block comments from strings, supporting JavaScript, CSS, HTML, Python, Ruby, and many other languages.

## Commands

```bash
# Run Vitest once (Node ^22.12.0, ^24.0.0 or >=26.0.0)
npm ci --ignore-scripts
npm test

# Compare the scanner with @babel/parser on any directory, with timings
node test/support/differential.js <dir>

# Run the same suite with the 2.5.8 test manifest, then the other CI checks
npm run test:manifest
npm run test:api
npm run test:golden
npm run test:generated

# Run tests with V8 coverage
npm run cover
```

The scanner tests run serially to keep other files from competing with timed cases.
The Babel comparison includes fixtures and installed dependencies. The pinned
`scanner-corpus` alias supplies Lodash source files to keep the corpus above
1,000 files as development tools change.

The API check runs under `node:test` so it can load a module path directly,
for example `node test/compat/api.mjs ./dist/index.js`.

## Architecture

The library uses a parse-then-compile architecture:

- **index.js** - Main entry point exposing `strip()`, `strip.block()`, `strip.line()`, `strip.first()`, and `strip.parse()`
- **lib/parse.js** - Tokenizer that parses input strings into a CST (Concrete Syntax Tree) of nodes
- **lib/compile.js** - Compiles the CST back to a string with comments removed
- **lib/languages.js** - Language-specific regex patterns for comment detection (block open/close, line comments)
- **lib/Node.js** - Node class for CST representation
- **lib/scanner.js** - Dedicated JS/TS/JSX comment scanner behind `language: 'js-scanner'` (with `jsx` and `typescript` options). It builds the same CST shape for `strip.parse`, and compile.js hands its CST back to the scanner's own compile step. The regex path in parse.js and compile.js must stay unchanged for every other language

### Adding Language Support

To add a new language, define its comment patterns in `lib/languages.js`:

```js
exports.newlang = {
  BLOCK_OPEN_REGEX: /^\/\*/,
  BLOCK_CLOSE_REGEX: /^\*\//,
  LINE_REGEX: /^\/\/.*/
};
```

## Publishing

Run `.github/workflows/publish.yml` manually from the Actions tab. The npm `dist-tag` defaults to `latest`. Choose `next` for a beta or a separate tag such as `legacy` for a 2.x patch after 3.x becomes current. The workflow refuses prereleases on `latest`.

Only the publish job has OIDC permission. It verifies the packed tarball against the build job's SHA-256 and publishes it with provenance after all CI checks pass. Keep the workflow filename in sync with the npm trusted publisher configuration.
