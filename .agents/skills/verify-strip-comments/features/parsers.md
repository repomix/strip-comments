# Reading the sample

Each row in `scripts/repositories.txt` pins a language, GitHub repository,
commit and filename patterns. The script checks out only those patterns,
ignores symlinks, empty files, binary or invalid UTF-8, minified and bundled
filenames and files above 400,000 bytes. It deduplicates content per language.
Both builds use the same options. JavaScript enables JSX and disables TypeScript.
TypeScript enables JSX only for TSX. SCSS and indented Sass have separate samples.

Only files with different outputs reach a parser. Both outputs are judged
against the original. Ruby uses Ripper, SQL uses PostgreSQL via pglast, Sass
and Less use PostCSS dialects, and the other profiles use tree-sitter.
Vue and Svelte script and style bodies get a second parse. Python standalone
triple-quoted strings are ignored. Parser dependencies stay in the run directory.

| Verdict | Meaning |
| --- | --- |
| `unreadable` | The parser rejected the source. No conclusion about either build. |
| `syntax` | The parser accepted the source and rejected the output. |
| `tokens` | Non-comment tokens or parsed style declarations changed. |
| `boundary` | Token boundaries changed but concatenated text matches. |
| `ok` | The parser found no such change. Comments can still remain. |

A row in `losses.jsonl` is a candidate for manual review. The file includes
cases where both builds have problems. The sample excludes unchanged
outputs, so there is no estimate of total defects. Dialects, parser recovery,
whitespace, embedded languages, PostgreSQL dollar-quoted bodies and regex
annotations can mislead token comparisons. No code is evaluated or type
checked. An unsupported parser wheel or a failed checkout aborts the run.
Treat partial output as incomplete.
