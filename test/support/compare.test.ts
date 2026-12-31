import { expect, it } from 'vitest';
import strip from '../../index.js';
import { compareOutput } from '../compat/compare.mts';
import { type Method, unchanged } from '../compat/results.mts';
import { checkRepeated } from './growth.mts';

const safe = { safe: true };
const lines = { preserveNewlines: true };

it.each<[Method, string, strip.StripOptions, string]>([
  ['strip', '_/*!', { language: 'sass' }, '_/*!'],
  ['strip', '"/*!*/ /*"', { language: 'sass', ...safe, ...lines }, '"/*!*/ /*"'],
  ['strip', '/*!*//go:/*', { language: 'scss', ...safe, ...lines }, '/*!*//go:'],
  ['strip', 'a/*\r*/a', { language: 'c', ...lines }, 'a\ra'],
  ['strip', 'a/*!*//*\r\n*/a', { language: 'c', ...safe, ...lines }, 'a/*!*/\r\na'],
  ['strip', '<style lang=scss>/*</style>', { language: 'vue' }, '<style lang=scss></style>'],
  ['strip', '<style lang=scss>/*</style>', { language: 'svelte' }, '<style lang=scss></style>'],
  ['strip', '/*! /* a */ */ /* b */', { language: 'rust', ...safe }, '/*! /* a */ */ '],
  ['strip', '"a" // b', { language: 'PYTHON', jsx: true }, '"a" // b'],
  ['strip', 'a /* b */\nc // d', { language: 'JS' }, 'a \nc '],
  ['strip', 'a // b', { language: 'SCSS' }, 'a '],
  ['first', '/*!*///!\n/*', { language: 'c', ...safe }, '/*!*///!\n'],
])('accepts the output of %s for %j with %o', (method, input, options, output) => {
  expect(method === 'strip' ? strip(input, options) : strip[method](input, options)).toBe(output);
  compareOutput(strip, method, input, options, unchanged(options.language ?? '', input));
});

it.each<[Method, string, strip.StripOptions, string]>([
  ['strip', '/**/', { language: 'sass' }, '/**/'],
  ['strip', '_/*!', { language: 'sass' }, '_'],
  ['strip', '"/*!"', { language: 'rust', ...safe }, ''],
  ['line', '/*!*/', { language: 'rust', ...safe }, ''],
  ['strip', '"/*! "', { language: 'c', ...safe, ...lines }, '"/*!"'],
  ['strip', '\r', { language: 'c', ...lines }, ''],
  ['strip', '\r\n', { language: 'c', ...lines }, '\n'],
  ['strip', '" "/**/', { language: 'c' }, '""'],
  ['strip', 'a/**/\nb', { language: 'c' }, 'a b'],
  ['strip', 'a /*\n*/ b', { language: 'javascript' }, 'a  b'],
  ['strip', '/**/\n" "', { language: 'javascript' }, '""'],
])('rejects a wrong output of %s for %j with %o', (method, input, options, output) => {
  const broken = Object.assign(() => output, { block: () => output, line: () => output, first: () => output });
  for (const historical of [true, false]) {
    expect(() => compareOutput(broken, method, input, options, historical)).toThrow();
  }
});

it('compares repeated Sass openers in linear time', () => {
  const options = { language: 'scss', ...safe, ...lines };
  checkRepeated(options, '/*', '', (input) => compareOutput(strip, 'strip', `"${input}"/*`, options, false));
});
