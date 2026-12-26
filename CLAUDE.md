# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is `@repomix/strip-comments`, a fork of [strip-comments](https://github.com/jonschlinkert/strip-comments) maintained for use in the Repomix project. It strips line and/or block comments from strings, supporting JavaScript, CSS, HTML, Python, Ruby, and many other languages.

## Commands

```bash
# Run Vitest once (Node ^22.18.0, ^24.0.0 or >=26.0.0)
npm ci --ignore-scripts
npm test
npm run typecheck
npm run lint

# Compare the scanner with @babel/parser on any directory, with timings
node test/support/differential.mts <dir>

# Compare the build with the published 2.6.0 baseline
npm run test:api
npm run test:golden
npm run test:generated
npm run test:scanner
# Replay the printed random seed or increase random inputs per seed
SCANNER_SEED=42 SCANNER_RUNS=100000 npm run test:scanner

# Compare first and warm scanner passes locally
node test/support/bench.mts ./index.js

# Run tests with V8 coverage
npm run cover
```

Edit files under `src/`. Run `npm run build` before standalone compatibility checks.
`npm test`, `npm run cover` and `prepare` build automatically. TypeScript emits
CommonJS to the ignored `index.js` and `lib/` paths. Keep Node 10 compatibility
and the handwritten public types in `index.d.ts`.

The scanner tests run serially to keep other files from competing with timed cases.
The Babel comparison includes fixtures and installed dependencies. The pinned
`scanner-corpus` alias supplies Lodash source files to keep the corpus above
1,000 files as development tools change.

The API check runs under `node:test` so it can load a module path directly,
for example `node test/compat/api.mts ./index.js`.

## Architecture

The library uses a parse-then-compile architecture:

- **src/index.ts** - Main entry point exposing `strip()`, `strip.block()`, `strip.line()`, `strip.first()`, and `strip.parse()`
- **src/lib/parse.ts** - Tokenizer that parses input strings into a CST (Concrete Syntax Tree) of nodes
- **src/lib/compile.ts** - Compiles the CST back to a string with comments removed
- **src/lib/languages.ts** - Language-specific regex patterns for comment detection (block open/close, line comments)
- **src/lib/Node.ts** - Node class for CST representation
- **src/lib/scanner.ts** - CommonJS entry for `language: 'js-scanner'`. It exports `scanComments`, `parseScanner` and `stripScanner`.
- **src/lib/scanner/** - Internal JS/TS/JSX scanner. `scan.ts` finds comment ranges using the character classes, keywords and constants in `chars.ts`. `filter.ts` drops uncertain ranges after the scan. `types.ts` defines shared scan metadata and slash records.
  - `scanComments` creates one flat `State` from `state.ts` after the hashbang. The loop dispatches JSX to `jsx.ts` and words, numbers and private names to `words.ts`. Handlers advance the position or change the mode on that same instance.
  - `scanSymbol` saves previous-token flags in locals and dispatches by character. `slash.ts` restores the flags after a comment and distinguishes regex literals from division. `literals.ts` reads strings, templates and comments.
  - `angles.ts` handles comparisons, arrows, type arguments and entry into JSX. `brackets.ts` handles braces, parentheses and square brackets. `punctuation.ts` handles the remaining operators and separators.
  - `lookahead.ts` reads tokens and groups without advancing the scan. `prevToken` records line breaks in `prevNewline`. `functions.ts` recognizes block braces, members and function headers. `typescript.ts` resolves type syntax and generic arrows.
  - `stripScanner` passes ranges directly to `compileScanner` in `emit.ts`.
  - `parseScanner` in `cst.ts` builds the CST for `strip.parse`. `compile.ts` delegates back to the same `compileScanner` through the CST.

Keep the regex path in `parse.ts` and `compile.ts` unchanged for every other language.

### Adding Language Support

To add a new language, define its comment patterns in `src/lib/languages.ts`:

```js
exports.newlang = {
  BLOCK_OPEN_REGEX: /^\/\*/,
  BLOCK_CLOSE_REGEX: /^\*\//,
  LINE_REGEX: /^\/\/.*/
};
```

## Publishing

The build job checks the tarball file list before uploading it. Run `.github/workflows/publish.yml` manually from the Actions tab. The npm `dist-tag` defaults to `latest`. Choose `next` for a beta or a separate tag such as `legacy` for a 2.x patch after 3.x becomes current. The workflow refuses prereleases on `latest`.

Only the publish job has OIDC permission. It verifies the packed tarball against the build job's SHA-256 and publishes it with provenance after all CI checks pass. Keep the workflow filename in sync with the npm trusted publisher configuration.
