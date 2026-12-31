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
npm run test:release
```

In `npm test`, the option tests compare all four functions with the release
for combinations of `preserveNewlines`, `keepProtected`, `safe`, `line` and
`block`. The line-break examples specify the layout independently of both builds.

## Review the changes

The fast check compares the exact strings returned by the bundle and
`strip-comments-release` for the same public calls. It covers every profile
and alias, including the four combinations of `jsx` and `typescript`. It uses
`preserveNewlines: true` throughout, with targeted cases for `strip.line`,
`strip.block` and `strip.first`. It also times repeated and unclosed delimiters.
A changed group, a stale entry or excessive time growth fails the check.

```sh
out=$(mktemp -d)
RELEASE_DIFF="$out/diff.jsonl" npm run test:release
# To check an already built revision in a different directory
node test/compat/release.mts "$BUILD_DIR/index.js"
```

Inspect the full JSONL, especially any line that loses text. Reduce valid
regressions and add tests. For reviewed changes, copy the reported group
into `test/compat/release-changes.json` with a specific reason. Keep
`known tradeoffs` separate from `intended improvements`. The hash covers
every input and both outputs. The shortest examples alone cannot justify it.

## For every Ruby rule change

```sh
scripts=.agents/skills/verify-strip-comments/scripts
node "$scripts/ruby-statements.mjs"
ruby "$scripts/ripper.rb" "$out/diff.jsonl" "$out/worse.jsonl"
```

The first command checks 126 statements alone, in every ordered pair and
in 20,000 seeded groups of four. The second checks the Ruby differences
from the fast run above. Use a current Ruby with Ripper. Neither runs in CI.

Ripper compares non-comment tokens with the original for changed outputs
only. Inspect each `worse.jsonl` where the release kept code and head lost
it. The statement command fails on any such program. The fast run includes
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
