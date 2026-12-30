import { expect, it } from 'vitest';
import strip from '../../index.js';

it('keeps an unclosed block comment and the code after it', () => {
  const input = '/* a */\n/*! heading\na\n  color: red // b\n';
  for (const preserveNewlines of [false, true]) {
    const options = { language: 'sass', preserveNewlines };
    const expected = `${preserveNewlines ? '\n' : ''}/*! heading\na\n  color: red // b\n`;
    expect(strip(input, options)).toBe(expected);
    expect(strip.block(input, options)).toBe(expected);
    expect(strip.first(expected, options)).toBe(expected);
  }
  const vue = '<style lang="sass">/* a\nb\n  c: d</style>';
  expect(strip(vue, { language: 'vue' })).toBe(vue);
});

it('removes closed comments', () => {
  expect(strip('a\n  /* b\n     c */\n  color: red // d', { language: 'sass' })).toBe('a\n    color: red ');
});
