import { readFileSync } from 'node:fs';
import * as fc from 'fast-check';
import { corpus } from '../support/corpus.mts';
import { markers } from '../support/generators.mts';
import { fragments, modes } from '../support/release-inputs.mts';
import { compareOutput } from './compare.mts';
import { entryPoint, languages, methods, unchanged } from './results.mts';

const { default: strip }: { default: typeof import('../../index.js').default } = await import(entryPoint().href);
let comparisons = 0;

function compare(input: string, language: string, preserveNewlines: boolean, historical = unchanged(language, input)) {
  const options = { language, preserveNewlines };
  for (const method of methods) compareOutput(strip, method, input, options, historical);
  comparisons++;
}

for (const language of languages) {
  await fc.assert(
    fc.property(markers, fc.boolean(), (input, preserve) => compare(input, language, preserve)),
    { numRuns: 300 },
  );
}
// Compare fresh fragments with the last release, including syntax added after 2.6.0.
for (const mode of modes()) {
  if (!languages.includes(mode.name)) continue;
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
console.log(`${files.length} files, ${comparisons} regex inputs checked against published outputs`);
