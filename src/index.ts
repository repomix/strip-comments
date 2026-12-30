/*!
 * strip-comments <https://github.com/jonschlinkert/strip-comments>
 * Copyright (c) 2014-present, Jon Schlinkert.
 * Released under the MIT License.
 */

import type { StripOptions } from '../index.js';
import { emit } from './lib/regex/emit.js';
import { profile } from './lib/regex/profile.js';
import { stripScanner } from './lib/scanner.js';
import { stripSfc } from './lib/sfc.js';

function run(input: string, given: StripOptions | undefined, flags: StripOptions) {
  if (typeof input !== 'string') throw new TypeError('Expected input to be a string');
  // Other types pass, so codes.map(strip) can hand over an index.
  if (typeof given === 'string') {
    throw new TypeError("Expected options to be an object, as in strip(input, { language: 'css' })");
  }
  const options = { ...given, ...flags };
  const language = profile(options);
  if (!language) return stripScanner(input, options);
  return language.sfc ? stripSfc(input, options) : emit(input, language, options);
}

/**
 * Strip only block comments.
 *
 * ```js
 * import strip from '@repomix/strip-comments';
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

const block = (input: string, options?: StripOptions): string => {
  return run(input, options, { block: true });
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

const line = (input: string, options?: StripOptions): string => {
  return run(input, options, { line: true });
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

const first = (input: string, options?: StripOptions): string => {
  return run(input, options, { block: true, line: true, first: true });
};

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
 * @param  {Object} `options` optional settings
 * @option {Boolean} [options] `line` Enable line comments in `strip.block()` (off by default)
 * @option {Boolean} [options] `block` Enable block comments in `strip.line()` (off by default)
 * @option {Boolean} [options] `keepProtected` Keep ignored comments (e.g. `/*!` and `//!`)
 * @option {Boolean} [options] `preserveNewlines` Preserve newlines after comments are stripped
 * @option {Boolean} [options] `jsx` For JavaScript and TypeScript, recognize JSX (default `false` for `ts` and `typescript`, otherwise `true`)
 * @option {Boolean} [options] `typescript` For JavaScript and TypeScript, apply TypeScript-only readings (default `true`, or `!jsx` with `js-scanner`)
 * @return {String} modified input
 * @api public
 */

const strip = Object.assign(
  (input: string, options?: StripOptions): string => {
    return run(input, options, { block: true, line: true });
  },
  { block, line, first },
) satisfies typeof import('../index.js').default;

export default strip;
// The value that require() returns.
export { strip as 'module.exports' };
