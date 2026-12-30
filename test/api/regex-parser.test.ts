import assert from 'node:assert';
import { describe, it } from 'vitest';
import strip from '../../index.js';

describe('regex parser', () => {
  it('should scan a run of carriage returns without a line feed once', { timeout: 10000 }, () => {
    const input = '\r'.repeat(100000) + '/* comment */';
    const start = Date.now();
    const tree = strip.parse(input, { language: 'css', block: true });
    assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
    assert.strictEqual(tree.nodes[0].value, input.slice(0, 100000));
    assert.strictEqual(tree.nodes[1].type, 'block');
  });

  it('should validate the input before resolving the language', () => {
    for (const fn of [strip, strip.block, strip.line, strip.parse]) {
      assert.throws(() => fn(null as unknown as string, { language: 'UNKNOWN' }), /Expected input to be a string/);
      assert.throws(() => fn('', { language: 'UNKNOWN' }), /Language "unknown" is not supported/);
    }
    assert.strictEqual(strip('a/*b*/c', { language: 'CSS' }), 'a c');
    assert.strictEqual(strip('a/*b*/c', { language: 'JS-SCANNER' }), 'a c');
  });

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

  it('should ignore a quote after a word character in the legacy quote pattern', () => {
    assert.strictEqual(strip("don't (*remove*)'", { language: 'ocaml' }), "don't '");
  });

  it('should recognize a string at the start of input, after a newline or after a block comment', () => {
    const quoted = "'/*keep*/'";
    assert.strictEqual(strip(quoted, { language: 'c' }), quoted);
    assert.strictEqual(strip(`x\n${quoted}`, { language: 'c' }), `x\n${quoted}`);
    assert.strictEqual(strip(`/*remove*/${quoted}`, { language: 'c' }), quoted);
  });
});
