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
