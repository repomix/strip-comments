import assert from 'node:assert/strict';
import { randomInt } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as fc from 'fast-check';
import type { StripOptions } from '../../index.js';
import { languages, type Method, methods, scannerLanguages } from '../compat/results.mts';
import { corpus } from './corpus.mts';
import { markers, namedKeywordProgram, pieces, program, TRICKY } from './generators.mts';
import { fragments, modes } from './release-inputs.mts';
import { scannerInputs } from './scanner-inputs.mts';

const fixtureFlags = [
  {},
  { preserveNewlines: true },
  { keepProtected: true },
  { safe: true },
  { first: true },
  { preserveNewlines: true, keepProtected: true },
  { first: true, keepProtected: true },
];

function fixtures() {
  const texts = new Set<string>();
  for (const entry of readdirSync(new URL('../fixtures/', import.meta.url), { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || entry.name.startsWith('.')) continue;
    const lf = readFileSync(join(entry.parentPath, entry.name), 'utf8').replaceAll('\r\n', '\n');
    texts.add(lf);
    texts.add(lf.replaceAll('\n', '\r\n'));
  }
  assert.ok(texts.size >= 54, 'Missing fixture variants');
  return [...texts].sort();
}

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

type Compare = (group: string, input: string, options: StripOptions, method: Method) => void;

export async function compareCorpus(compare: Compare) {
  function check(group: string, input: string, options: StripOptions) {
    for (const method of methods) compare(group, input, options, method);
  }

  // Exercise both stylesheet syntaxes on the same texts, including the
  // excerpts rotated across the corpus. Always compare like-for-like calls.
  function generated(group: string, input: string, options: StripOptions) {
    check(group, input, options);
    const names = options.language === 'sass' || options.language === 'scss' ? ['sass', 'scss'] : [options.language];
    for (const language of names) check(group, input, { ...options, language, preserveNewlines: true });
  }

  // Try the default and the unsupported spelling as well as every named mode.
  const texts = fixtures();
  for (const options of [{}, { language: 'typscript' }, ...Array.from(modes(), (mode) => mode.options)]) {
    for (const flags of fixtureFlags) {
      for (const input of texts) check('fixture', input, { ...options, ...flags });
    }
  }

  let seed = Number(process.env.FC_SEED ?? randomInt(2 ** 32));
  const numRuns = Number(process.env.FC_NUM_RUNS ?? 300);
  assert.ok(seed === seed >>> 0, 'FC_SEED must be a uint32');
  assert.ok(Number.isSafeInteger(numRuns) && numRuns > 0, 'FC_NUM_RUNS must be a positive integer');
  console.log('Generator seed:', seed);
  const sources: fc.Arbitrary<StripOptions & { language: string; input: string }>[] = [
    scanner,
    ...languages.map((language) => fc.record({ language: fc.constant(language), input: markers })),
    ...scannerLanguages.map((language) => fc.record({ language: fc.constant(language), input: programs })),
  ];
  for (const source of sources) {
    for (const [{ input, ...mode }, options] of await fc.sample(fc.tuple(source, flags), { seed: seed++, numRuns })) {
      const opts = { ...mode, ...options };
      generated('generated', input, opts);
      const name = mode.language;
      if (scannerLanguages.includes(name)) {
        check('explicit syntax', input, {
          ...opts,
          language: 'javascript',
          jsx: mode.jsx ?? (name !== 'ts' && name !== 'typescript'),
          typescript: mode.typescript ?? true,
        });
      }
    }
  }

  function excerpt(input: string, language: string, preserveNewlines: boolean) {
    generated('excerpt', input, { language, preserveNewlines });
  }
  for (const mode of modes()) {
    if (!languages.includes(mode.name)) continue;
    for (const [source, count] of [
      [markers, 300],
      [fragments(mode), 100],
    ] as const) {
      for (const [input, preserve] of await fc.sample(fc.tuple(source, fc.boolean()), {
        seed: seed++,
        numRuns: count,
      })) {
        excerpt(input, mode.name, preserve);
      }
    }
  }
  for (const quote of ["'''doc'''", '"""doc"""']) excerpt(quote, 'python', false);
  const files = corpus();
  for (const [i, file] of files.entries()) {
    excerpt(readFileSync(file, 'utf8').slice(0, 1024), languages[i % languages.length], i % 2 === 0);
  }

  for (const { input, jsx, typescript, group, extra } of scannerInputs(files)) {
    const options = { language: 'javascript', jsx, typescript, preserveNewlines: true };
    compare(group, input, options, 'strip');
    if (extra) {
      for (const flags of [{ safe: true }, { keepProtected: true }, { first: true }]) {
        compare(group, input, { ...options, ...flags }, 'strip');
      }
    }
  }
}
