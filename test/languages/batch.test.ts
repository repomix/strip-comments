import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { it } from 'vitest';
import strip from '../../index.js';
import { read } from '../support/read.mts';

const options = { language: 'batch' };

it('strips batch comments', () => {
  assert.equal(strip(read('languages/fixtures/batch.txt'), options), read('expected/other/batch.txt'));
});

it.each([
  ':name',
  'echo :: text',
  'remember me',
  'echo hi & rem text',
  'echo a^\r\nrem text',
  '(\n:: label\n)',
  'REM note & echo x',
  '@rem >file',
])('keeps %s', (code) => {
  assert.equal(strip(code, options), code);
});
it('recognizes command starts and skips the interpreter', () => {
  const code = '#!cmd\n  @rEm a\r\n@:: b';
  assert.equal(strip.first(code, options), '#!cmd\n  \r\n@:: b');
  assert.equal(strip.block(code, options), code);
  assert.equal(strip.line('::!keep\nREM drop', { ...options, safe: true }), '::!keep\n');
});
it('scans long continued commands in linear time', () => {
  const code = 'echo x^\nREM ^\n'.repeat(50000);
  assert.equal(strip(code, options), code);
});
it('leaves echo arguments alone', () => {
  fc.assert(fc.property(fc.string(), (s) => strip('echo REM :: ' + s, options) === 'echo REM :: ' + s));
});
