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

All four functions take an optional second argument. Set `keepProtected: true` to keep comments starting with `/*!` or `//!`, or `preserveNewlines: true` to retain line breaks in removed block comments. Use `language` to select a comment syntax (default `javascript`).

`strip()` targets both comment kinds and `strip.first()` targets the first of either kind. Both ignore `line` and `block`. `strip.block()` always targets block comments and includes line comments only with `line: true`. `strip.line()` always targets line comments and includes block comments only with `block: true`.

```js
strip('run();// c', { line: false }); // => 'run();'
```

### strip.parse(input, options)

Returns the root of a concrete syntax tree (CST). Enable `line`, `block` or both to get comment nodes. By default, neither kind is recognized.

```js
const tree = strip.parse('/* a */run();// b', { line: true, block: true });
tree.nodes.map(node => node.type); // => ['block', 'text', 'line']
```

### Upgrading from 2.x

Version 3.x requires Node.js 22.18.0 or later. If you use an older Node.js release, stay on `@repomix/strip-comments@2.9.5`, which supports Node.js 10 and later.

Version 3 ships a single ES module with no runtime dependencies. If you bundle CommonJS with esbuild, use the default import shown above or read `.default` from the bundled `require()` result.

```js
// Only for CommonJS bundled by esbuild
const strip = require('@repomix/strip-comments').default;
```

In TypeScript, prefer the default import with either `NodeNext` or `Bundler` resolution. With `import strip = require(...)`, `NodeNext` types `strip` as the function. `Bundler` types it as a module namespace, so use `strip.default` with esbuild.

Import from `@repomix/strip-comments` or `@repomix/strip-comments/package.json` only. Deep imports such as `@repomix/strip-comments/lib/languages` no longer work. There is no public API for registering custom languages.

## JavaScript and TypeScript

Use `js-scanner` to distinguish comments from similar text in regular expressions, template literals and JSX. The default `javascript` profile can mistake these for comments.

```js
strip('const re = /[/*]/;// example', { language: 'js-scanner' }); // => 'const re = /[/*]/;'
```

The scanner recognizes JSX by default. Set `jsx: false` for TypeScript files that allow angle-bracket type assertions. The `typescript` option enables TypeScript syntax and defaults to `!jsx`.

| Files | `jsx` | `typescript` |
| --- | --- | --- |
| .js, .jsx, .mjs, .cjs | true | false |
| .tsx | true | true |
| .ts, .mts, .cts | false | true |

The scanner inserts a space when removing a comment would join tokens. It keeps the first line break inside a block comment for automatic semicolon insertion, or all line breaks with `preserveNewlines: true`. It leaves unclosed block comments intact.

## Language names

The `language` option is case-insensitive. In 2.x, `ts` and `typscript` are aliases for `javascript`. The spelling `typescript` is not accepted as a language name.

`ada`, `apl`, `applescript`, `batch`, `c`, `cc`, `cmake`, `cpp`, `csharp`, `css`, `cxx`, `dart`, `dockerfile`, `elixir`, `go`, `graphql`, `groovy`, `hashbang`, `haskell`, `hcl`, `html`, `java`, `javascript`, `js`, `js-scanner`, `kotlin`, `less`, `lua`, `makefile`, `matlab`, `nix`, `ocaml`, `pascal`, `perl`, `php`, `powershell`, `python`, `r`, `ruby`, `rust`, `sass`, `scala`, `shebang`, `shell`, `sql`, `svelte`, `swift`, `toml`, `ts`, `typscript`, `vue`, `xml`, `yaml`, `zig`.

In `batch`, `cmake`, `dockerfile`, `elixir`, `graphql`, `groovy`, `haskell`, `hcl`, `makefile`, `matlab`, `nix`, `perl`, `php`, `powershell`, `python`, `r`, `ruby`, `scala`, `shell`, `toml`, `yaml`, and `zig`, a `#!` line at the start of the file (optionally after a BOM) is kept as text. `strip.first` skips it and removes the next comment. Use `hashbang` or `shebang` to remove the directive itself.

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
