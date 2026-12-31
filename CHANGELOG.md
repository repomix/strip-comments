# Release history

The format is based on [Keep a Changelog](http://keepachangelog.com/en/1.0.0/)
and this project adheres to [Semantic Versioning](http://semver.org/spec/v2.0.0.html).

<details>
  <summary><strong>Guiding Principles</strong></summary>

- Changelogs are for humans, not machines.
- There should be an entry for every single version.
- The same types of changes should be grouped.
- Versions and sections should be linkable.
- The latest version comes first.
- The release date of each versions is displayed.
- Mention whether you follow Semantic Versioning.

</details>

<details>
  <summary><strong>Types of changes</strong></summary>

Changelog entries are classified using the following labels _(from [keep-a-changelog](http://keepachangelog.com/)_):

- `Added` for new features.
- `Changed` for changes in existing functionality.
- `Deprecated` for soon-to-be removed features.
- `Removed` for now removed features.
- `Fixed` for any bug fixes.
- `Security` in case of vulnerabilities.

</details>

## [3.1.0] - 2026-12-31

`sql` now removes `/* ... */` comments, and Python files are read about 18% faster.

### Improvements

- `sql` removes block comments as well as `--` comments. MySQL `/*! ... */`, MariaDB `/*M! ... */` and optimizer hints `/*+ ... */` always stay. A block that is nested, or that SQL dialects would read differently, stays too (#108)

### Fixes

- In SQL, text after a Windows path such as `'C:\logs\'` stays. Before, a `--` in a later string could cut that string (#108)

### Speed

- Python: 29.1 to 23.8 ms for 3 MB on Linux in CI (#109)
- SQL with many block comments takes longer, because they were not read before: 27.5 to 105.8 ms on Linux in CI, for 3 MB with 19,000 blocks. On 4,196 public files it was 4 to 6% longer in a local run (#108)

On 93,473 public files, the output of every other language is the same as in 3.0.0.

## [3.0.0] - 2026-12-31

JavaScript and TypeScript are now read by a real scanner by default, every language follows one rule for line breaks, and the package is a single ES module for Node.js 22.18.0 and later.

On older Node.js, stay on 2.9.5. The [upgrade section](https://github.com/repomix/strip-comments#upgrading-from-2x) in the README lists what to change.

### Breaking changes

**Package**
- Node.js 22.18.0 or later is required (#93)
- The package is one ES module. `require('@repomix/strip-comments')` still returns the function on Node.js and Bun. Deep imports such as `lib/languages` no longer work, and CommonJS bundled with esbuild needs `.default` (#96)
- `strip.parse` and the `Block` and `Node` types are gone, without a replacement (#99)
- A string as the second argument and a `language` that is not a string throw a `TypeError` (#101)

**Language names**

| Before | Now |
| --- | --- |
| `js-scanner` | `ts` for .ts files, `tsx` for .tsx files, `javascript` with `typescript: false` for plain JavaScript |
| `sass` for .scss files | `scss` |
| `typscript` | `ts` or `typescript` |

`sass` now reads the indented syntax of .sass files, where indentation can end a comment. A comment stays where its end is unclear (#101).

**Output**
- `javascript` (the default), `js` and `ts` use the scanner. Text that only looks like a comment in a string, template, regular expression or JSX stays. On 15,622 public files, 2.9.5 broke the code of 85 and 3.0.0 broke none (#97)
- Files with `<T>value` type assertions need `ts`. With the default, comments can remain (#97)
- Without `preserveNewlines`, a block comment alone on its lines goes with those lines. After code, only the comment goes and the line break stays. Before, `int a; /* c */` was joined with the next line, which broke C macros (#101)

### Fixes

- `keepProtected` and `safe` now also work together with `preserveNewlines` in every language (#97, #100)
- `preserveNewlines` keeps CRLF line breaks inside a removed comment (#97, #100)
- An unclosed `/*` in JavaScript, TypeScript or indented Sass no longer removes the rest of the file (#97, #100)
- An unquoted URL in the value of a CSS custom property stays in Sass, SCSS and Less. Before, `--cdn-url: https://example.org` was cut to `--cdn-url: https:` (#101)

### Speed

- Loading the package takes about half the time: 15.0 to 6.9 ms on Linux and 18.1 to 7.4 ms on Windows in CI (#96)
- The first strip of a large JavaScript file with the default is slower than in 2.9.5, because the scanner does more: 12 to 57 ms for 2 MB on Linux in CI. In a local run, a 15 KB file showed no difference (#97)

## [2.9.5] - 2026-12-30

**Fixed**

- `strip.line()` and `strip.block()` no longer read markers inside the comments they keep. `strip.line()` cut a URL in a block comment after `https:`, and `strip.line('/* // */run()')` lost `run()`. Each now removes exactly the comments of its kind that `strip()` finds, and `strip.parse()` follows the same rule (#90)
- `strip.first()` with `preserveNewlines` removes only the first comment. It used to remove later block comments too (#86)
- `strip.first()` with `keepProtected` no longer counts a protected `//!` comment as the first one (#90)
- The README and the type comments now say how `line` and `block` act on each function. `strip()` and `strip.first()` ignore them (#89)

Without `first`, the output of `strip()` is the same as in 2.9.4.

## [2.9.4] - 2026-12-30

**Changed**

- `strip()` now jumps to the next character that can matter, between tokens and inside string literals, instead of testing every character. It uses about a third less CPU time on typical source files in Python, Ruby, Java, Go, Rust, C#, PHP, CSS and others (#83)
- JS, TS, Vue, Svelte, shell, Makefile and Dockerfile use other code and run at the same speed

The output is the same as in 2.9.3.

## [2.9.3] - 2026-12-29

**Fixed**

- Scala: URLs in XML text are kept. `<url>https://github.com/x</url>`, common in sbt builds, was cut off at `//`.
- SQL: dbt comments such as `{#-- note --#}` stay whole.
- TOML, HCL, Terraform, Makefile, Dockerfile: Jinja comments such as `{# note #}` stay whole.
- HCL, Terraform: `{% ... %}`, `{{/* ... */}}` and ERB tags inside quoted values stay as they are.
- Ruby, GraphQL: `{{#name ...}}` stays as it is, for example `{{#if version}}` in a Podfile template.
- GraphQL, shell, TOML: ERB tags that contain `#` stay as they are.

A comparison with 2.9.2 on 488,612 files from public projects restored text in 355 files. In 616 more Scala files with URLs in XML, 467 were cut before. None of the files loses more text.

HCL is about 8% slower and Ruby about 3%.

Python and PowerShell still cut `{# note #}`, because both use `{#` in ordinary code.

## [2.9.2] - 2026-12-29

**Fixed**

- YAML: ERB tags (`<% ... %>`) stay as they are. `name: <%= "Category #{i}" %>`, common in Rails projects, was cut off at `#`.

A comparison with 2.9.1 on 59,562 YAML files from public projects changed 31 files. All of them contain ERB, and none loses more text.

ERB in a quoted scalar with the same quotes, such as `"<%= "a #{b}" %>"`, is still cut. Plain YAML with `<%` in one value and `%> #` in a later quoted value can lose text. None of the compared files has that.

## [2.9.1] - 2026-12-29

**Fixed**

- Ruby: regexes over several lines with the `x` flag keep their `#` comments and quotes, instead of losing text and shifting the strings after them.
- Ruby: percent literals work with any punctuation delimiter where a value starts, such as `%r%a#b%`.
- Ruby: `=begin` and `=end` only count at the start of a line, so `x ||=begin` is code. The character literal in `== ?#` and the symbol `:/` are read as values.
- SQL: `--` inside a one-line `/* */` comment stays, as in the header of PostgreSQL extension scripts.
- MATLAB and Octave: lines that start with `%!` stay, because Octave runs them as tests.

Ruby is about 2 to 4% slower than in 2.9.0.

A comparison with 2.9.0 on about 130,000 files from public projects and one Mac found no file that lost code. Forms that are known to go wrong are listed in the tests as known limitations.

## [2.9.0] - 2026-12-28

**Added**

- `powershell`, `batch`, `r`, `scala`, `groovy`, `zig` and `graphql`.
- `dockerfile`, `makefile`, `cmake`, `hcl` (Terraform), `nix` and `toml`.

**Changed**

- A leading `#!` line stays in Shell, Python, Ruby, Elixir, Perl, PHP and YAML, also after a byte order mark. `strip.first` skips it, and `strip.parse` returns it as text.

**Fixed**

- Perl: quote operators with any delimiter, patterns, divisions, heredocs, `format` blocks and POD are told apart from comments.
- MATLAB: a transpose (`a'`) no longer opens a string, and `%{` starts a block comment only on its own line.
- Haskell: pragmas, operators such as `-->`, names with primes and nested comments are read correctly.
- XML: text in CDATA sections stays.
- HTML: text in `<script>`, `<style>`, `<textarea>`, `<title>` and `<xmp>` stays, including anything that looks like an HTML comment.

Checked on files from public repositories against independent parsers. Fewer Batch and PowerShell files could be read by the parsers, so these two are less certain than the others. Forms that are known to go wrong are listed in the tests as known limitations.

## [2.8.1] - 2026-12-28

**Fixed**

- YAML: a single-quoted string in a template, such as `{{ 'a }} # b' }}`, is read as a string. A `}}` or an odd `"` in it made the text after the next `#` disappear.
- YAML: a Jinja comment (`{# ... #}`) at the start of a line no longer ends a block scalar, and unindented text in a root block scalar is kept.
- Shell: a `[[` that is only an argument, as in `echo [[ <<EOF`, no longer hides the heredoc after it.

## [2.8.0] - 2026-12-28

**Added**

- `shell`: comments in nested `$(...)`, heredocs, `${x#y}` and regexes are told apart from text.
- `yaml`: text in block scalars stays, also after a tag (`!Sub |`) and around Helm or Jinja templates.
- `elixir`: sigils, heredocs and interpolated strings are read as strings. `@doc` texts stay.
- `vue` and `svelte`: scripts, styles and markup are each stripped with their own language.

**Fixed**

- Lua: `[[ -- text ]]` and `[==[ ... ]==]` strings were cut, an empty string shifted later quotes, and `--[==[ ... ]==]` was read as a line comment.
- HTML, XML and languages without a string table: a comment ending in a backslash, such as `<!-- C:\path\-->`, removed everything after it.
- Removing a block comment between two words joined them: `return/* x */value` became `returnvalue`. One space is left now, in Lua, C, C++, C#, Java, Go, Rust, Kotlin, Dart, Swift, PHP, CSS, Sass and Less.

## [2.7.2] - 2026-12-28

**Fixed**

- Ruby: a regex passed without parentheses, as in `name.gsub /'/, '_'`, is no longer read as a division. A quote in it shifted every string after it.
- SQL: Oracle's `q'[it's]'` is recognized as a string.

## [2.7.1] - 2026-12-27

**Fixed**

- Less: inline JavaScript between backticks is a string again, as in 2.6.3. In 2.7.0 a regex such as `/[/*]/` in it opened a block comment and cut the rest of the file.
- Less: a `)` inside `url(~"...")` no longer ends the URL.
- Sass: interpolation is recognized in quoted strings, as in `"#{if($dark, "//host/a", "//host/b")}"`.
- SQL: `ESCAPE '\'` no longer shifts the quotes after it.
- CSS and Less: `#{` inside `url()` is plain text.

## [2.7.0] - 2026-12-27

Strings and code in languages other than JavaScript and TypeScript are no longer cut as comments. The output for JavaScript and TypeScript is not intended to change.

**Added**

- `rust`, `kotlin` and `dart` as language names.

**Changed**

- `css` removes only block comments. It no longer treats `//` as a comment.
- Languages other than JavaScript and TypeScript take up to about 1.5 times as long to strip as with 2.6.3.
- Text nodes from `strip.parse()` no longer carry the optional `match` in these languages.

**Fixed**

- An empty string (`""`) no longer shifts the quotes after it, which made later strings read as code in most languages.
- PHP attributes such as `#[Attr]` are kept, and `//` comments on CRLF lines and at the end of the input are removed.
- Raw, multi-line and interpolated strings are recognized in C, C++, C#, Java, Go, Swift, PHP, Ruby and Python, and heredocs in PHP and Ruby.
- Python triple-quoted arguments and values are no longer removed as docstrings.
- `url(//host/a.css)` stays whole in CSS, Less and Sass.

## [2.6.3] - 2026-12-27

- JavaScript and TypeScript comment stripping with `js-scanner` is two to three times faster on most code. No changes to the public API or to the output are intended.
- A new first pass reads only the characters that decide where comments are. Files that it cannot read with certainty go to the existing scanner.
- Minified bundles gain less.

## [2.6.2] - 2026-12-27

- Comment stripping is faster. No changes to the public API or to the output are intended.
- CSS, HTML, XML, C, Rust, Ruby and Python take a third to a fortieth of the time on ordinary files.
- Very long lines no longer get disproportionately slow.
- JavaScript and TypeScript with `js-scanner` take about a third less time.

## [2.6.1] - 2026-12-26

- Split the JavaScript and TypeScript scanner into smaller files and functions. No changes to the public API or comment stripping behavior are intended.
- The first pass over JavaScript and TypeScript in a new process takes about half the time.

## [2.6.0] - 2026-12-25

- Migrated the source to TypeScript. No changes to the public API or comment stripping behavior are intended.
- Updated the build and test tooling and added CI checks for the installed npm package.

For releases between 2.0.0 and 2.6.0, see [GitHub Releases](https://github.com/repomix/strip-comments/releases).

## [2.0.0] - 2019-09-14

**Changed**

- Refactored again to use a custom parser that is much faster and supports a number of different languages.

## [1.0.2] - 2018-05-03

- refactored
- Remove default objectRestSpread plugin #40 allows for user configured plugins
- Merge pull request #42 from tallarium/remove-default-transform
- Merge remote-tracking branch 'origin/master' into refactor
- Merge remote-tracking branch 'origin/master' into refactor
- Merge pull request #44 from jonschlinkert/refactor

## [1.0.1] - 2018-03-24

- feat: Allow users to specify their own babylon plugins
- Merge pull request #40 from briandipalma/patch-1
- adds `allowReturnOutsideFunction` to defaults

## [1.0.0] - 2018-03-24

- adds object-rest-spread plugin

## [0.4.4] - 2016-02-14

- refactor to use babylon

## [0.4.3] - 2015-12-25

- minor tweak

## [0.4.2] - 2015-12-11

- bump extract-comments per issue https://github.com/jonschlinkert/strip-comments/issues/29
- Merge branch 'master' of https://github.com/lebbe/strip-comments into lebbe-master
- Merge branch 'lebbe-master'

## [0.4.0] - 2015-11-04

- adds more test cases
- closes https://github.com/jonschlinkert/strip-comments/issues/18
- Handles comments that are substrings of a later comment
- Merge pull request #28 from epicoxymoron/bugfix/27-discard-is-too-greedy
- adds example
- adds json test

## [0.3.4] - 2015-10-22

- refactored
- expose `first` method. code comments, minor formatting
- allow line/block to be specified as options
- Merge pull request #23 from jonschlinkert/dev
- fixes examples
- adds editorconfig

## [0.3.0] - 2014-09-02

- merge fix from origin
- Merge pull request #13 from mk-pmb/tests_literals_nocomment
- Merge pull request #15 from mk-pmb/tests_literals_snake
- Merge pull request #22 from kgryte/patch-1
- Merge pull request #9 from tunnckoCore/master
- Merge remote-tracking branch 'origin/line-comments'
- Merge remote-tracking branch 'origin/master'
- tests: not a comment: snake-y ASCII art
- tests: string and regexp literals
- adds tests for URLs
- fix globstars
- lint

## [0.2.0] - 2014-08-10

- fixes `use strict` statement

## [0.1.6] - 2014-02-13

- Merge branch 'master' of https://github.com/tunnckoCore/strip-comments into tunnckoCore-master
- Merge branch 'tunnckoCore-master'
- minor formatting

## [0.1.0] - 2014-02-10

- first commit

[3.1.0]: https://github.com/repomix/strip-comments/compare/v3.0.0...v3.1.0
[3.0.0]: https://github.com/repomix/strip-comments/compare/v2.9.5...v3.0.0
[2.9.5]: https://github.com/repomix/strip-comments/compare/v2.9.4...v2.9.5
[2.9.4]: https://github.com/repomix/strip-comments/compare/v2.9.3...v2.9.4
[2.9.3]: https://github.com/repomix/strip-comments/compare/v2.9.2...v2.9.3
[2.9.2]: https://github.com/repomix/strip-comments/compare/v2.9.1...v2.9.2
[2.9.1]: https://github.com/repomix/strip-comments/compare/v2.9.0...v2.9.1
[2.9.0]: https://github.com/repomix/strip-comments/compare/v2.8.1...v2.9.0
[2.8.1]: https://github.com/repomix/strip-comments/compare/v2.8.0...v2.8.1
[2.8.0]: https://github.com/repomix/strip-comments/compare/v2.7.2...v2.8.0
[2.7.2]: https://github.com/repomix/strip-comments/compare/v2.7.1...v2.7.2
[2.7.1]: https://github.com/repomix/strip-comments/compare/v2.7.0...v2.7.1
[2.7.0]: https://github.com/repomix/strip-comments/compare/v2.6.3...v2.7.0
[2.6.3]: https://github.com/repomix/strip-comments/compare/v2.6.2...v2.6.3
[2.6.2]: https://github.com/repomix/strip-comments/compare/v2.6.1...v2.6.2
[2.6.1]: https://github.com/repomix/strip-comments/compare/v2.6.0...v2.6.1
[2.6.0]: https://github.com/repomix/strip-comments/compare/v2.5.8...v2.6.0
[1.0.2]: https://github.com/jonschlinkert/strip-comments/compare/1.0.1...1.0.2
[1.0.1]: https://github.com/jonschlinkert/strip-comments/compare/1.0.0...1.0.1
[1.0.0]: https://github.com/jonschlinkert/strip-comments/compare/0.4.4...1.0.0
[0.4.4]: https://github.com/jonschlinkert/strip-comments/compare/0.4.3...0.4.4
[0.4.3]: https://github.com/jonschlinkert/strip-comments/compare/0.4.2...0.4.3
[0.4.2]: https://github.com/jonschlinkert/strip-comments/compare/0.4.0...0.4.2
[0.4.0]: https://github.com/jonschlinkert/strip-comments/compare/0.3.4...0.4.0
[0.3.4]: https://github.com/jonschlinkert/strip-comments/compare/0.3.0...0.3.4
[0.3.0]: https://github.com/jonschlinkert/strip-comments/compare/0.2.0...0.3.0
[0.2.0]: https://github.com/jonschlinkert/strip-comments/compare/0.1.6...0.2.0
[0.1.6]: https://github.com/jonschlinkert/strip-comments/compare/0.1.0...0.1.6

[Unreleased]: https://github.com/jonschlinkert/strip-comments/compare/0.1.0...HEAD
[keep-a-changelog]: https://github.com/olivierlacan/keep-a-changelog

