import assert from 'node:assert';
import path from 'node:path';
import { describe, it } from 'vitest';
import { compare } from '../support/differential.mts';

describe('differential test against @babel/parser', { timeout: 120000 }, () => {
  it('should match Babel on the test fixtures and the installed node_modules', () => {
    const result = compare([
      path.join(import.meta.dirname, '../fixtures'),
      path.join(import.meta.dirname, '../../node_modules'),
    ]);
    assert.ok(result.files > 1000, `expected a real corpus, got ${result.files} files`);
    assert.deepStrictEqual(result.mismatches, []);
  });
});
