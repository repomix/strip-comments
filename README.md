# @repomix/strip-comments

Strip line and block comments from a string. [Repomix](https://github.com/repomix) maintains this fork of [Jon Schlinkert's strip-comments](https://github.com/jonschlinkert/strip-comments).

## Install

Requires Node.js 22.18.0 or later. CI runs tests on Node.js 22.18.0, 24 and 26. It also checks the installed package on those versions, the latest Node.js 22 and Bun.

```sh
npm install @repomix/strip-comments
```

## Usage

```js
import strip from '@repomix/strip-comments';

const input = '/* a */run()/* b */;// c';

strip(input);       // => 'run();'
strip.block(input); // => 'run();// c'
strip.line(input);  // => '/* a */run()/* b */;'
strip.first(input); // => 'run()/* b */;// c'
```

In CommonJS on Node.js or Bun, `const strip = require('@repomix/strip-comments')` returns the same function.

All four functions take an optional second argument. Set `keepProtected: true` to keep comments starting with `/*!` or `//!` (in PHP only `/*!`), or `preserveNewlines: true` to retain line breaks in removed block comments. Use `language` to select a comment syntax (default `javascript`).

A block comment alone on its lines goes with those lines. After code, only the comment goes.

`strip()` targets both comment kinds and `strip.first()` targets the first of either kind. Both ignore `line` and `block`. `strip.block()` always targets block comments and includes line comments only with `line: true`. `strip.line()` always targets line comments and includes block comments only with `block: true`.

```js
strip('run();// c', { line: false }); // => 'run();'
```

### Upgrading from 2.x

Version 3.x requires Node.js 22.18.0 or later. If you use an older Node.js release, stay on `@repomix/strip-comments@2.9.5`, which supports Node.js 10 and later.

Version 3 removes `strip.parse` and the `Block` and `Node` types. The package has no replacement for `strip.parse`.

Version 3 ships a single ES module with no runtime dependencies. If you bundle CommonJS with esbuild, use the default import shown above or read `.default` from the bundled `require()` result.

```js
// Only for CommonJS bundled by esbuild
const strip = require('@repomix/strip-comments').default;
```

In TypeScript, prefer the default import with either `NodeNext` or `Bundler` resolution. With `import strip = require(...)`, `NodeNext` types `strip` as the function. `Bundler` types it as a module namespace, so use `strip.default` with esbuild.

Import from `@repomix/strip-comments` or `@repomix/strip-comments/package.json` only. Deep imports such as `@repomix/strip-comments/lib/languages` no longer work. There is no public API for registering custom languages.

A string as the second argument throws a `TypeError`, and so does a `language` that is not a string. Without a `language`, or with `null` or `undefined`, the input is read as JavaScript. An empty string is not supported.

Without `preserveNewlines`, line breaks next to a removed block comment follow [one rule](#usage) in every language. Version 2 kept the indentation and, in most languages with `/* */` comments, removed a line feed right after the comment, even after code. It kept CRLF, and the line break in other languages such as HTML and Python.

In every language, `preserveNewlines` no longer overrides `keepProtected`, and it keeps CRLF line breaks. A protected block stays whole, including comments nested in it.

`.scss` files need `language: 'scss'` now. `sass` reads the indented syntax of `.sass` files, where indentation can end a comment, and gives no error for SCSS. A comment stays where its end is unclear.

The default `javascript`, `js` and `ts` now use the scanner [described below](#javascript-and-typescript):

- Text that looks like a comment in a string, template, regular expression or JSX stays. Version 2 could cut it.
- Files with `<T>value` type assertions need `language: 'ts'`. With the default, comments can remain.
- An unclosed block comment is no longer removed.
- The language name `js-scanner` is gone. For its reading of plain JavaScript, use `javascript` with `typescript: false`. For TypeScript, use `ts` for .ts files and `tsx` for .tsx files.
- The misspelled language name `typscript` is gone. Use `ts` or `typescript`.

## JavaScript and TypeScript

JavaScript and TypeScript are read by a scanner that distinguishes comments from similar text in regular expressions, template literals and JSX.

```js
strip('const re = /[/*]/;// example'); // => 'const re = /[/*]/;'
```

| Files | `language` |
| --- | --- |
| .js, .jsx, .mjs, .cjs, .tsx | `javascript` (default), `js`, `jsx` or `tsx` |
| .ts, .mts, .cts | `ts` or `typescript` |

All six names read TypeScript syntax. Only `ts` and `typescript` read `<T>value` as a type assertion instead of JSX. The `jsx` and `typescript` options override what a name implies.

The scanner inserts a space when removing a comment would join tokens. Between code on both sides, it keeps the first line break inside a block comment because it can end a statement. Where a slash has more than one reading, it usually leaves the comment in place, but rare ambiguous code can still be cut.

## Language names

The `language` option is case-insensitive.

`ada`, `apl`, `applescript`, `batch`, `c`, `cc`, `cmake`, `cpp`, `csharp`, `css`, `cxx`, `dart`, `dockerfile`, `elixir`, `go`, `graphql`, `groovy`, `hashbang`, `haskell`, `hcl`, `html`, `java`, `javascript`, `js`, `jsx`, `kotlin`, `less`, `lua`, `makefile`, `matlab`, `nix`, `ocaml`, `pascal`, `perl`, `php`, `powershell`, `python`, `r`, `ruby`, `rust`, `sass`, `scala`, `scss`, `shebang`, `shell`, `sql`, `svelte`, `swift`, `toml`, `ts`, `tsx`, `typescript`, `vue`, `xml`, `yaml`, `zig`.

In `batch`, `cmake`, `dockerfile`, `elixir`, `graphql`, `groovy`, `haskell`, `hcl`, `makefile`, `matlab`, `nix`, `perl`, `php`, `powershell`, `python`, `r`, `ruby`, `scala`, `shell`, `toml`, `yaml`, and `zig`, a `#!` line at the start of the file (optionally after a BOM) is kept as text. `strip.first` skips it and removes the next comment. Use `hashbang` or `shebang` to remove the directive itself.

In `sql`, `--` starts a line comment and `/* ... */` marks a block comment. MySQL `/*! ... */`, MariaDB `/*M! ... */` and optimizer hints `/*+ ... */` always stay. `strip.first` skips them. The reader removes comments inside recognized SQL and PL/pgSQL dollar-quoted bodies and keeps dollar-quoted values. A block stays if it is nested, unclosed or has different boundaries across dialects. The line comment reader still checks the rest of the file.

In `html`, comments inside `<script>` and `<style>` stay. `vue` and `svelte` remove them too.

A minor release can find more or fewer comments, because the rules for a language follow what real files need. Pin an exact version if you need the same output every time.

## Contributing

Development requires Node.js ^22.18.0, ^24.0.0 or >=26.0.0 to run the TypeScript compatibility checks directly. We use the version in `.tool-versions`, currently Node.js 26. Edit the TypeScript sources in `src/`. Rollup bundles the compiled modules in `build/` into `index.js`. Public types live in the handwritten `index.d.ts`.

```sh
npm ci          # Install dependencies and build the package
npm test        # Rebuild and run the tests against the generated JavaScript
npm run lint
```

Run `npm run build` to rebuild without running tests, or `npm run typecheck` to check source and test types without writing files.

## License

Copyright © 2014-present, [Jon Schlinkert](https://github.com/jonschlinkert).
Copyright © 2024-present, [Repomix contributors](https://github.com/repomix).
Released under the [MIT License](LICENSE).
