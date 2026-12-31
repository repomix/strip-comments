import assert from 'node:assert/strict';
import { it } from 'vitest';
import { Kind } from '../../src/lib/regex/comments.ts';
import { profile } from '../../src/lib/regex/profile.ts';
import { tokenize } from '../../src/lib/regex/tokens.ts';

const block = Kind.Block;
const line = Kind.Line;
const protectedBlock = block | Kind.Protected;
const protectedLine = line | Kind.Protected;
const nested = 'rust swift kotlin dart scala';
const slash = `c cpp cc cxx java csharp go groovy ${nested} scss less sass`;
const hash = 'shell yaml python ruby elixir graphql';
const markedHash = 'perl toml r cmake hcl nix powershell';

// Each expected triple gives the kind (including its mark) and UTF-16 offsets.
it.each<[string, string, number[]]>([
  [slash, 'x /*!a*/ //!b', [protectedBlock, 2, 8, protectedLine, 9, 13]],
  [slash, 'x /* // */ // /*', [block, 2, 10, line, 11, 16]],
  [`${slash} zig hcl`, '// !a\n///!b', [line, 0, 5, line, 6, 11]],
  [markedHash, '# !a', [line, 0, 4]],
  [nested, '/*!/*x*/*/', [protectedBlock, 0, 10]],
  [nested, '/*/*!x*/*/', [block, 0, 10]],
  [nested, '/*!/*x*/', [protectedBlock, 0, 8]],
  ['go', '//go:x\n//!a', [protectedLine, 7, 11]],
  ['scala hcl nix', '/**!x*/', [block, 0, 7]],
  ['css c sass', '/**!x*/', [protectedBlock, 0, 7]],
  ['css', '"/*a*/"/*b*/', [block, 7, 12]],
  ['sass scss less', '--x: u://a /*b*/ /**!*/ //!c', [block, 11, 16, protectedBlock, 17, 23, protectedLine, 24, 28]],
  ['sass', '//!a\n  /*b*/\nx', [protectedLine, 0, 12]],
  ['php', '/*!a*/ //!b\n#!c', [protectedBlock, 0, 6, line, 7, 11, line, 12, 15]],
  ['php', '#!x\n<?php //x?>', [line, 10, 13]],
  [hash, '#!x\r\n#!y', [line, 5, 8]],
  [`${markedHash} makefile`, '#!x\r\n#!y', [protectedLine, 5, 8]],
  [`${hash} ${markedHash}`, '"#" #x', [line, 4, 6]],
  ['python', '"""#x"""\n#y', [block, 0, 8, line, 9, 11]],
  ['ruby', '=begin\n#!x\n=end', [block, 0, 15]],
  ['cmake', '#[=[!#x]=]', [protectedBlock, 0, 10]],
  ['hcl', '//!x\n/*!y*/', [protectedLine, 0, 4, protectedBlock, 5, 11]],
  ['powershell', '<#!x#> #y', [protectedBlock, 0, 6, line, 7, 9]],
  ['perl', '=pod\n#!x\n=cut\n#!y', [block, 0, 13, protectedLine, 14, 17]],
  ['perl', 's{x} #!a\n{y}', [protectedLine, 5, 8]],
  ['makefile', 'x #!a\\\nb\n#c', [protectedLine, 2, 8, line, 9, 11]],
  ['dockerfile', '# syntax=x\n#!a\n#b', [protectedLine, 11, 14, line, 15, 17]],
  ['dockerfile', 'RUN echo #a\n #b', [line, 13, 15]],
  ['batch', 'REM x\n@::!a', [line, 0, 5, protectedLine, 6, 11]],
  ['batch', 'echo REM x\n::b', [line, 11, 14]],
  ['matlab', 'x %!y\nx...!z', [protectedLine, 2, 5, protectedLine, 10, 12]],
  ['matlab', '%!test\n%{\n%!x\n%}\n%y', [block, 7, 16, line, 17, 19]],
  ['matlab', 'x...%!y', [protectedLine, 4, 7]],
  ['haskell', '--!x', []],
  ['ada sql lua', '--!x', [line, 0, 4]],
  ['ada sql haskell lua', '"--" --y', [line, 5, 8]],
  ['haskell', '{-! -- -}', [block, 0, 9]],
  ['lua', '--[[! -- ]]', [block, 0, 11]],
  ['apl', '⍝!x', [line, 0, 3]],
  ['apl', '😀⍝y', [line, 2, 4]],
  ['applescript pascal ocaml', '(*!x*)', [block, 0, 6]],
  ['applescript pascal ocaml', '(*(*x*)*)', [block, 0, 9]],
  ['html xml', '<!--!x-->', [block, 0, 9]],
  ['html', '<script><!--x--></script>', []],
  ['xml', '<![CDATA[<!--x-->]]>', []],
  ['zig', '#!x //y\n//!z', [protectedLine, 8, 12]],
  ['zig', '"//" //y', [line, 5, 8]],
  ['shebang hashbang', '#!x', [line, 0, 3]],
  ['shebang hashbang', '#x\n#!y', [line, 3, 6]],
])('reads %s comments in %j', (names, input, expected) => {
  for (const language of names.split(' ')) {
    const rules = profile({ language });
    assert.ok(rules);
    assert.deepEqual(tokenize(input, rules), expected, language);
  }
});
