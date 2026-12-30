import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { it } from 'vitest';
import strip from '../../index.js';
import { read } from '../support/read.mts';

const options = { language: 'makefile' };

it('strips makefile comments', () => {
  assert.equal(strip(read('languages/fixtures/makefile.txt'), options), read('expected/other/makefile.txt'));
});

it('keeps protected comments', () => {
  const code = '  #! license\n';
  assert.equal(strip(code + '# remove', { ...options, safe: true }), code);
});

it('continues comments over escaped newlines', () => {
  const input = 'a = x # c\\\n continued\n# next';
  assert.equal(strip.first(input, options), 'a = x \n# next');
  assert.equal(strip(input, { ...options, preserveNewlines: true }), 'a = x \n\n');
});

it('retains the coercion rules for continued lines with non-boolean options', () => {
  const input = 'x # c\\\ny\nz # a';
  const flags = { ...options, preserveNewlines: 1 as unknown as boolean };
  assert.equal(strip(input, flags), 'x \nz ');
  assert.equal(strip.first(input, flags), 'x \n\nz # a');
  assert.equal(strip.line(input, { ...flags, safe: true }), 'x \n\nz ');
});

it.each([
  "s = $(shell echo '#')",
  'define X\n# body\nendef',
  '.RECIPEPREFIX := >\nall:\n># shell',
  'all: ; echo "# text"',
  'x = ${a#b}',
])('keeps %s', (code) => {
  assert.equal(strip(code + '\n# remove', options), code + '\n');
});

it('keeps escaped hashes', async () => {
  await fc.assert(
    fc.property(fc.nat(100), (n) => {
      const code = 'x = ' + '\\'.repeat(2 * n + 1) + '# text ';
      assert.equal(strip(code + '# c', options), code);
    }),
  );
});

it('handles deeply nested references in linear time', () => {
  const code = '$('.repeat(30000) + '#' + ')'.repeat(30000);
  assert.equal(strip(code + '# c', options), code);
});

it.each(['+=', '+= >', ':=', '='])('keeps space-prefixed recipes after .RECIPEPREFIX %s', (assignment) => {
  const code = `.RECIPEPREFIX ${assignment}\n\nfoo:\n  echo "# keep"\n`;
  assert.equal(strip(code + '# remove', options), code);
});
