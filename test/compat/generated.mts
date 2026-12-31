import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { markers, namedKeywordProgram, pieces, program, TRICKY } from '../support/generators.mts';
import { compareOutput } from './compare.mts';
import { entryPoint, languages, methods, scannerLanguages, unchanged } from './results.mts';

const { default: strip }: { default: typeof import('../../index.js').default } = await import(entryPoint().href);
const numRuns = Number(process.env.FC_NUM_RUNS ?? 300);
assert.ok(Number.isSafeInteger(numRuns) && numRuns > 0, 'FC_NUM_RUNS must be a positive integer');

const programs = fc.oneof(
  program(true),
  program(false),
  namedKeywordProgram,
  pieces([...TRICKY, '<p>', '</p>', '/[//]/', '\n', '\r', '\u2028', '\u2029', '\u202f', '\u205f', '\ufeff'], 80),
);
const scanner = fc.record({
  language: fc.constantFrom(...scannerLanguages),
  jsx: fc.boolean(),
  typescript: fc.boolean(),
  input: programs,
});

const flags = fc.record({
  line: fc.boolean(),
  block: fc.boolean(),
  keepProtected: fc.boolean(),
  preserveNewlines: fc.boolean(),
  safe: fc.boolean(),
  first: fc.boolean(),
});

const sources: Record<string, fc.Arbitrary<import('../../index.js').StripOptions & { input: string }>> = { scanner };
for (const language of languages) {
  sources[language] = fc.record({ language: fc.constant(language), input: markers });
}

for (const language of scannerLanguages) {
  sources[language] = fc.record({ language: fc.constant(language), input: programs });
}

for (const [name, source] of Object.entries(sources)) {
  await fc.assert(
    fc.property(source, flags, ({ input, ...mode }, options) => {
      const historical = unchanged(mode.language ?? name, input);
      const opts = { ...mode, ...options };
      for (const method of methods) compareOutput(strip, method, input, opts, historical);
    }),
    { numRuns },
  );
  console.log(`${name}: ${numRuns} inputs`);
}
