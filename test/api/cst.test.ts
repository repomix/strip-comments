import assert from 'node:assert';
import { describe, it } from 'vitest';
import strip from '../../index.js';
import compile from '../../lib/compile.js';
import type { ScannerTree } from '../../lib/scanner.js';
import { scan } from '../support/scanner.mts';

describe('js-scanner CST', () => {
  it('should return a CST from .parse', () => {
    const cst = strip.parse('a(); // c', { language: 'js-scanner', line: true });
    assert.deepStrictEqual(
      cst.nodes.map((node) => node.type),
      ['text', 'line'],
    );
  });
  it('should produce the same output from ranges and the public CST', () => {
    const input = 'typeof/**/x; a +/**/+b; /*end*/';
    const options = { language: 'js-scanner', line: true, block: true };
    const tree = strip.parse(input, options) as ScannerTree;
    assert.strictEqual(compile(tree, options), scan(input));
  });
});
