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

it.each([
  'findstr /b ::: "%~f0"',
  'findstr "^::" "%~f0"',
  'more +8 "%~f0"',
  'FIND "x" "%~0"',
  'findstr x %~dpnx0',
  'more %0',
  'for /f "usebackq tokens=*" %%a in ("%~f0") do echo %%a',
  'FOR /F "USEBACKQ" %%a IN ("%~dpnx0") DO echo %%a',
])('keeps data read by %s', (command) => {
  const code = '::: Usage\r\n@echo off\r\n' + command + '\r\nrem data';
  assert.equal(strip(code, options), code);
});

it.each([':<<"::CMDLITERAL"', ': <<END', '@rem = """', '::[Bat To Exe Converter]'])(
  'leaves hybrid scripts starting with %s intact',
  (header) => {
    const code = header + '\n::CMDLITERAL\nREM data';
    assert.equal(strip(code, options), code);
  },
);

it('checks each physical line once even with Unicode separators', () => {
  const code = 'echo ' + '\u2028'.repeat(40000);
  assert.equal(strip(code + '\nREM drop', options), code + '\n');
});

it('strips comments when for /f only mentions the script in its body', () => {
  const loop = 'for /f %%a in (data) do echo %~f0';
  assert.equal(strip('rem drop\n' + loop, options), '\n' + loop);
});

it('reads quoted text literally without usebackq', () => {
  const loop = 'for /f %%a in ("%~f0") do echo %%a';
  assert.equal(strip('rem note\n' + loop, options), '\n' + loop);
});
