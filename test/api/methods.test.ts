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

describe('strip.line, strip.block and strip.first', () => {
  it('should strip line comments', () => {
    const actual = strip.line('foo // this is a comment\n/* me too */');
    const expected = 'foo \n/* me too */';
    assert.strictEqual(actual, expected);
  });

  it('should strip block comments', () => {
    const actual = strip.block('foo // this is a comment\n/* me too */');
    const expected = 'foo // this is a comment\n';
    assert.strictEqual(actual, expected);
  });

  // see https://github.com/jonschlinkert/strip-comments/issues/31
  it('should only strip the first comment', () => {
    const expected = read('expected/banner.js');
    const fixture = read('fixtures/banner.js');
    const actual = strip.first(fixture);
    assert.strictEqual(actual, expected);
  });

  // see https://github.com/jonschlinkert/strip-comments/issues/31
  it('should strip the first non-protected comment', () => {
    const expected = read('expected/banner-protected.js');
    const fixture = read('fixtures/banner.js');
    const actual = strip.first(fixture, { keepProtected: true });
    assert.strictEqual(actual, expected);
  });
});

describe('block comments', () => {
  it('should strip block comments from a function', () => {
    const actual = strip.block('var bar = function(/* this is a comment*/) {return;};');
    const expected = 'var bar = function() {return;};';
    assert.strictEqual(actual, expected);
  });

  it('should strip block comments before and from a function', () => {
    const actual = strip.block('/* this is a comment */\nvar bar = function(/*this is a comment*/) {return;};');
    const expected = 'var bar = function() {return;};';
    assert.strictEqual(actual, expected);
  });

  it('should strip block comments before, after and from a function', () => {
    const actual = strip.block(
      '/* this is a comment */var bar = function(/*this is a comment*/) {return;};\n/* this is a comment*/',
    );
    const expected = 'var bar = function() {return;};\n';
    assert.strictEqual(actual, expected);
  });
});

describe('line comments', () => {
  it('should strip line comments', () => {
    const actual = strip.line('// this is a line comment\nvar bar = function(/*this is a comment*/) {return;};');
    const expected = '\nvar bar = function(/*this is a comment*/) {return;};';
    assert.strictEqual(actual, expected);
  });

  it('should strip line comments with leading whitespace', () => {
    const actual = strip.line(' //                           this should be stripped');
    const expected = ' ';
    assert.strictEqual(actual, expected);
  });

  it('should not strip line comments in quoted strings', () => {
    const actual = strip.line('var foo = "//this is not a comment";');
    const expected = 'var foo = "//this is not a comment";';
    assert.strictEqual(actual, expected);
  });

  it('should strip line comments after quoted strings', () => {
    const actual = strip.line('var foo = "//this is not a comment"; //this should be stripped');
    const expected = 'var foo = "//this is not a comment"; ';
    assert.strictEqual(actual, expected);
  });

  it('should not be whitespace sensitive', () => {
    const actual = strip.line(
      'var foo = "//this is not a comment"; //                           this should be stripped',
    );
    const expected = 'var foo = "//this is not a comment"; ';
    assert.strictEqual(actual, expected);
  });

  it('should not strip URLs in a quoted string', () => {
    const actual = strip.line('var foo = "http://github.com"; //                           this should be stripped');
    const expected = 'var foo = "http://github.com"; ';
    assert.strictEqual(actual, expected);
  });

  it('should strip URLs in a line comment', () => {
    const actual = strip.line('// http://github.com"');
    const expected = '';
    assert.strictEqual(actual, expected);
  });

  it('should strip URLs in a block comment', () => {
    const actual = strip.block('/**\n* http://github.com\n *\n */');
    const expected = '';
    assert.strictEqual(actual, expected);
  });

  it('should strip line comments before a function, and not block comments', () => {
    const actual = strip.line(
      '/* this is a comment */\n//this is a comment\nvar bar = function(/*this is a comment*/) {return;};',
    );
    const expected = '/* this is a comment */\n\nvar bar = function(/*this is a comment*/) {return;};';
    assert.strictEqual(actual, expected);
  });

  it('should strip line comments before and after a function, and not block comments', () => {
    const actual = strip.line(
      '/* this is a comment */\n//this is a comment\nvar bar = function(/*this is a comment*/) {return;};\n//this is a line comment',
    );
    const expected = '/* this is a comment */\n\nvar bar = function(/*this is a comment*/) {return;};\n';
    assert.strictEqual(actual, expected);
  });
});
