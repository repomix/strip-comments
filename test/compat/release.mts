// node test/compat/release.mts ./index.js (or another built package)
import { createHash } from 'node:crypto';
import { closeSync, openSync, writeSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import * as fc from 'fast-check';
import release from 'strip-comments-release';
import { splitCorpus } from '../support/corpus.mts';
import { checkGrowth } from '../support/growth.mts';
import { compareCorpus } from '../support/public-inputs.mts';
import { fragments, inputs, modes } from '../support/release-inputs.mts';
import { type Example, profile, readChanges } from './changes.mts';
import { entryPoint, type Method, result } from './results.mts';

const { default: strip }: { default: typeof release } = await import(entryPoint().href);
const corpusOnly = process.env.RELEASE_SUITE === 'corpus';
const { pending, recorded } = readChanges();
const log = process.env.RELEASE_DIFF ? openSync(process.env.RELEASE_DIFF, 'wx') : undefined;
const groups = new Map<
  string,
  { count: number; hash: ReturnType<typeof createHash>; examples: Map<number, Example> }
>();
const changingDiffs = new Map<string, { count: number; shortest: Example }>();
let comparisons = 0;
let differences = 0;
function compare(input: string, options: release.StripOptions, method: Method, group?: string) {
  const before = result(release, method, input, options);
  const head = result(strip, method, input, options);
  comparisons++;
  if (before === head) return;
  differences++;
  const example = { method, options, input, release: before, head };
  if (!group) {
    const name = profile(options.language);
    const row = changingDiffs.get(name) ?? { count: 0, shortest: example };
    row.count++;
    if (input.length < row.shortest.input.length) row.shortest = example;
    changingDiffs.set(name, row);
    if (log !== undefined) writeSync(log, JSON.stringify({ changing: name, ...example }) + '\n');
    return;
  }
  let row = groups.get(group);
  if (!row) {
    row = { count: 0, hash: createHash('sha256'), examples: new Map() };
    groups.set(group, row);
  }
  // Show the shortest example of each direction, including equal-length
  // changes. Hash the complete stream, even when examples stay the same.
  const direction = Math.sign(head.length - before.length);
  if (input.length < (row.examples.get(direction)?.input.length ?? Infinity)) row.examples.set(direction, example);
  row.count++;
  row.hash.update(JSON.stringify(example) + '\n');
  if (log !== undefined) writeSync(log, JSON.stringify({ group, ...example }) + '\n');
}

// Key by explicit options so an omitted flag stays distinct from false.
// Defer changing calls until we know which ones also occur in the pinned
// syntax suite. They must never displace a call from a recorded group.
type Calls = { options: release.StripOptions; method: Method; pinned: Set<string>; changing: Set<string> };
const seen = new Map<string, Calls>();
function calls(options: release.StripOptions, method: Method = 'strip') {
  const key = method + JSON.stringify(options, Object.keys(options).sort());
  let texts = seen.get(key);
  if (!texts) {
    texts = { options, method, pinned: new Set(), changing: new Set() };
    seen.set(key, texts);
  }
  return texts;
}

const files = splitCorpus();
await compareCorpus(files, 'pinned', (group, input, options, method) => {
  const { pinned } = calls(options, method);
  if (pinned.has(input)) return;
  pinned.add(input);
  compare(input, options, method, (options.language ?? 'default') + ' / corpus / ' + group);
});
console.log(comparisons + ' pinned corpus calls');
await compareCorpus(files, 'changing', (_, input, options, method) => {
  const texts = calls(options, method);
  if (!texts.pinned.has(input)) texts.changing.add(input);
});
if (!corpusOnly) {
  console.log('Fragment seed: 83');
  for (const mode of modes()) {
    const options = { ...mode.options, preserveNewlines: true };
    const samples = await fc.sample(fragments(mode), { seed: 83, numRuns: 100 });
    const defaults = calls(options);
    for (const { group, input, flags, method } of inputs(mode, samples)) {
      const opts = flags ? { ...options, ...flags } : options;
      const texts = flags || method ? calls(opts, method) : defaults;
      if (texts.pinned.has(input)) continue;
      texts.pinned.add(input);
      texts.changing.delete(input);
      compare(input, opts, method ?? 'strip', mode.name + ' / ' + group);
    }
    defaults.pinned.clear();
  }
}
console.log(comparisons + ' pinned calls, ' + differences + ' differences in ' + groups.size + ' groups');
const pinnedCalls = comparisons;
for (const { options, method, changing } of seen.values()) {
  for (const input of changing) compare(input, options, method);
}
if (log !== undefined) closeSync(log);

console.log(comparisons - pinnedCalls + ' changing calls, ' + comparisons + ' total, ' + differences + ' differences');
for (const [name, { count, shortest }] of changingDiffs) {
  const allowed = recorded.has(name);
  console.error(
    name + ': ' + count + ' differences on changing inputs' + (allowed ? '' : ' without a recorded change'),
    JSON.stringify(shortest),
  );
  if (!allowed) process.exitCode = 1;
}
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
  if (corpusOnly && !key.includes(' / corpus / ')) continue;
  console.error('No longer differs: ' + key);
  process.exitCode = 1;
}
if (process.exitCode)
  console.error('Review with RELEASE_DIFF=<new .jsonl file> and explain changes in test/compat/release-changes.json.');

if (!corpusOnly) checkGrowth(strip);
