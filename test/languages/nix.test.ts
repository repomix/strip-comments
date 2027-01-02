import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { it } from 'vitest';
import strip from '../../index.js';
import { read } from '../support/read.mts';

const options = { language: 'nix' };

it('strips nix comments', () => {
  assert.equal(strip(read('languages/fixtures/nix.txt'), options), read('expected/other/nix.txt'));
});

it('keeps protected comments', () => {
  const code = '  #! license\n';
  assert.equal(strip(code + '# remove', { ...options, safe: true }), code);
});

it.each([
  "foldl' f [] xs",
  "call'' x",
  "a//b''",
  'https://example.org/*foo',
  './path/to/file',
  "./foo''# text''",
  '"${ f "${ "#inner" }" } # text"',
  '"${ { x = "}"; } /* " } */.x } # text"',
  '"${(a // " # ").x} # text"',
  '"${ [ # " }\n1 ] } # text"',
  "''abc''' # text''",
  "''abc''\\' # text''",
  "''abc''\\${ # text''",
  "''abc''${ # text''",
  "''abc$${ # text''",
  '"$${ # text"',
  "''${ \"#\" } /* text */''",
])('keeps %s', (code) => {
  assert.equal(strip(code + ' # c', options), code + ' ');
});

it('keeps the rest of an unfinished indented string', () => {
  const code = "''echo ''${HOME}\n''' # data\n";
  assert.equal(strip(code, options), code);
});

it('keeps disabled comment kinds opaque', () => {
  const block = '/* # text */';
  const line = '# /*';
  assert.equal(strip.line(block + line, options), block);
  assert.equal(strip.block(line + '\n' + block, options), line + '\n');
  assert.equal(strip('a/*!keep*/b', { ...options, keepProtected: true, preserveNewlines: true }), 'a/*!keep*/b');
});

it('scans nested strings and identifiers in linear time', () => {
  const code = '"${'.repeat(30000) + "foo'".repeat(30000) + '}"'.repeat(30000);
  assert.equal(strip(code + '# c', options), code);
});

it('preserves hash signs inside indented strings', async () => {
  await fc.assert(
    fc.property(fc.stringMatching(/^[a-z#/* ]*$/), (s) => {
      const code = `''#${s}''`;
      assert.equal(strip(code + '# c', options), code);
    }),
  );
});
