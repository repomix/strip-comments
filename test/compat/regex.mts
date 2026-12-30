import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as fc from 'fast-check';
import baseline from 'strip-comments-baseline';
import type { Block, StripOptions } from '../../index.js';
import { corpus } from '../support/corpus.mts';
import { markers } from '../support/generators.mts';
import { fragments, modes } from '../support/release-inputs.mts';
import { entryPoint, languages, result, unchanged } from './results.mts';

const entry = entryPoint();
const { default: strip }: { default: typeof baseline } = await import(entry.href);
type Compile = (tree: Block, options: StripOptions) => string;
const { default: compile }: { default: Compile } = await import(new URL('./lib/compile.js', entry).href);
let comparisons = 0;

function compare(input: string, language: string, preserveNewlines: boolean, historical = unchanged(language, input)) {
  const options = { language, preserveNewlines };
  const both = { ...options, block: true, line: true };
  const comments = historical ? baseline.parse(input, both).nodes : [];
  if (historical)
    assert.equal(result(strip, 'parse', input, both), result(baseline, 'parse', input, both), language + ' tree');
  for (const method of ['strip', 'block', 'line'] as const) {
    const fn = method === 'strip' ? strip : strip[method];
    const flags = method === 'strip' ? both : { ...options, [method]: true };
    const output = fn(input, options);
    // A retained comment could hide or expose another marker in 2.6.0.
    const disabled = comments.some(
      ({ type }) => (method === 'line' && type === 'block') || (method === 'block' && type === 'line'),
    );
    if (historical && !disabled)
      assert.equal(JSON.stringify(output), result(baseline, method, input, options), language + ' ' + method);
    assert.equal(output, compile(strip.parse(input, flags), flags), language + ' ' + method + ' vs tree');
  }
  comparisons++;
}

for (const language of languages) {
  await fc.assert(
    fc.property(markers, fc.boolean(), (input, preserve) => compare(input, language, preserve)),
    { numRuns: 300 },
  );
}
// Fresh fragments exercise the direct and tree paths even for syntax added
// after 2.6.0. The release check independently compares a stable sample.
for (const mode of modes()) {
  if (mode.options.language === 'js-scanner') continue;
  await fc.assert(
    fc.property(fragments(mode), fc.boolean(), (input, preserve) => compare(input, mode.name, preserve, false)),
  );
}
// Exercise each opener in isolation so another marker cannot extend the scan bound.
for (const input of ["'''doc'''", '"""doc"""']) compare(input, 'python', false);

// Rotate profiles across short excerpts to bound the cost of the 2.6.0 parser.
const files = corpus();
for (const [i, file] of files.entries()) {
  const input = readFileSync(file, 'utf8').slice(0, 1024);
  compare(input, languages[i % languages.length], i % 2 === 0);
}
console.log(`${files.length} files, ${comparisons} regex inputs checked against compile(parse())`);
