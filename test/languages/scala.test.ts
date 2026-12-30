import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import strip from '../../index.js';
import { read } from '../support/read.mts';

const options = { language: 'scala' };

describe('Scala', () => {
  it('respects first and protected blocks while preserving newlines', () => {
    const flags = { ...options, preserveNewlines: true };
    expect(strip.first('/* a\nb */x/* c */', flags)).toBe('\nx/* c */');
    expect(strip('/*! keep */x/* c */', { ...flags, safe: true })).toBe('/*! keep */x');
  });

  it('keeps interpolated strings and removes nested comments', () => {
    expect(strip(read('languages/fixtures/scala.txt'), options)).toBe(read('expected/other/scala.txt'));
  });

  it.each([
    '"http://example"',
    '""" /* text */ """""',
    's"${f("a//b")} // text"',
    'raw"""${"/*"} // text"""',
    's"$${ // literal"',
    '"${ // plain"',
    "'a + 'symbol + '\"'",
    '`/*` + `//`',
    'a /:* b */ c',
  ])('keeps %s', (value) => {
    expect(strip(value + ' // tail', options)).toBe(value + ' ');
  });

  it('skips disabled comment kinds and keeps shebangs', () => {
    const src = '#!scala // args\n/* // */x// /*';
    expect(strip.line(src, options)).toBe('#!scala // args\n/* // */x');
    expect(strip.block(src, options)).toBe('#!scala // args\nx// /*');
    expect(strip.first(src, options)).toBe('#!scala // args\nx// /*');
    expect(strip('//! doc', { ...options, safe: true })).toBe('//! doc');
  });

  it('keeps Scala CLI directives including comment markers in their arguments', () => {
    const directives = '//> using scala 3.3\r\n  //> using repository "https://host/*"\r\n';
    const src = directives + '// note\nval x = 1 //> tail';
    expect(strip(src, options)).toBe(directives + '\nval x = 1 ');
    expect(strip.first(src, options)).toBe(directives + '\nval x = 1 //> tail');
    expect(strip.block(src, options)).toBe(src);
  });

  it('handles long runs of closing quotes', () => {
    const text = '"""x' + '"'.repeat(100000);
    expect(strip(text + '// end', options)).toBe(text);
  });

  it('preserves string contents', async () => {
    await fc.assert(
      fc.property(fc.string(), (s) => {
        const text = JSON.stringify(s + '// /*');
        expect(strip(text, options)).toBe(text);
      }),
    );
  });
});
