import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { it } from 'vitest';
import strip from '../../index.js';
import { read } from '../support/read.mts';

const options = { language: 'powershell' };

it('strips powershell comments', () => {
  assert.equal(strip(read('languages/fixtures/powershell.txt'), options), read('expected/other/powershell.txt'));
});

it.each([
  'echo a#b',
  'echo `#',
  "echo 'it''s #'",
  'echo "a`" #"',
  'echo "a"" #"',
  '"$("$(" # ")") #"',
  '@"\n #\n "@\n"@',
  "@'\n#\n'@",
  'echo “ # ”',
  '${a # b}',
])('keeps %s', (code) => {
  assert.equal(strip(code + ' # drop', options), code + ' ');
});
it('keeps directives, signature data and native arguments', () => {
  const code =
    '#!pwsh\n#Requires -Version 7\ncmd --% # arg\n# SIG # Begin signature block\n# data\n# SIG # End signature block';
  assert.equal(strip(code, options), code);
});
it('removes regions and treats block bodies as opaque', () => {
  const block = '<#\r\n# body\r\n#>';
  assert.equal(strip.line(block + ' #region', options), block + ' ');
  assert.equal(strip.block(block + ' #endregion', options), ' #endregion');
  assert.equal(strip(block, { ...options, preserveNewlines: true }), '\n\n');
  assert.equal(strip('<#!keep#> #!keep', { ...options, keepProtected: true }), '<#!keep#> #!keep');
});
it('scans nested expressions without recursion', () => {
  const code = '"$('.repeat(30000) + '"#"' + ')"'.repeat(30000);
  assert.equal(strip(code + ' # drop', options), code + ' ');
});
it('keeps quoted hashes', () => {
  fc.assert(
    fc.property(fc.string(), (s) => {
      const code = "'" + s.replace(/'/g, "''") + " #'";
      return strip(code + ' # drop', options) === code + ' ';
    }),
  );
});

it('honors first and protected blocks while preserving newlines', () => {
  const preserve = { ...options, preserveNewlines: true };
  const code = '<#!keep\nme#> <#remove#> # last';
  assert.equal(strip.first(code, preserve), '\n <#remove#> # last');
  assert.equal(strip(code, { ...preserve, safe: true }), '<#!keep\nme#>  ');
});
