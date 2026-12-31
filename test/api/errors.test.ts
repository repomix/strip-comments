/*!
 * strip-comments <https://github.com/jonschlinkert/strip-comments>
 *
 * Copyright (c) 2014-2018, Jon Schlinkert.
 * Released under the MIT license.
 */

import assert from 'node:assert';
import { describe, it } from 'vitest';
import strip from '../../index.js';

describe('invalid and empty input', () => {
  it('should throw TypeError when a string is not passed', () => {
    const fixture = () => strip(123 as unknown as string);
    assert.throws(fixture, TypeError);
    assert.throws(fixture, /expected input to be a string/i);
  });

  it('should throw TypeError when a string is not passed to `.block`', () => {
    const fixture = () => strip.block(123 as unknown as string);
    assert.throws(fixture, TypeError);
    assert.throws(fixture, /expected input to be a string/i);
  });

  it('should throw TypeError when a string is not passed to `.line`', () => {
    const fixture = () => strip.line(123 as unknown as string);
    assert.throws(fixture, TypeError);
    assert.throws(fixture, /expected input to be a string/i);
  });

  it('should not throw on empty string, returns empty string', () => {
    const actual = strip('');
    const expected = '';
    assert.strictEqual(typeof actual, 'string');
    assert.strictEqual(actual, expected, 'expect empty string on empty string passed');
  });
});

describe('invalid options', () => {
  const methods = [strip, strip.block, strip.line, strip.first];

  it('should throw a TypeError that shows the right form when options is a string', () => {
    for (const method of methods) {
      assert.throws(() => method('n = x // 2', 'python' as never), {
        name: 'TypeError',
        message: "Expected options to be an object, as in strip(input, { language: 'css' })",
      });
    }
  });

  it('should throw a TypeError when language is not a string', () => {
    for (const language of [123, 0, false, true, {}, ['css'], () => 'css', Symbol('css')]) {
      for (const method of methods) {
        assert.throws(() => method('a // b', { language: language as never }), {
          name: 'TypeError',
          message: 'Expected options.language to be a string',
        });
      }
    }
  });

  it('should not support empty or inherited names', () => {
    for (const language of ['', ' ', 'constructor', '__proto__', 'hasOwnProperty', 'valueOf', 'nope']) {
      for (const method of methods) {
        assert.throws(() => method('a // b', { language }), {
          name: 'Error',
          message: `Language "${language.toLowerCase()}" is not supported by strip-comments`,
        });
      }
    }
  });

  it('should read JavaScript without a language', () => {
    for (const options of [undefined, null, {}, { language: undefined }, { language: null }]) {
      assert.strictEqual(strip('a // b', options as never), 'a ');
    }
  });

  it('should work as a callback of map', () => {
    assert.deepStrictEqual(['a // b', '/* c */d'].map(strip as never), ['a ', 'd']);
    assert.deepStrictEqual(['a // b', '/* c */d'].map(strip.line as never), ['a ', '/* c */d']);
  });
});
