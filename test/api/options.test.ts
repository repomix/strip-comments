/*!
 * strip-comments <https://github.com/jonschlinkert/strip-comments>
 *
 * Copyright (c) 2014-2018, Jon Schlinkert.
 * Released under the MIT license.
 */

import assert from 'node:assert';
import { describe, it } from 'vitest';
import strip from '../../index.js';
import candidates from '../support/candidates.mts';
import { read } from '../support/read.mts';
import { scan } from '../support/scanner.mts';

describe('strip and safe mode', () => {
  it('should strip all multiline, singleline, block and line comments', () => {
    const fixture = read('fixtures/strip-all.js');
    const expected = read('expected/strip-all.js');
    const actual = strip(fixture);
    assert.strictEqual(actual, expected);
  });

  it('should not strip !important block comments', () => {
    const fixture = read('fixtures/strip-all.js');
    const actual = strip.block(fixture, { safe: true });
    const expected = read('expected/strip-keep-block.js');
    assert.strictEqual(actual, expected);
  });

  it('should strip only line comments that do not start with `//!` (safe:true)', () => {
    const fixture = read('fixtures/strip-keep-line.js');
    const actual = strip.line(fixture, { safe: true });
    const expected = read('expected/strip-keep-line.js');
    assert.strictEqual(actual, expected);
  });
});

describe('preserveNewlines', () => {
  it('should strip all comments, but keep newlines', () => {
    const fixture = read('fixtures/strip-all.js');
    const expected = read('expected/strip-keep-newlines.js');
    const actual = strip(fixture, { preserveNewlines: true });
    assert.strictEqual(actual, expected);
  });
});

describe('JavaScript options', () => {
  const input = 'a(); // line\n/* block */\nb(); //! line\n/*! block */\nc();\n';

  it('should strip all comments', () => {
    assert.strictEqual(scan(input), 'a(); \nb(); \nc();\n');
  });

  it('should strip only block comments with .block', () => {
    assert.strictEqual(
      strip.block(input, { language: 'javascript', typescript: false }),
      'a(); // line\nb(); //! line\nc();\n',
    );
  });

  it('should strip only line comments with .line', () => {
    assert.strictEqual(
      strip.line(input, { language: 'javascript', typescript: false }),
      'a(); \n/* block */\nb(); \n/*! block */\nc();\n',
    );
  });

  it('should not treat // inside a line-kept comment as anything else', () => {
    assert.strictEqual(
      strip.block('a(); // x /* y */\nb();', { language: 'javascript', typescript: false }),
      'a(); // x /* y */\nb();',
    );
  });

  it('should strip only the first removable comment with .first', () => {
    assert.strictEqual(
      strip.first('//! keep\nx(); // remove\ny(); // stay', {
        language: 'javascript',
        typescript: false,
        keepProtected: true,
      }),
      '//! keep\nx(); \ny(); // stay',
    );
    assert.strictEqual(
      strip.first('/*a*/x();/*b*/', { language: 'javascript', typescript: false, preserveNewlines: true }),
      'x();/*b*/',
    );
  });

  it('should strip only the first comment', () => {
    assert.strictEqual(
      strip.first(input, { language: 'javascript', typescript: false }),
      'a(); \n/* block */\nb(); //! line\n/*! block */\nc();\n',
    );
  });

  it('should apply TypeScript-only readings only with the typescript option', () => {
    assert.strictEqual(
      strip('const v = f<T>/2; // c', { language: 'javascript', jsx: true, typescript: true }),
      'const v = f<T>/2; // c',
    );
    assert.deepStrictEqual(candidates('const v = f<T>/2; // c', true, true), [18, 22]);
    // JavaScript: `f < T > /2; // c` holds a regex, not a comment
    assert.strictEqual(
      strip('const v = f<T>/2; // c', { language: 'javascript', typescript: false, jsx: true }),
      'const v = f<T>/2; // c',
    );
    assert.strictEqual(strip('a<b>/[//]/; // c', { language: 'javascript', typescript: false }), 'a<b>/[//]/; ');
    // jsx: false keeps defaulting to TypeScript
    assert.strictEqual(
      strip('const v = f<T> / n; "//"; // c', { language: 'javascript', jsx: false }),
      'const v = f<T> / n; "//"; ',
    );
  });
});
