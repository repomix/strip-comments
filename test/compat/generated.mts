import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import baseline from 'strip-comments-baseline';
import { markers, namedKeywordProgram, pieces, program, TRICKY } from '../support/generators.mts';
import { entryPoint, methods, profiles, result, scannerLanguages, unchanged } from './results.mts';

const { default: strip }: { default: typeof import('../../index.js').default } = await import(entryPoint().href);
const {
  compile,
}: { compile: (tree: import('../../index.js').Block, options: import('../../index.js').StripOptions) => string } =
  await import(new URL('./lib/compile.js', entryPoint()).href);
const numRuns = Number(process.env.FC_NUM_RUNS ?? 300);
assert.ok(Number.isSafeInteger(numRuns) && numRuns > 0, 'FC_NUM_RUNS must be a positive integer');

const programs = fc.oneof(
  program(true),
  program(false),
  namedKeywordProgram,
  pieces([...TRICKY, '<p>', '</p>', '/[//]/', '\n', '\r', '\u2028', '\u2029', '\u202f', '\u205f', '\ufeff'], 80),
);
const scanner = fc.record({
  language: fc.constant('js-scanner'),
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
for (const language of Object.keys(profiles)) {
  sources[language] = fc.record({ language: fc.constant(language), input: markers });
}

for (const language of scannerLanguages) {
  sources[language] = fc.record({ language: fc.constant(language), input: programs });
}

for (const [name, source] of Object.entries(sources)) {
  await fc.assert(
    fc.property(source, flags, ({ input, ...mode }, options) => {
      const historical = unchanged(name, input);
      const comments =
        historical && name !== 'scanner' ? baseline.parse(input, { ...mode, block: true, line: true }).nodes : [];
      for (const method of methods) {
        const opts = { ...mode, ...options };
        // In 2.6.0, disabling one kind could change how the other kind was scanned.
        const disabled = comments.some(
          ({ type }) =>
            (type === 'line' && (method === 'block' || method === 'parse') && !opts.line) ||
            (type === 'block' && (method === 'line' || method === 'parse') && !opts.block),
        );
        // The 2.6.0 regex compiler can strip multiple blocks in this mode.
        const firstBlock =
          name !== 'scanner' &&
          method !== 'parse' &&
          (method !== 'line' || opts.block) &&
          opts.preserveNewlines &&
          (method === 'first' || opts.first);
        // 2.6.0 counted a protected line as the first removal.
        const protectedLine =
          method !== 'parse' &&
          (method !== 'block' || opts.line) &&
          (method === 'first' || opts.first) &&
          (opts.keepProtected || opts.safe) &&
          comments.some((node) => node.type === 'line' && node.protected);
        if (!historical || disabled || firstBlock || protectedLine) {
          if (method === 'parse') continue;
          if (method !== 'line') opts.block = true;
          if (method !== 'block') opts.line = true;
          if (method === 'first') opts.first = true;
          const fn = method === 'strip' ? strip : strip[method];
          assert.equal(fn(input, { ...mode, ...options }), compile(strip.parse(input, opts), opts), method);
          continue;
        }
        const expected = result(baseline, method, input, opts);
        assert.equal(result(strip, method, input, opts), expected, method);
      }
    }),
    { numRuns },
  );
  console.log(`${name}: ${numRuns} inputs`);
}
