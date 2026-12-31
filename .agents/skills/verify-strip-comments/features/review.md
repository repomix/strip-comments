# Independent comparison prompt

Give the reviewer the checkout and the affected language names. Ask for an
independent search before showing it the generated differences.

> Compare the published package installed as `strip-comments-release` with
> this checkout's freshly built `./index.js`. Read the version from the
> alias. Use identical language names and options with `preserveNewlines: true`.
> Set `typescript` to false for JavaScript and true for TypeScript. Enable
> `jsx` for JavaScript and TSX. Use `scss` for SCSS and `sass` for indented Sass.
>
> Find valid inputs where head is worse. Start from the language grammar,
> try both readings of ambiguous punctuation, vary whitespace and identifier
> endings, and follow the first expression with another quoted marker and a
> real comment. Check that an independent parser accepts the original.
> Compare non-comment tokens even when both outputs parse. Prioritize lost
> code, literal data, token joins, broken syntax, exceptions and superlinear
> growth. Report retained comments separately. Never execute sample code.
>
> Then inspect `test/compat/release-changes.json`, the JSONL differences and
> both `known-limitations.test.ts` files. The historical 2.6.0 checks skip
> changed syntax. Agreement with the release can hide an existing bug.
> Deliberate choices include Python docstring removal and preserving
> ambiguous text. Verify that each recorded reason covers the actual changes.
>
> For each distinct cause, give the language and options, shortest input,
> exact release and head outputs, parser evidence and the responsible rule.
> Distinguish new losses, pre-existing problems and uncertain cases. State
> what you could not test. Do not edit the checkout.
