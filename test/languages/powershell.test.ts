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
  assert.equal(strip(block, { ...options, preserveNewlines: true }), '\r\n\r\n');
  assert.equal(strip('<#!keep#> #!keep', { ...options, keepProtected: true }), '<#!keep#> #!keep');
});
it('scans nested expressions without recursion', () => {
  const code = '"$('.repeat(30000) + '"#"' + ')"'.repeat(30000);
  assert.equal(strip(code + ' # drop', options), code + ' ');
});
it('keeps quoted hashes', async () => {
  await fc.assert(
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

it.each(["'one',# it's first", "[string]$User,#the user's name", "&# it's"])(
  'ends the token before a comment in %s',
  (code) => {
    const suffix = "\n'a # b'";
    assert.equal(strip(code + suffix, options), code.split('#')[0] + suffix);
  },
);

it.each([
  "'foo'# don't",
  "5# don't",
  "$true# don't",
  "[string]#it's",
  "$a =# don't",
  "[int]<# it's #>2",
  "Get-Foo `\n# it's",
  "Get-Foo `\r\n# it's",
])('ignores apostrophes in ambiguous comments after %s', (prefix) => {
  const code = prefix + "\n$y = 'a # b'";
  assert.equal(strip(code + ' # drop', options), code + ' ');
});

it('stops at an ambiguous nested here-string terminator', () => {
  const code = '$md = @"\n# Title\n$(if ($x) { @"\n## Sub\n"@ })\n# Second\ntext\n"@\n';
  assert.equal(strip(code, options), code);
});
