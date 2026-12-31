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

# Check the public API and the frozen 2.6.0 outputs
npm run test:api
npm run test:golden
# Compare public outputs with the last release and check unchanged syntax against 2.6.0
npm run test:generated
npm run test:regex
# Compare scanner internals with 2.6.0
npm run test:scanner
# Replay the printed random seed or increase random inputs per seed
SCANNER_SEED=42 SCANNER_RUNS=100000 npm run test:scanner

# Compare all languages with the last published release
npm run test:release

# Compare first and warm scanner passes locally
node test/support/bench.mts ./build/index.js
# CI compares built packages on fixed inputs and tracks main, relative to 2.9.0, under dev/bench on gh-pages.
RUNNER_TEMP="$(mktemp -d)" node .github/scripts/perf-benchmark/bench-run.mjs . "$MAIN_BUILD_DIR"

# Measure V8 coverage of the published bundle
npm run cover
```

Edit files under `src/`. Run `npm run build` before standalone compatibility checks.
`npm test`, `npm run cover` and `prepare` build automatically. TypeScript emits
ES2024 modules to `build/`, inlining const enums. Rollup combines these into
the published `index.js` and preserves comments. Keep the handwritten public
types in `index.d.ts` in sync with both exports. Avoid top-level await so
Node.js 22.18.0 can load the module synchronously with `require()`.

The output checks load the bundle. Only the scanner check needs `build/index.js`
to access private modules. Compare the same public call with `strip-comments-release`
using the same method, input and options. Compare the returned strings exactly,
including spaces and line breaks. The generated and regex checks also compare
with 2.6.0 where the syntax is unchanged. Only the historical checks translate
names such as `js-scanner` and the old `sass`.
The benchmark's `require` series times the first synchronous `require(directory)`
in a fresh Node process, including resolution and evaluation, before calling
`strip`. The directory resolves to `index.js` for both CommonJS and ESM.

The scanner tests run serially to keep other files from competing with timed cases.
The Babel comparison includes fixtures and installed dependencies. The pinned
`scanner-corpus` alias supplies Lodash source files to keep the corpus above
1,000 files as development tools change.

The history page is `.github/scripts/perf-benchmark-history/index.html`, plain HTML
without a build. The history workflow publishes it next to `data.js`. Serve both from
one directory to view it. After editing its script, copy the hash that `npm test`
reports into the content security policy.

The API check runs under `node:test` so it can load a module path directly,
for example `node test/compat/api.mts ./index.js`.

## Architecture

`src/index.ts` exports the same function as `default` and `'module.exports'`.
Only the package root and `./package.json` are public. The callable strips both
comment kinds. Its methods are `block`, `line` and `first`.

For most languages, `src/lib/regex/tokens.ts` matches the patterns in
`src/lib/languages.ts`. The tokenizer and dedicated scanners report both kinds
in source order, without output options. All readers use `[kind, start, end]`
triples for outer comments. In `src/lib/comments.ts`, the low bit distinguishes
lines from blocks and `Kind.Protected` records the language's protection mark.
`src/lib/select.ts` applies `line`, `block`, `keepProtected` and `safe` to these ranges
in place. It returns the ranges unchanged when all comments go.
`src/lib/regex.ts` passes the selection to `regex/emit.ts`, which copies the gaps,
preserves word boundaries and line breaks, and stops after the first removal with `first`.
Both writers use `blockRun` in `src/lib/lines.ts` to remove the lines of one or more
blocks that stand alone, respecting the edges of component sections.
`src/lib/regex/strings.ts` holds a table of string literals per language. `skipString`
skips them, so a new kind of literal is a new row. Languages without a table use the
legacy `QUOTED` pattern.

Dedicated scanners such as `regex/shell.ts`, `regex/yaml.ts` and `regex/sass.ts`
(indented syntax, `scss` is a plain profile) append ranges to the tokenizer's array.

`src/lib/sfc.ts` splits Vue and Svelte components into markup, scripts and styles and delegates each to its language profile.

JavaScript and TypeScript have no regex profile. `jsxByName` in `scanner/scan.ts` lists the
names that go to the scanner. `src/lib/scanner.ts` exports `scanComments`
and `stripScanner`. The following files live in `src/lib/scanner/`.

- `scan.ts` dispatches tokens using `chars.ts`. Handlers share one `State` from
  `state.ts`. `s.frame` holds the delimiter, pending ternaries, class flag and
  the `[` counts at declaration and member list starts. Push reuses frames by
  depth. Type state, the live `[` count, scopes and headers stay on `State`.
- `words.ts` tracks names, numbers and previous-token flags. `slash.ts` uses those
  flags to distinguish regex from division and restores them after comments.
  `literals.ts` reads strings, templates and comments.
- `brackets.ts` opens and closes groups. `functions.ts` recognizes blocks, members
  and headers. `punctuation.ts` handles ternaries, separators and other operators.
- `angles.ts` handles comparisons, arrows, type arguments and JSX entry. `jsx.ts`
  handles tag and child modes. `typescript.ts` probes types and generic arrows.
  `lookahead.ts` probes without advancing `s.i`. Its `prevToken` sets `s.prevNewline`.
- `filter.ts` marks doubtful ranges with `Kind.Uncertain` using slash records from
  `types.ts`. Blocks inside JSX tags carry `Kind.JsxTag` for hyphen handling.
  `stripScanner` passes the selection to `emit.ts`. An uncertain range stays in
  the source but still counts for `first` within its section.

For every rule change and before merge, follow [verify-strip-comments](.agents/skills/verify-strip-comments/SKILL.md).
Run `npm test` and the compatibility commands above. Keep the historical 2.6.0
checks and replay scanner failures with the printed seed. The release comparison
also covers changed syntax and newer languages. Record reviewed differences in
`test/compat/release-changes.json` with a reason per group.

### Adding Language Support

To add a new language, define its comment patterns in `src/lib/languages.ts`:

```js
languages.newlang = {
  BLOCK_OPEN_REGEX: /^\/\*/,
  BLOCK_CLOSE_REGEX: /^\*\//,
  LINE_REGEX: /^\/\/.*/
};
```

Then add its literals to `src/lib/regex/strings.ts` and register both in `src/lib/regex/profile.ts`.
Add the corresponding forms to `test/support/release-inputs.mts`.

`test/golden/hashes.json` is frozen at 2.6.0. List outputs that change on purpose in
`test/golden/changes.json`, with a reason and a hash of the new output.

## Publishing

After publishing a new stable release on the main line, bump the exact `strip-comments-release` dev alias
and lockfile with `npm install -D -E strip-comments-release@npm:@repomix/strip-comments@<version>`.
Reset `test/compat/release-changes.json` to `{}`. Run `npm test` and the compatibility
commands on the released sources. Expect zero differences from `npm run test:release`.
Leave `strip-comments-baseline` at 2.6.0 and keep `test/golden/` unchanged.

The build job checks the tarball against `test/package/files.txt` with `bash test/package/pack.sh`.
CI runs `test/package/consumer.sh` and `test/package/smoke.mjs` in clean directories
with just `package.tgz` and `test/package/` so package imports resolve to the tarball.

Run `.github/workflows/publish.yml` manually from the Actions tab. The npm `dist-tag` defaults to `latest`. Choose `next` for a beta or a separate tag such as `legacy` for a 2.x patch after 3.x becomes current. The workflow refuses prereleases on `latest`.

Only the publish job has OIDC permission. It verifies the packed tarball against the build job's SHA-256 and publishes it with provenance after all CI checks pass. Keep the workflow filename in sync with the npm trusted publisher configuration.
