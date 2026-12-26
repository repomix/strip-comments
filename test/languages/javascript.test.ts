/*!
 * strip-comments <https://github.com/jonschlinkert/strip-comments>
 *
 * Copyright (c) 2014-2018, Jon Schlinkert.
 * Released under the MIT license.
 */

import assert from 'node:assert';
import { describe, it } from 'vitest';
import strip from '../../index.js';
import { read } from '../support/read.mts';

describe('JavaScript comments', () => {
  it('should strip all comments', () => {
    const actual = strip("'foo'; // this is a comment\n/* me too */ var abc = 'xyz';");
    assert.strictEqual(actual, "'foo'; \n var abc = 'xyz';");
  });

  it('should work on unclosed (invalid) blocks', () => {
    const actual = strip("'foo'; /* I am invalid ");
    assert.strictEqual(actual, "'foo'; ");
  });

  it('should not mistake escaped slashes for comments', () => {
    // see https://github.com/jonschlinkert/extract-comments/issues/12
    const expected = "'foo/bar'.replace(/o\\//, 'g')";
    const actual = strip.line(expected);
    assert.deepEqual(actual, expected);
  });

  // see https://github.com/jonschlinkert/strip-comments/issues/21
  it('should not strip non-comments in quoted strings', () => {
    const expected = read('fixtures/quoted-strings.js');
    const actual = strip(expected);
    assert.equal(actual, expected);
  });

  // see https://github.com/jonschlinkert/strip-comments/issues/18
  it('should not hang on unclosed comments', () => {
    const expected = "if (accept == 'video/*') {";
    const actual = strip(expected);
    // fails because using `esprima` under the hood
    assert.equal(actual, expected);
  });

  it('should not mangle json', () => {
    const expected = read('../package.json');
    const before = JSON.parse(expected);
    const res = strip(expected);
    const after = JSON.parse(res);
    assert.deepEqual(before, after);
  });

  it('should strip all but not `/*/`', () => {
    const actual = strip("/* I will be stripped */\nvar path = '/this/should/*/not/be/stripped';");
    const expected = "var path = '/this/should/*/not/be/stripped';";
    assert.strictEqual(actual, expected);
  });

  it('should strip all but not globstars `/**/*` #1', () => {
    const actual = strip("var path = './do/not/strip/globs/**/*.js';");
    const expected = "var path = './do/not/strip/globs/**/*.js';";
    assert.strictEqual(actual, expected);
  });

  it('should strip all but not globstars `/**/` #2 and `//!` line comments (safe: true)', () => {
    const actual = strip("var partPath = './path/*/to/scripts/**/'; //! line comment", { safe: true });
    const expected = "var partPath = './path/*/to/scripts/**/'; //! line comment";
    assert.strictEqual(actual, expected);
  });

  it('should strip all but not `/*/*something` from anywhere', () => {
    const actual = strip("var partPath = './path/*/*something/test.txt';");
    const expected = "var partPath = './path/*/*something/test.txt';";
    assert.strictEqual(actual, expected);
  });

  it('should strip all but not `/*/*something/*.js` from anywhere (globstar-like)', () => {
    const actual = strip("var partPath = './path/*/*something/*.js';");
    const expected = "var partPath = './path/*/*something/*.js';";
    assert.strictEqual(actual, expected);
  });

  it('should leave alone code without any comments', () => {
    const fixture = read('fixtures/no-comment.js');
    const actual = strip(fixture);
    const expected = fixture;
    assert.strictEqual(actual, expected);
  });

  // see https://github.com/jonschlinkert/strip-comments/issues/73
  it('should handle empty block comments /**/', () => {
    const actual = strip('hello/**/ world');
    const expected = 'hello world';
    assert.strictEqual(actual, expected);
  });

  // see https://github.com/jonschlinkert/strip-comments/issues/69
  it('should handle /* within block comments', () => {
    const input = `export interface A {
  b: boolean;

  /**
   * /*
   */
  c: boolean;
}`;
    const actual = strip(input);
    assert(actual.includes('c: boolean;'), 'should preserve code after comment with /* inside');
  });

  // see https://github.com/jonschlinkert/strip-comments/issues/27
  it('should not break on comments that are substrings of a later comment', () => {
    const actual = strip(
      ['// this is a substring', '// this is a substring of a larger comment', 'someCode();', 'someMoreCode();'].join(
        '\n',
      ),
    );
    const expected = ['', '', 'someCode();', 'someMoreCode();'].join('\n');
    assert.strictEqual(actual, expected);
  });
});
describe('JavaScript performance', () => {
  it('should finish scanning repeated URL patterns within the timeout', { timeout: 500 }, () => {
    const actual = strip(`
      console.log(tpl\`
        123
      \`);
      ${Array(10).fill('console.log(/^http:\\/\\//.test("1"));').join('\n')}\n
      ${Array(100).fill('console.log("1");').join('\n')}\n
    `);
    const expected = actual;
    assert.strictEqual(actual, expected);
  });
});
