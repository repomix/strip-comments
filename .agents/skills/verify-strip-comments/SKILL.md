---
name: verify-strip-comments
description: >-
  Compare the built strip-comments package with the pinned npm release on
  generated inputs and public source files. Use for every change to a
  language rule or scanner, before merge and when investigating code loss.
metadata:
  internal: true
---

# Verify strip-comments

Keep a rule only if removing it loses code in a real file. Apply it only
where the text has no other reading. Recognizing a form in one place and
missing it in another is worse than never recognizing it.

Run from the repository root. Rebuild after every edit. Only run trusted builds.

```sh
npm ci --ignore-scripts
npm test
npm run test:api
npm run test:scanner
npm run test:release
```

In `npm test`, the option tests compare all four functions with the release
for combinations of `preserveNewlines`, `keepProtected`, `safe`, `line` and
`block`. The line-break examples specify the layout independently of both builds.

## Review the changes

The release comparison checks exact public outputs on LF and CRLF fixtures,
generated calls, corpus excerpts, scanner mutations and language syntax.
It exercises all four methods, both newline modes and every combination
of `jsx` and `typescript`. It also checks repeated and unclosed delimiters.
A changed group, a stale entry or excessive time growth fails the check.

Use the printed `FC_SEED` and `SCANNER_SEED` values to replay a random run.
Only fixtures, fixed seeds, syntax cases, scanner boundaries and the pinned
`scanner-corpus` files contribute to recorded groups. Fresh samples and other
dependencies run every time. Differences there fail unless a change is recorded
for the same profile, including aliases. Review their count and shortest example.
The scanner check separately compares skim and full ranges. For private
changes, also run `bash test/compat/check-scanner.sh origin/main` to compare
candidate offsets, uncertainty and JSX tag marks with the base build.
Review the warning if a recorded JavaScript, TypeScript, Vue or Svelte
change allows differences from the base. The standalone checks still apply.

```sh
out=$(mktemp -d)
RELEASE_DIFF="$out/diff.jsonl" npm run test:release
# To check an already built revision in a different directory
node test/compat/release.mts "$BUILD_DIR/index.js"
```

Inspect both `group` and `changing` lines in the JSONL, especially any that
lose text. Only `group` lines contribute to the recorded hash. Reduce valid
regressions and add tests. For reviewed changes, copy the reported group
into `test/compat/release-changes.json` with a specific reason. Keep
`known tradeoffs` separate from `intended improvements`. The hash covers
each method, option set, input and both outputs. The shortest examples alone cannot justify it.

## For every Ruby rule change

```sh
scripts=.agents/skills/verify-strip-comments/scripts
node "$scripts/ruby-statements.mjs"
ruby "$scripts/ripper.rb" "$out/diff.jsonl" "$out/worse.jsonl"
```

The first command checks each statement alone, in every ordered pair and
in 20,000 seeded groups of four. The second checks the Ruby differences
from the release comparison above. Use a current Ruby with Ripper. Neither runs in CI.

Ripper compares non-comment tokens with the original for changed outputs
only. Inspect each `worse.jsonl` where the release kept code and head lost
it. The statement command fails on any such program. The release comparison includes
known tradeoffs. `both_lose` and `unreadable` need separate review.

## Check real files

On PRs that touch the build, release pin or check, CI compares the pinned
files and reports up to ten examples, possible losses first. Differences
do not fail CI. Forks get the job summary only. Run the parser checks and
review the full differences manually before merge.

```sh
V=.agents/skills/verify-strip-comments/scripts/verify.mjs
RUNNER_TEMP="$out" node "$V" --ci  # cached comparison without parsers
node "$V" scss sass            # affected languages while iterating
node "$V"                      # full sample before merge
```

Use Git, Node from `.tool-versions`, Python 3.11+ with pip, and a current Ruby
with Ripper. The script downloads [pinned public sources](scripts/repositories.txt)
and parsers into a new temporary directory. It never runs sample code.

Read `summary.json` for coverage, `verdicts.jsonl` for changed files and
`losses.jsonl` for every suspected loss in head. Inspect each linked
`cases/*.json` triple. An `ok` release followed by `syntax`, `tokens` or
`boundary` needs investigation. Review files where both outputs fail and those marked `unreadable`.
See [parser details and limitations](features/parsers.md).

Give a second model the [comparison prompt](features/review.md). Report both
builds, changed and unreadable counts, confirmed losses and their smallest
repros. Delete the temporary directories after saving the evidence.

Generated inputs include invalid fragments. Real files cover only a sample.
Equal outputs can share a bug. Passing either check cannot prove correctness.
