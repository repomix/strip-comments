import assert from 'node:assert';
import { Kind } from '../../build/lib/comments.js';
import { scanComments } from '../../build/lib/scanner.js';

// Babel and the historical scanner compare pairs of offsets.
export function certainComments(input: string, jsx?: boolean, typescript?: boolean) {
  return certainPairs(scanComments(input, jsx, typescript));
}

function certainPairs(found: number[]) {
  const pairs: number[] = [];
  for (let i = 0; i < found.length; i += 3) {
    if (!(found[i] & Kind.Uncertain)) pairs.push(found[i + 1], found[i + 2]);
  }
  return pairs;
}

// Uncertainty may only exclude whole pairs, in their original order.
export default (input: string, jsx?: boolean, typescript?: boolean) => {
  const found = scanComments(input, jsx, typescript);
  const candidates: number[] = [];
  const actual = certainPairs(found);
  assert.strictEqual(found.length % 3, 0, input);
  let next = 0;
  for (let i = 0; i < found.length; i += 3) {
    const start = found[i + 1];
    const end = found[i + 2];
    assert.ok(start >= (candidates.at(-1) ?? 0) && start < end && end <= input.length, input);
    candidates.push(start, end);
    if (start === actual[next] && end === actual[next + 1]) next += 2;
  }
  assert.strictEqual(next, actual.length, input);
  return candidates;
};
