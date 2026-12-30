import assert from 'node:assert';
import { describe, it } from 'vitest';
import strip from '../../index.js';

describe('ambiguous tokens that currently cause code loss', () => {
  for (const [mode, input, reason] of [
    ['js', 'await <x> y; "</x>//";run()', 'the scanner reads the comparisons as JSX and cuts the quoted string'],
    ['js', 'await / /g[//]/;run()', 'the scanner misses the regex character class after division'],
    [
      'tsx',
      'x as () => {} < typeof /[//]/; run()',
      'the scanner misses the regex after a function type and comparison',
    ],
    ['tsx', 'a<b>/\\//`\n//`', 'the scanner reads the comparisons as type arguments and cuts the template'],
  ]) {
    it.skip(`should keep ${mode} code: ${input} (${reason})`, () => {
      const options = { language: 'js-scanner', jsx: mode !== 'ts', typescript: mode !== 'js' };
      assert.strictEqual(strip(input, options), input);
    });
  }
});
