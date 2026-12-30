/*!
 * strip-comments <https://github.com/jonschlinkert/strip-comments>
 * Copyright (c) 2014-present, Jon Schlinkert.
 * Released under the MIT License.
 */

import type { StripOptions } from '..';

import compile = require('./lib/compile');

import { emit } from './lib/regex/emit';
import { profile } from './lib/regex/profile';
import { stripSfc } from './lib/sfc';

import parse = require('./lib/parse');
import scanner = require('./lib/scanner');

const { stripScanner } = scanner;

function stripRegex(input: string, options: StripOptions) {
  if (typeof input === 'string') {
    const language = profile(options);
    if (language?.sfc) return stripSfc(input, options);
    if (language) return emit(input, language, options);
  }
  return compile(parse(input, options), options);
}

type Strip = (input: string, options?: StripOptions) => string;
declare const module: { exports: Strip };

/**
 * Strip all code comments from the given `input`, including protected
 * comments that start with `!`, unless disabled by setting `options.keepProtected`
 * to true.
 *
 * ```js
 * const str = strip('const foo = "bar";// this is a comment\n /* me too *\/');
 * console.log(str);
 * // => 'const foo = "bar";\n '
 * ```
 * @name  strip
 * @param  {String} `input` string from which to strip comments
 * @param  {Object} `options` optional options, passed to [extract-comments][extract-comments]
 * @option {Boolean} [options] `line` Enable line comments in `strip.block()` and `strip.parse()` (off by default)
 * @option {Boolean} [options] `block` Enable block comments in `strip.line()` and `strip.parse()` (off by default)
 * @option {Boolean} [options] `keepProtected` Keep ignored comments (e.g. `/*!` and `//!`)
 * @option {Boolean} [options] `preserveNewlines` Preserve newlines after comments are stripped
 * @option {Boolean} [options] `jsx` With `language: 'js-scanner'`, recognize JSX (default `true`)
 * @option {Boolean} [options] `typescript` With `language: 'js-scanner'`, apply TypeScript-only readings (default `!jsx`)
 * @return {String} modified input
 * @api public
 */

// Assign through module.exports to preserve the anonymous function's empty name.
const strip = (module.exports = (input: string, options?: StripOptions): string => {
  const opts = { ...options, block: true, line: true };
  if (opts.language === 'js-scanner' && typeof input === 'string') return stripScanner(input, opts);
  return stripRegex(input, opts);
}) as Strip & { block: Strip; line: Strip; first: Strip; parse: typeof parse };

/**
 * Strip only block comments.
 *
 * ```js
 * const strip = require('..');
 * const str = strip.block('const foo = "bar";// this is a comment\n /* me too *\/');
 * console.log(str);
 * // => 'const foo = "bar";// this is a comment\n '
 * ```
 * @name  .block
 * @param  {String} `input` string from which to strip comments
 * @param  {Object} `options` pass `opts.keepProtected: true` to keep ignored comments (e.g. `/*!`)
 * @return {String} modified string
 * @api public
 */

strip.block = (input: string, options?: StripOptions): string => {
  const opts = { ...options, block: true };
  return stripRegex(input, opts);
};

/**
 * Strip only line comments.
 *
 * ```js
 * const str = strip.line('const foo = "bar";// this is a comment\n /* me too *\/');
 * console.log(str);
 * // => 'const foo = "bar";\n /* me too *\/'
 * ```
 * @name  .line
 * @param  {String} `input` string from which to strip comments
 * @param  {Object} `options` pass `opts.keepProtected: true` to keep ignored comments (e.g. `//!`)
 * @return {String} modified string
 * @api public
 */

strip.line = (input: string, options?: StripOptions): string => {
  const opts = { ...options, line: true };
  return stripRegex(input, opts);
};

/**
 * Strip the first comment from the given `input`. Or, if `opts.keepProtected` is true,
 * the first non-protected comment will be stripped.
 *
 * ```js
 * const input = '//! first comment\nfoo; // second comment';
 * const output = strip.first(input, { keepProtected: true });
 * console.log(output);
 * // => '//! first comment\nfoo; '
 * ```
 * @name .first
 * @param {String} `input`
 * @param {Object} `options` pass `opts.keepProtected: true` to keep comments with `!`
 * @return {String}
 * @api public
 */

strip.first = (input: string, options?: StripOptions): string => {
  const opts = { ...options, block: true, line: true, first: true };
  return stripRegex(input, opts);
};

/**
 * Parse a string and return the root of its concrete syntax tree (CST).
 *
 * ```js
 * const tree = strip.parse('/* a *\/run();// b', { line: true, block: true });
 * console.log(tree.nodes.map(node => node.type));
 * // => ['block', 'text', 'line']
 * ```
 * @name  .parse
 * @param  {String} `input` string to parse
 * @param  {Object} `options` enable `line`, `block` or both to recognize comments (both off by default)
 * @return {Block} root node of the CST
 * @api public
 */

strip.parse = parse;

export = strip satisfies typeof import('..');
