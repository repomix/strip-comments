import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import strip from '../../index.js';
import { read } from '../support/read.mts';

const options = { language: 'groovy' };

describe('Groovy', () => {
  it('respects first and protected blocks while preserving newlines', () => {
    const flags = { ...options, preserveNewlines: true };
    expect(strip.first('/* a\nb */x/* c */', flags)).toBe('\nx/* c */');
    expect(strip('/*! keep */x/* c */', { ...flags, safe: true })).toBe('/*! keep */x');
  });

  it('keeps strings in build scripts', () => {
    expect(strip(read('languages/fixtures/groovy.txt'), options)).toBe(read('expected/other/groovy.txt'));
  });

  it.each([
    "'//'",
    '"${call("/*")} // text"',
    "'''first\n// text\n'''",
    '"""first\n${"//"} /* text */"""',
    'def pattern = /a\\/\\/b\\/*c/',
    'return /a${"//"}b/',
    'def url = $/http://host/*path*/ /$',
    'def url = $/$$ $/ ${"//"} /$',
    'a / b / c',
    'a / "https://host".size()',
  ])('keeps %s', (text) => {
    expect(strip(text + ' // tail', options)).toBe(text + ' ');
  });

  it('keeps division after a slashy string', () => {
    const text = 'def x = /]*/--*/}|//\n/ // end';
    expect(strip(text, options)).toBe(text);
  });

  it('keeps ambiguous triple quotes with an invalid escape', () => {
    const text = "def x = '''a'*/\\--\n''' // end";
    expect(strip(text, options)).toBe(text);
  });

  it('leaves the shebang and skips disabled comment kinds', () => {
    const text = '#!groovy // args\n/* // */x// /*';
    expect(strip.line(text, options)).toBe('#!groovy // args\n/* // */x');
    expect(strip.block(text, options)).toBe('#!groovy // args\nx// /*');
    expect(strip.first(text, options)).toBe('#!groovy // args\nx// /*');
    expect(strip('/*! doc */', { ...options, keepProtected: true })).toBe('/*! doc */');
  });

  it('handles long chains of divisions', () => {
    const text = 'x / '.repeat(50000) + 'y ';
    expect(strip(text + '// end', options)).toBe(text);
  });

  it('keeps text inside single quotes', async () => {
    await fc.assert(
      fc.property(fc.string(), (s) => {
        const text = "'" + s.replace(/['\\\r\n]/g, '') + "//'";
        expect(strip(text, options)).toBe(text);
      }),
    );
  });
});

it.each(['def pct = (covered\n    / total * 100)', 'i++ / 2', 'i-- / 2', 'a.in / 2'])(
  'keeps division in %s separate from the next string',
  (expression) => {
    const next = "\ndef u = 'a/b // c'";
    expect(strip(expression + next, options)).toBe(expression + next);
  },
);

it('allows a slashy string after a commented assignment', () => {
  const text = 'def pattern = /* note */ / text " /';
  expect(strip(text + ' // end', options)).toBe('def pattern =  / text " / ');
});

it('keeps a whitespace-only slashy string followed by division on a new line', () => {
  const text = 'def x = 1\n/ // divisor';
  expect(strip(text, options)).toBe(text);
});
