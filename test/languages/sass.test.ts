import { expect, it } from 'vitest';
import strip from '../../index.js';
import type { Method } from '../compat/results.mts';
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

const all: Method[] = ['strip', 'line', 'block', 'first'];
const blocks: Method[] = ['strip', 'block', 'first'];
const lines: Method[] = ['strip', 'line', 'first'];

// The outputs with and without preserveNewlines.
it.each<[Method[], string, string, string?]>([
  // The lines below can also go on with the expression.
  [all, '$a:\n//\n 1', '$a:\n//\n 1'],
  [all, 'a\n x: 1+\n //\n  2', 'a\n x: 1+\n //\n  2'],
  [all, 'a\n  font:\n    // b\n      size: 1', 'a\n  font:\n    // b\n      size: 1'],
  [all, 'a >\n// b\n  c /* "\n', 'a >\n// b\n  c /* "\n'],
  [all, '@return\n  // b\n    1 // c', '@return\n  // b\n    1 // c'],
  [all, '@if 1 and\n  // b\n    2', '@if 1 and\n  // b\n    2'],
  [all, '@each $a, $b\n  // c\n    in d', '@each $a, $b\n  // c\n    in d'],
  [all, '@for $a from 1\n  // c\n    to 2', '@for $a from 1\n  // c\n    to 2'],
  [all, 'a: 1 +\n  /* b\n// c */ 2', 'a: 1 +\n  /* b\n// c */ 2'],
  [lines, 'a\n  x: 1 +\n  // b\n  2', 'a\n  x: 1 +\n  \n  2'],
  [lines, 'a\n  font:\n    // b\n    size: 1', 'a\n  font:\n    \n    size: 1'],
  [lines, 'a\n  x: 50%\n  // b\n    y: 1', 'a\n  x: 50%\n  \n', 'a\n  x: 50%\n  '],
  [blocks, 'a: 1 +\n  /* b\n    c */ 2', 'a: 1 +\n  \n 2', 'a: 1 +\n   2'],
  // A bare opener takes the next line.
  [blocks, '/*\n*/', '\n', ''],
  [blocks, '/*\na\n x: 1', '\n\n', ''],
  [blocks, '/*\n//\na\n x: 1', '\n\na\n x: 1', 'a\n x: 1'],
  [['line'], '/*\n//\na\n x: 1', '/*\n//\na\n x: 1'],
  [blocks, 'a\n  /* \n\nb\n  y: 1', 'a\n  \n\n\n  y: 1', 'a\n  y: 1'],
  [blocks, '/**\na\n x: 1', '\na\n x: 1', 'a\n x: 1'],
  // After code a block ends at its closing marker.
  [blocks, 'a/*\n*/', 'a\n', 'a'],
  [blocks, 'a/*\n//*/', 'a\n', 'a'],
  [blocks, 'a/*\n//*/\n x: 1', 'a\n\n x: 1', 'a\n x: 1'],
  [['line'], 'a/*\n//*/\n x: 1', 'a/*\n//*/\n x: 1'],
  [blocks, 'x\n  y: 1 /* b\nc */ + 2', 'x\n  y: 1 \n + 2', 'x\n  y: 1  + 2'],
  [blocks, '@import "a" /* b\n*/', '@import "a" \n', '@import "a" '],
  [blocks, '@import "a",/* b\n*/"c"', '@import "a",\n"c"', '@import "a","c"'],
  [all, '@import a/*\n@import b/**/*', '@import a/*\n@import b/**/*'],
])('%o ends the comments of %j', (methods, input, preserved, compact = preserved) => {
  for (const method of methods) {
    const run = method === 'strip' ? strip : strip[method];
    expect(run(input, options), method).toBe(preserved);
    expect(run(input, { language: 'sass' }), method).toBe(compact);
  }
});

it('keeps a protected block after code whole', () => {
  const input = 'a/*!\n//*/\n x: 1 //c';
  for (const method of [strip, strip.line, strip.first]) {
    expect(method(input, { ...options, safe: true })).toBe('a/*!\n//*/\n x: 1 ');
  }
  expect(strip.block(input, { ...options, safe: true })).toBe(input);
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

it.each([
  '/*',
  '//',
  'a /*',
  '/**/',
  'a\n  /* b\n    c\n',
  '(//\n',
  '"/*',
  'a:\n //\n',
  'a:\n //\n  1\n',
  '/*\n*/\n',
  '@import a/*',
])('reads repeated %j in linear time', (unit) => {
  checkRepeated(options, unit, '//', (input) => strip(input, options));
});

it.each(['a /**/', 'a /*', '/**/', '/*\n */', 'a:\n//'])('reads nested %j in linear time', (unit) => {
  const nested = (depth: number) =>
    Array.from({ length: depth }, (_, i) => `${unit}\n`.replace(/^/gm, ' '.repeat(i))).join('') +
    ' '.repeat(depth) +
    'x'.repeat(depth * depth);
  const time = (input: string) => {
    const times = Array.from({ length: 5 }, () => {
      const start = performance.now();
      strip(input, { language: 'sass' });
      return performance.now() - start;
    });
    return Math.min(...times);
  };
  expect(time(nested(512))).toBeLessThan(4 * time(`${nested(64)}\n`.repeat(64)) + 1);
});
