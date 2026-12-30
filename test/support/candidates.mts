import assert from 'node:assert';
import { scanComments } from '../../build/lib/scanner.js';

// The original scanner should still find exactly the same candidates. The
// final check may only drop whole pairs, preserving their order and offsets.
export default (input: string, jsx?: boolean, typescript?: boolean) => {
  const metadata: NonNullable<Parameters<typeof scanComments>[3]> = { captureCandidates: true };
  const actual = scanComments(input, jsx, typescript, metadata);
  const { candidates = [] } = metadata;
  let next = 0;
  for (let i = 0; i < candidates.length; i += 2) {
    if (candidates[i] === actual[next] && candidates[i + 1] === actual[next + 1]) next += 2;
  }
  assert.strictEqual(next, actual.length, input);
  return candidates;
};
