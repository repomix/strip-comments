import { describe, expect, it } from 'vitest';
import strip from '../../index.js';
import { checkRepeated } from '../support/growth.mts';

const methods = [strip, strip.line, strip.block, strip.first];

/** Checks `strip` with and without `preserveNewlines`, alone and in components. */
function check(language: string, input: string, output: string) {
  for (const preserveNewlines of [false, true]) {
    expect(strip(input, { language, preserveNewlines })).toBe(output);
    for (const component of ['vue', 'svelte']) {
      const style = (text: string) => `<style lang="${language}">\n${text}\n</style>`;
      expect(strip(style(input), { language: component, preserveNewlines })).toBe(style(output));
    }
  }
}

describe.each(['scss', 'less', 'sass'])('%s', (language) => {
  // The indented syntax has no braces or semicolons.
  const rule = (...lines: string[]) =>
    language === 'sass' ? `a\n  ${lines.join('\n  ')}` : `a {\n  ${lines.join(';\n  ')};\n}`;

  it.each([
    '--x: https://a.b',
    '--x:https://a.b/*',
    '--x: https://a.b/c//d',
    '--x: 1px git+ssh://a.b, HTTP://c.d "e"',
    '--x: (https://a.b)',
    '--B_1- : u://x',
    '--#{$x}-a: u://x',
    '--@{x}: u://x',
    '--é: u://x',
  ])('keeps the URL in %j', (declaration) => {
    const input = rule(declaration, 'y: 1');
    check(language, input, input);
    for (const method of methods) expect(method(input, { language })).toBe(input);
  });

  it('removes comments after a URL', () => {
    check(language, 'a\n  --x: https://a.b // c /*\n  y: 1 // d', 'a\n  --x: https://a.b \n  y: 1 ');
    check(language, 'a\n  --x: u://a /* b */ "//" // c', 'a\n  --x: u://a  "//" ');
    expect(strip.line('--x: u://a /* b */ // c', { language })).toBe('--x: u://a /* b */ ');
    expect(strip.block('--x: u://a /* b */ // c', { language })).toBe('--x: u://a  // c');
    expect(strip.first('--x: u://a // b\ny: 1 // c', { language })).toBe('--x: u://a \ny: 1 // c');
  });

  it('ends a URL before a block comment', () => {
    const lines = (value: string) => rule(`--x: u://a.b${value}`, 'y: 1');
    const input = lines('/* c/*.svg */');
    check(language, input, lines(''));
    for (const method of [strip, strip.block, strip.first]) expect(method(input, { language })).toBe(lines(''));
    expect(strip.line(input, { language })).toBe(input);
    expect(strip.block(lines('/*.svg; /* c */ d'), { language })).toBe(lines(' d'));
  });

  // Reading goes on with the next line as if a comment had ended the line with the URL.
  it.each(['/* b', '"', '`', 'url(', '('])('leaves the next lines alone after a URL and %j', (rest) => {
    const lines = (url: string) => `a\n  --x: ${url} ${rest}\n  y: 1 // c\nb\n  /* d */ z: 1`;
    const output = `a\n  --x: https://a.b ${rest}\n  y: 1 \nb\n   z: 1`;
    expect(strip(lines('https://a.b'), { language })).toBe(output);
  });

  it.each([
    '&--a:hover { ',
    '--item:hover { ',
    '.b--m:not(.a) ',
    'y: https:',
    '--x: 1 ',
    '--x: "\\e001" ',
    '--stops: 10%, 90% ',
    '--https:',
    '.a\n  y: https:',
    '--x: 1; y: https:',
  ])('removes a comment after %j', (code) => {
    expect(strip(`${code}// a/*.svg\n  z: 1 /* b */`, { language })).toBe(`${code}\n  z: 1 `);
  });

  it.each([
    '--x: u://a;',
    '--x: u://a;\n',
    ' u://a',
    ' u://a /*\n',
    '--x: u://a /*\n',
    '--x: u://a url(\n',
    '--',
    '*/--a:',
    '1:',
  ])('reads repeated %j in linear time', (unit) => {
    checkRepeated({ language }, unit, '//', (input) => strip(`--x:${input}`, { language }));
  });
});

it('keeps a URL in a minified rule', () => {
  for (const language of ['scss', 'less']) {
    check(language, 'a{y:1;--x:https://a.b;z:url(//c)}b{y:1}// d', 'a{y:1;--x:https://a.b;z:url(//c)}b{y:1}');
    check(language, 'a{/* b */--x:https://a.b}', 'a{--x:https://a.b}');
  }
});

it('keeps a URL in first below an import', () => {
  const input = '@import "theme.css" /* a\n  */\na\n  --x: https://a.b';
  expect(strip.first(input, { language: 'sass' })).toBe(input);
});

it('reads very long names and values', () => {
  const long = 'a'.repeat(10_000_000);
  for (const input of [`--${long}: u://a // b`, `--x: u://${long} // b`, `--x: u://a ${'1, '.repeat(2_400_000)}// b`]) {
    // Do not print the input when it fails.
    expect(strip(input, { language: 'less' }).length).toBeLessThan(input.length);
  }
});
