import { expect, it } from 'vitest';
import strip from '../../index.js';
import { checkRepeated } from '../support/growth.mts';

const options = { language: 'sass', preserveNewlines: true };

it.each([
  // Comments on their own lines take the deeper lines below them.
  ['// a\n  b\n\n  c\nx\n  y: 1', '\n\n\n\nx\n  y: 1'],
  ['a\n  // b\n    top: 1\n\n  y: 1', 'a\n  \n\n\n  y: 1'],
  ['a\n  /* b\n    c\n\n    d\n  y: 1', 'a\n  \n\n\n\n  y: 1'],
  ['/** a\n * b\n **/\nx\n  y: 1', '\n\n\nx\n  y: 1'],
  ['/*! a\nb\n  y: 1', '\nb\n  y: 1'],
  ['/* a\r\n  b\r\nx\r\n  y: 1', '\r\n\r\nx\r\n  y: 1'],
  ['/* a\r  b\rx\r  y: 1', '\r\rx\r  y: 1'],
  ['a\n\t/* b\n\t\tc */\n\ty: 1', 'a\n\t\n\n\ty: 1'],
  ['// a */\n  /* b\nx\n  y: 1', '\n\nx\n  y: 1'],
  ['/* a */ // b\nx', ' \nx'],
  ['/* a\n  b', '\n'],
  // Not after code.
  ['x\n  y: 1 // b\n    k: 1', 'x\n  y: 1 \n    k: 1'],
  ['x // c\n  y: 1', 'x \n  y: 1'],
  ['x\n  y: (1 /* c\n    d */ + 2)', 'x\n  y: (1 \n + 2)'],
  ['x /* c\n  y: 1', 'x /* c\n  y: 1'],
  ['@import a/*\n@import b/* // c', '@import a/*\n@import b/* '],
  // Not in brackets or after a comma.
  ['$m: (\n  // c\n    a: 1\n)', '$m: (\n  \n    a: 1\n)'],
  ['a,\n  // c\n    b\n  y: 1', 'a,\n  \n    b\n  y: 1'],
  ['a\n  b: "(" "// c" "/*"\n  // d\n    e', 'a\n  b: "(" "// c" "/*"\n  \n'],
  ['a\\"b // c"', 'a\\"b '],
])('strips %j', (input, output) => {
  expect(strip(input, options)).toBe(output);
});

it('removes a comment without a closing marker with its lines', () => {
  const input = 'a\n  /* b\n     c\n  color: red // d';
  expect(strip(input, { language: 'sass' })).toBe('a\n  color: red ');
  expect(strip('// a\n  b: 1\nc', { language: 'sass' })).toBe('\nc');
});

it('keeps protected comments whole', () => {
  const input = '/*! a\n  /* b\n//! c\n  // d\nx // e';
  expect(strip(input, { ...options, keepProtected: true })).toBe('/*! a\n  /* b\n//! c\n  // d\nx ');
});

it('reads SCSS by its own name', () => {
  expect(strip('/* a\nb */\n.x { y: 1 // c\n  }', { language: 'scss' })).toBe('.x { y: 1 \n  }');
  expect(strip('.x {}\n/* a\n.y {}', { language: 'scss' })).toBe('.x {}\n');
});

it.each(['vue', 'svelte'])('selects the syntax by lang in %s', (language) => {
  const style = (lang: string) => `<style lang="${lang}">\n/* a\nb\n  c: d</style>`;
  expect(strip(style('sass'), { language })).toBe('<style lang="sass">\nb\n  c: d</style>');
  expect(strip(style('scss'), { language })).toBe('<style lang="scss">\n</style>');
});

it.each(['/*', '//', 'a /*', '/**/', 'a\n  /* b\n    c\n', '(//\n', '"/*'])(
  'reads repeated %j in linear time',
  (unit) => {
    checkRepeated(options, unit, '//', (input) => strip(input, options));
  },
);
