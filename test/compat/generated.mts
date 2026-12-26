import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import baseline from 'strip-comments-baseline';
import { namedKeywordProgram, pieces, program, TRICKY } from '../support/generators.mts';
import { entryPoint, methods, profiles, result } from './results.mts';

const { default: strip }: { default: typeof import('../../index.js') } = await import(entryPoint().href);
const numRuns = Number(process.env.FC_NUM_RUNS ?? 300);
assert.ok(Number.isSafeInteger(numRuns) && numRuns > 0, 'FC_NUM_RUNS must be a positive integer');

const scanner = fc.record({
  language: fc.constant('js-scanner'),
  jsx: fc.boolean(),
  typescript: fc.boolean(),
  input: fc.oneof(
    program(true),
    program(false),
    namedKeywordProgram,
    pieces([...TRICKY, '<p>', '</p>', '/[//]/', '\n', '\r', '\u2028', '\u2029', '\u202f', '\u205f', '\ufeff'], 80),
  ),
});

const markers = pieces(
  [
    '_',
    '\r',
    '\u2028',
    '\u2029',
    '\x01',
    ...TRICKY,
    '\n',
    '\r\n',
    '\\',
    '//!',
    '/*!',
    '--',
    '⍝',
    '(*',
    '*)',
    '{-',
    '-}',
    '<!--',
    '-->',
    '--[[',
    ']]',
    '%{',
    '%}',
    '%',
    '?>',
    '"""',
    "'''",
    '=begin',
    '=end',
    '#!',
    '//go:',
  ],
  80,
);

const flags = fc.record({
  line: fc.boolean(),
  block: fc.boolean(),
  keepProtected: fc.boolean(),
  preserveNewlines: fc.boolean(),
  safe: fc.boolean(),
  first: fc.boolean(),
});

const sources: Record<string, fc.Arbitrary<import('../../index.js').StripOptions & { input: string }>> = { scanner };
for (const language of Object.keys(profiles)) {
  sources[language] = fc.record({ language: fc.constant(language), input: markers });
}

for (const [name, source] of Object.entries(sources)) {
  fc.assert(
    fc.property(source, flags, ({ input, ...mode }, options) => {
      for (const method of methods) {
        const opts = { ...mode, ...options };
        const expected = result(baseline, method, input, opts);
        assert.equal(result(strip, method, input, opts), expected, method);
      }
    }),
    { numRuns },
  );
  console.log(`${name}: ${numRuns} inputs, ${numRuns * methods.length} comparisons with 2.5.8`);
}
