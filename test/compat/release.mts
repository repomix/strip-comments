// node test/compat/release.mts ./index.js (or another built package)
import { createHash } from 'node:crypto';
import { closeSync, openSync, readFileSync, writeSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import * as fc from 'fast-check';
import release from 'strip-comments-release';
import { checkGrowth } from '../support/growth.mts';
import { fragments, inputs, modes } from '../support/release-inputs.mts';
import { entryPoint, releaseNames } from './results.mts';

const { default: strip }: { default: typeof release } = await import(entryPoint().href);
const changes = new URL('./release-changes.json', import.meta.url);
type Example = { input: string; release: string; head: string };
type Change = { reason: string; count: number; sha256: string; examples: Example[] };
const sections: Record<string, Record<string, Change>> = JSON.parse(readFileSync(changes, 'utf8'));
const pending = new Map<string, Change>();
for (const [section, rows] of Object.entries(sections)) {
  if (!['intended improvements', 'known tradeoffs'].includes(section)) throw new Error('Unknown section: ' + section);
  for (const [key, row] of Object.entries(rows)) {
    if (pending.has(key) || !row.reason.trim()) throw new Error('Duplicate or unexplained change: ' + key);
    pending.set(key, row);
  }
}

const log = process.env.RELEASE_DIFF ? openSync(process.env.RELEASE_DIFF, 'wx') : undefined;
const groups = new Map<
  string,
  { count: number; hash: ReturnType<typeof createHash>; examples: Map<number, Example> }
>();
let comparisons = 0;
let differences = 0;
for (const mode of modes()) {
  const options = { ...mode.options, preserveNewlines: true };
  // Keep the order and the group hash reproducible for reviewed changes.
  const samples = await fc.sample(fragments(mode), { seed: 83, numRuns: 100 });
  for (const { group, input, flags, method } of inputs(mode, samples)) {
    const opts = flags ? { ...options, ...flags } : options;
    // The modes with explicit flags compare the scanners. 2.x had it only as js-scanner.
    const name = 'jsx' in options ? 'js-scanner' : releaseNames[mode.name];
    const old = { ...opts, language: name ?? opts.language };
    const before = method ? release[method](input, old) : release(input, old);
    const head = method ? strip[method](input, opts) : strip(input, opts);
    comparisons++;
    if (before === head) continue;
    differences++;
    const key = mode.name + ' / ' + group;
    let row = groups.get(key);
    if (!row) {
      row = { count: 0, hash: createHash('sha256'), examples: new Map() };
      groups.set(key, row);
    }
    const example = { input, release: before, head };
    // Show the shortest example of each direction, including equal-length
    // changes. Hash the complete stream, even when examples stay the same.
    const direction = Math.sign(head.length - before.length);
    if (input.length < (row.examples.get(direction)?.input.length ?? Infinity)) row.examples.set(direction, example);
    row.count++;
    row.hash.update(JSON.stringify(example) + '\n');
    if (log !== undefined) writeSync(log, JSON.stringify({ group: key, ...example }) + '\n');
  }
}
if (log !== undefined) closeSync(log);

console.log(comparisons + ' inputs, ' + differences + ' differences in ' + groups.size + ' groups');
for (const [key, { count, hash, examples }] of groups) {
  const expected = pending.get(key);
  const actual = {
    reason: expected?.reason ?? '',
    count,
    sha256: hash.digest('hex'),
    examples: [...examples.values()],
  };
  if (!isDeepStrictEqual(expected, actual)) {
    console.error(JSON.stringify({ [key]: actual }, null, 2));
    process.exitCode = 1;
  }
  pending.delete(key);
}
for (const key of pending.keys()) {
  console.error('No longer differs: ' + key);
  process.exitCode = 1;
}
if (process.exitCode)
  console.error('Review with RELEASE_DIFF=<new .jsonl file> and explain changes in test/compat/release-changes.json.');

checkGrowth(strip);
