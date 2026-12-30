import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { it } from 'vitest';
import strip from '../../index.js';
import { read } from '../support/read.mts';

const options = { language: 'r' };

it('strips r comments', () => {
  assert.equal(strip(read('languages/fixtures/r.txt'), options), read('expected/other/r.txt'));
});

it.each(['"a\\"#b"', "'a\n#b'", '`#name`', 'r"(a" # b)"', "R'---[a' # b]---'", 'x %#% y'])('keeps %s', (code) => {
  assert.equal(strip(code + ' # drop', options), code + ' ');
});

it('preserves the interpreter and protected comments', () => {
  const code = '#!/usr/bin/env Rscript\n#! license\n';
  assert.equal(strip(code + '# a', { ...options, safe: true }), code);
});

it('scans long raw delimiters in linear time', () => {
  const input = 'r"' + '-'.repeat(50000) + '(' + '#)'.repeat(50000);
  assert.equal(strip(input, options), input);
});

it('keeps hashes in quoted text', async () => {
  await fc.assert(
    fc.property(fc.string(), (s) => {
      const code = JSON.stringify(s + '#');
      return strip(code + '# drop', options) === code;
    }),
  );
});
