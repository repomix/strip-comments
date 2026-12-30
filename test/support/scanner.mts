import assert from 'node:assert';
import { it } from 'vitest';
import strip from '../../index.js';
import candidates from './candidates.mts';
import { babelRanges } from './differential.mts';

export const scan = (input: string, options?: strip.StripOptions) =>
  strip(input, { language: 'javascript', typescript: options?.jsx === false, ...options });

export const checkSyntax = (cases: [name: string, input: string, expected: string][]) => {
  for (const [name, input, expected] of cases) {
    it(`should handle ${name}`, () => {
      assert.strictEqual(scan(input), expected);
    });
  }
};

export const checkCandidates = (cases: string[][]) => {
  for (const [name, file, input] of cases) {
    it(`should match Babel before filtering: ${name}`, () => {
      assert.deepStrictEqual(candidates(input, !/\.ts$/.test(file), /\.tsx?$/.test(file)), babelRanges(input, file));
    });
  }
};

export const checkOutput = (cases: string[][]) => {
  for (const [ext, input, output = input] of cases) {
    it(`should match Babel and preserve code in ${input.slice(0, 60)} in ${ext}`, () => {
      const options = { jsx: ext !== 'ts', typescript: ext !== 'js' };
      assert.deepStrictEqual(candidates(input, options.jsx, options.typescript), babelRanges(input, 'a.' + ext));
      assert.strictEqual(scan(input, options), output);
    });
  }
};
