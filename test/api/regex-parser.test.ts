import assert from 'node:assert';
import { describe, it } from 'vitest';
import strip from '../../index.js';

describe('regex parser', () => {
  for (const language of ['css', 'html', 'python', 'c']) {
    it(`should stay linear on a long line of hyphenated text in ${language}`, { timeout: 10000 }, () => {
      const input = ('a'.repeat(31) + '-').repeat(50000);
      const start = Date.now();
      const output = strip(input, { language });
      const elapsed = Date.now() - start;
      assert.ok(elapsed < 1000, `took ${elapsed} ms`);
      assert.strictEqual(output, input);
    });
  }

  it('should ignore a quote after a word character', () => {
    assert.strictEqual(strip("don't /*remove*/'", { language: 'c' }), "don't '");
  });

  it('should recognize a string at the start of input, after a newline or after a block comment', () => {
    const quoted = "'/*keep*/'";
    assert.strictEqual(strip(quoted, { language: 'c' }), quoted);
    assert.strictEqual(strip(`x\n${quoted}`, { language: 'c' }), `x\n${quoted}`);
    assert.strictEqual(strip(`/*remove*/${quoted}`, { language: 'c' }), quoted);
  });
});
