import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { it } from 'vitest';
import strip from '../../index.js';
import { read } from '../support/read.mts';

const options = { language: 'cmake' };

it('strips cmake comments', () => {
  assert.equal(strip(read('languages/fixtures/cmake.txt'), options), read('expected/other/cmake.txt'));
});

it('keeps protected comments', () => {
  const code = '  #! license\n';
  assert.equal(strip(code + '# remove', { ...options, safe: true }), code);
});

it('keeps quoted arguments across lines and escaped hashes', () => {
  const code = 'message("a\\"\n# b" \\#)';
  assert.equal(strip(code + '# c', options), code);
});

it('keeps disabled comment kinds opaque', () => {
  const block = '#[==[\n# text ]] ]==]';
  const line = '# #[[ data';
  assert.equal(strip.line(block + line, options), block);
  assert.equal(strip.block(line + '\n' + block, options), line + '\n');
  assert.equal(strip.first(block + line, { ...options, preserveNewlines: true }), '\n' + line);
  assert.equal(strip('#[[!keep]]' + line, { ...options, safe: true, preserveNewlines: true }), '#[[!keep]]');
});

it('matches bracket levels', async () => {
  await fc.assert(
    fc.property(fc.nat(50), (n) => {
      const eq = '='.repeat(n);
      const code = `message([${eq}[# value]${eq}])`;
      assert.equal(strip(code + `#[${eq}[ c ]${eq}]`, options), code);
    }),
  );
});

it('scans almost matching closers in linear time', () => {
  const code = '[==[' + ']=]#'.repeat(30000) + ']==]';
  assert.equal(strip(code + '# c', options), code);
});

it('keeps POSIX character classes in unquoted arguments separate from bracket arguments', () => {
  const code = 'string(REGEX MATCH ^[[:alpha:]_]+ a "${x}")\nset(B "[[:digit:]] # foo")';
  assert.equal(strip(code + '# remove', options), code);
});

it.each(['', 'message(', 'message( ', 'message("x"'])('opens a bracket argument after %s', (prefix) => {
  const code = prefix + '[[# keep]]';
  assert.equal(strip(code + '# remove', options), code);
});
