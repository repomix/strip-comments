import assert from 'node:assert/strict';
import fc from 'fast-check';
import baseline from 'strip-comments-baseline';
import strip from '../../index.js';
import { TRICKY, pieces, program, namedKeywordProgram } from '../support/generators.js';
import { languages, methods, result } from './results.mjs';

const numRuns = Number(process.env.FC_NUM_RUNS ?? 300);
assert.ok(Number.isSafeInteger(numRuns) && numRuns > 0, 'FC_NUM_RUNS must be a positive integer');

const scanner = fc.oneof(
  program(true).map(input => ({ input, jsx: true, typescript: true })),
  program(false).map(input => ({ input, jsx: false, typescript: true })),
  namedKeywordProgram.map(input => ({ input, jsx: true, typescript: false })),
  fc.record({ input: pieces([...TRICKY, '<p>', '</p>', '/[//]/', '\n', '\r'], 80), jsx: fc.boolean(), typescript: fc.boolean() })
).map(sample => ({ ...sample, language: 'js-scanner' }));

const regex = fc.record({
  language: fc.constantFrom(...languages),
  input: pieces([
    ...TRICKY, '\n', '\r\n', '\\', '//!', '/*!', '--', '⍝', '(*', '*)', '{-', '-}', '<!--', '-->',
    '--[[', ']]', '%{', '%}', '%', '?>', '"""', "'''", '=begin', '=end', '#!', '//go:'
  ], 80)
});

const flags = fc.record({
  keepProtected: fc.boolean(), preserveNewlines: fc.boolean(), safe: fc.boolean(), first: fc.boolean()
});

for (const [name, source] of Object.entries({ scanner, regex })) {
  fc.assert(fc.property(source, flags, ({ input, ...mode }, options) => {
    for (const method of methods) {
      const opts = { ...mode, ...options };
      if (method === 'parse') Object.assign(opts, { line: true, block: true });
      const expected = result(baseline, method, input, opts);
      assert.equal(result(strip, method, input, opts), expected, method);
    }
  }), { numRuns });
  console.log(`${name}: ${numRuns} inputs, ${numRuns * methods.length} comparisons with 2.5.8`);
}
