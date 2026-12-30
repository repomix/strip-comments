import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { it } from 'vitest';
import strip from '../../index.js';
import { read } from '../support/read.mts';

const options = { language: 'toml' };

it('strips toml comments', () => {
  assert.equal(strip(read('languages/fixtures/toml.txt'), options), read('expected/other/toml.txt'));
});

it('keeps protected comments', () => {
  const code = '  #! license\n';
  assert.equal(strip(code + '# remove', { ...options, safe: true }), code);
});

it.each([String.raw`"x \" # y"`, "'\\'", "'''a\n#b''''", '"""a"""""'])('keeps %s', (value) => {
  assert.equal(strip(value + ' # c', options), value + ' ');
});

it('keeps hashes in literal strings', async () => {
  await fc.assert(
    fc.property(fc.stringMatching(/^[a-z#\\]*$/), (s) => {
      const code = `x = '#${s}' `;
      assert.equal(strip(code + '# c', options), code);
    }),
  );
});

it('scans long quote runs in linear time', () => {
  const code = 'x = """' + '"'.repeat(100000) + ' ';
  assert.equal(strip(code + '# c', options), code);
});
