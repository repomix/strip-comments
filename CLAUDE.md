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

# Check the API, public output and scanner internals
npm run test:api
npm run test:release
npm run test:scanner
# Also compare private ranges with a local base revision, as CI does
bash test/compat/check-scanner.sh origin/main
# Replay the printed seeds or increase FC_NUM_RUNS and SCANNER_RUNS
FC_SEED=123 SCANNER_SEED=42 npm run test:release
SCANNER_SEED=42 SCANNER_RUNS=100000 npm run test:scanner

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

Use `npm run test:release` to compare the bundle with `strip-comments-release`.
Use identical methods, names and options. Compare strings exactly, including spaces
and line breaks. This checks LF and CRLF fixtures, generated calls, corpus excerpts,
scanner boundaries and mutations, then language syntax and growth. CI runs the full
comparison on Node 26. Other matrix entries use `RELEASE_SUITE=corpus` for the
fixture, generator and corpus checks.

`npm run test:scanner` checks range order, bounds, marks, skim coverage and
agreement with a full scan. Set `SCANNER_REFERENCE` to another checkout's
`build/index.js` to compare all private ranges, including uncertain comments
and JSX tag positions. The local scanner benchmark accepts the same variable.
CI builds the first parent of the merge commit for this comparison. Differences
fail unless a JavaScript, TypeScript, Vue or Svelte change is recorded, in which
case CI warns with examples. Publishing runs the standalone scanner checks.

If a new private range format makes comparison impossible, explain the break
and replace the CI call to `check-scanner.sh` with `npm run test:scanner` for
that transition. Restore it once both sides use the new format.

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
`src/lib/regex/strings.ts` holds the literal rules for most languages. `skipString`
looks up a rule by the first character. A rule can also be a function that reads
the entire literal. `regex/hcl.ts` uses this form for quoted strings and heredocs,
tracking interpolations and template directives. `regex/nix.ts` reads quoted
and indented strings with their own escape rules and tracks nested interpolations.
OCaml also reads literals inside nested comments.

Python, SQL, Ruby, HTML and XML register a `tokenize` reader in `regex/profile.ts`.
`regex/markup.ts` distinguishes text from attribute values. It skips template
expressions, HTML raw text and XML CDATA. Vue interpolations end at the first
`}}`. For Svelte expressions with a slash or backtick, `scanner/scan.ts` reads
to the unmatched closing brace. In components, `sfc.ts`
handles script and style sections before the markup reader runs.
`regex/ruby.ts` distinguishes values, operators and command arguments.
It skips to delimiters and reads the preceding tokens only when context
matters. If an earlier binding or method header could change the decision,
it scans once more with `ruby/locals.ts` tracking scopes and local names.
`ruby/literals.ts` pauses literals for interpolation and starts queued
heredocs at the next physical newline.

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
Run `npm test` and the compatibility commands above. Replay failures with
the printed seeds. Review the full differences with `RELEASE_DIFF` before
recording any group in `test/compat/release-changes.json`. Give each group
a reason and keep intended improvements separate from known tradeoffs.

Record only the groups from fixtures, fixed seeds, language syntax, scanner
boundaries and the pinned `scanner-corpus` package. Other installed files and
fresh samples always run. Their differences fail unless the same language
profile has a recorded change. Review the count and shortest example even
when the check passes. Seed and run-count overrides affect only fresh samples.

### Adding Language Support

To add a new language, define its comment patterns in `src/lib/languages.ts`:

```js
languages.newlang = {
  BLOCK_OPEN_REGEX: /^\/\*/,
  BLOCK_CLOSE_REGEX: /^\*\//,
  LINE_REGEX: /^\/\/.*/
};
```

Then add its literals to `src/lib/regex/strings.ts` or supply a reader like
`src/lib/regex/hcl.ts`. Register the comment patterns and literal rules in `src/lib/regex/profile.ts`.
Add the corresponding forms to `test/support/release-inputs.mts`.

## Publishing

After publishing a new stable release on the main line, bump the exact `strip-comments-release` dev alias
and lockfile with `npm install -D -E strip-comments-release@npm:@repomix/strip-comments@<version>`.
Reset `test/compat/release-changes.json` to `{}`. Run `npm test` and the compatibility
commands on the released sources. Expect zero differences from `npm run test:release`.

The build job checks the tarball against `test/package/files.txt` with `bash test/package/pack.sh`.
CI runs `test/package/consumer.sh` and `test/package/smoke.mjs` in clean directories
with just `package.tgz` and `test/package/` so package imports resolve to the tarball.

Run `.github/workflows/publish.yml` manually from the Actions tab. The npm `dist-tag` defaults to `latest`. Choose `next` for a beta or a separate tag such as `legacy` for a 2.x patch after 3.x becomes current. The workflow refuses prereleases on `latest`.

Only the publish job has OIDC permission. It verifies the packed tarball against the build job's SHA-256 and publishes it with provenance after all CI checks pass. Keep the workflow filename in sync with the npm trusted publisher configuration.
