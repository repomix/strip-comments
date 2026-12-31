import assert from 'node:assert';
import { describe, it } from 'vitest';
import { corpus } from '../support/corpus.mts';
import { compareFiles } from '../support/differential.mts';

describe('differential test against @babel/parser', { timeout: 120000 }, () => {
  it('should match Babel on the test fixtures and the installed node_modules', () => {
    const result = compareFiles(corpus());
    assert.ok(result.files > 1000, `expected a real corpus, got ${result.files} files`);
    assert.deepStrictEqual(result.mismatches, []);
  });
});
