import * as fc from 'fast-check';
import { expect, it } from 'vitest';
import strip from '../../index.js';
import compile from '../../lib/compile.js';

const parse = strip.parse as (
  input: string,
  options: import('../../index.js').StripOptions,
) => Parameters<typeof compile>[0];

const languages = [
  'c',
  'cpp',
  'cc',
  'cxx',
  'csharp',
  'java',
  'go',
  'rust',
  'kotlin',
  'dart',
  'swift',
  'php',
  'css',
  'sass',
  'less',
];

it('resumes code at the matching block close and keeps adjacent words separate', async () => {
  await fc.assert(
    fc.property(
      fc.constantFrom('rust', 'swift', 'kotlin', 'dart', 'scala'),
      fc.integer({ min: 2, max: 8 }),
      fc.constantFrom('x', '_', 'return'),
      fc.constantFrom('y', '_x', '0'),
      (language, depth, left, right) => {
        const open = '/* '.repeat(depth) + '" // ';
        const expected = left + ' ' + right;
        // C treats every subsequent opener as ordinary comment text.
        expect(strip(left + open + '*/' + right, { language: 'c' })).toBe(expected);
        const nested = open + '*/'.repeat(depth) + '/**/';
        expect(strip(left + nested + right, { language })).toBe(expected);
      },
    ),
  );
});

it.each([...languages, 'lua'])('separates words around %s blocks on both paths', (language) => {
  const lua = language === 'lua';
  const input = lua ? 'local enabled = default--[[ fallback ]]or false' : 'return/* x */value';
  const expected = lua ? 'local enabled = default or false' : 'return value';
  const block = lua ? '--[=[x]=]' : '/**/';
  const flags = { language, block: true, line: true };
  expect(strip(input, flags)).toBe(expected);
  expect(strip.first(input, flags)).toBe(expected);
  expect(compile(parse(input, flags), {})).toBe(expected);
  for (const [left, right, space] of [
    ['_', '0', ' '],
    ['x', '_', ' '],
    ['x', ';', ''],
    ['(', 'y', ''],
    ['x ', 'y', ''],
  ]) {
    const code = left + block + block + right;
    expect(strip.block(code, { language })).toBe(left + space + right);
    expect(compile(parse(code, flags), flags)).toBe(left + space + right);
  }
});

it('only inserts a separator when no newline remains', () => {
  for (const preserveNewlines of [false, true]) {
    const flags = { language: 'c', line: true, block: true, preserveNewlines };
    for (const input of ['a/*\n*/b', 'a/**/\nb', 'a/**//*\n*//**/b']) {
      const expected = preserveNewlines ? 'a\nb' : 'a b';
      expect(strip(input, flags)).toBe(expected);
      expect(compile(parse(input, flags), flags)).toBe(expected);
    }
  }
});

it('leaves retained blocks and punctuation alone', () => {
  expect(strip('a/*!x*/b', { language: 'c', safe: true })).toBe('a/*!x*/b');
  expect(strip.first('a/**/b/**/c', { language: 'c' })).toBe('a b/**/c');
  expect(strip('a/* outer /* inner */ end */b', { language: 'rust' })).toBe('a b');
});

it.each(['html', 'xml', 'vue', 'svelte'])('keeps adjacent %s markup together', (language) => {
  expect(strip('a<!--x-->b', { language })).toBe('ab');
});

it('keeps legacy profiles unchanged', () => {
  expect(strip('a/**/b')).toBe('ab');
  expect(strip('a(* x *)b', { language: 'ocaml' })).toBe('ab');
});
