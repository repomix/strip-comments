import { expect, it } from 'vitest';
import strip from '../../index.js';

it.each([
  ['ada', 'S := "C:\\" & "say ""--""";', '-- drop'],
  ['ada', `C := Character'('"'); N := X'Length;`, '-- drop'],
  ['apl', "s←'C:\\' 'I''m ⍝' ''", '⍝ drop'],
  ['apl', 'a←"it⍝s" "\\"⍝"', '⍝ drop'],
  ['applescript', 'set |a\\|(* b *)| to "a \\" (* text *)\nb"', '(* drop *)'],
  ['applescript', '-- keep\n# keep\nset x to ""', '(* drop *)'],
  ['pascal', "s := 'C:\\'; t := '(* keep *)';", '(* drop *)'],
  ['pascal', "s := 'it''s (* text *)'; // (*.png)\n{ (*.txt) }", '(* drop *)'],
  ['pascal', "s := '''\n  it's (* keep *)\n  ''';", '(* drop *)'],
  ['pascal', "s := '''''\n  '''\n  (* keep *)\n  ''''';", '(* drop *)'],
  ['pascal', 'begin', '(*) disabled (*)'],
  ['ocaml', `let c = '"', '\\'', '\\x22', '\\123' in "(* keep *)"`, '(* drop *)'],
  ['ocaml', "type 'a t = 'a", '(* drop *)'],
  ['ocaml', "let f' x = x", '(* drop *)'],
  ['ocaml', 'let x = {|(* keep *)|}, {id||} (* keep *)\n|id}', '(* drop *)'],
  ['ocaml', 'let x = {%ext tag|(* keep *)|tag}', '(* drop *)'],
  ['ocaml', 'let x = 0', `(* "*)" (* '"') {|*)|} *) {tag|(*|tag} *)`],
  ['shebang', '"#!" `#!` \'#!\' ""', '#! drop'],
  ['hashbang', '"#!"', '#! drop'],
])('reads literals in %s before %s', (language, code, comment) => {
  const input = code + ' ' + comment + '\nnext';
  expect(strip(input, { language, preserveNewlines: true })).toBe(code + ' \nnext');
});

it('reads an Ada line comment adjacent to a character literal', () => {
  expect(strip("X := '-'--'x'\n;", { language: 'ada' })).toBe("X := '-'\n;");
});

it.each(['--', '#'])('keeps AppleScript %s lines without interpreting delimiters in them', (prefix) => {
  const toggle = `${prefix}(*\ndisplay dialog "debug"\n${prefix}*)`;
  const pattern = `${prefix} name | pattern\nreturn "a|(*.png)"`;
  const input = `${toggle}\n${pattern}\n${prefix} 5" pipe\n`;
  expect(strip(input + '(* drop *)', { language: 'applescript' })).toBe(input);
});

it('does not pair an OCaml type variable with a later apostrophe', () => {
  expect(strip("type 'a t = (* c *) 'a", { language: 'ocaml' })).toBe("type 'a t =  'a");
});

it.each(['5" pipe', '{a|b}', '{|x}', '{à|normalized|a\u0300}'])('recovers from %s inside an OCaml comment', (body) => {
  const input = `(* ${body} *)\nlet y = 1\n(* drop *)`;
  expect(strip(input, { language: 'ocaml' })).toBe('let y = 1\n');
});

it('keeps OCaml declarations when a stray quote pairs with a later string', () => {
  const code = 'let y = "(* keep *)"';
  const input = '(* "*)" *)\n(* 5" pipe *)\n' + code + '\n(* drop *)';
  expect(strip(input, { language: 'ocaml' })).toBe(code + '\n');
});

it('resumes OCaml scanning after unmatched quoted string openers', () => {
  const text = 'let a = {x|b\nlet b = {à|x|a\u0300}\nlet c = {ok|(* keep *)|ok}\n';
  expect(strip(text + '(* drop *)', { language: 'ocaml' })).toBe(text);
});

it.each(['applescript', 'shebang'])('counts backslashes before the closing quote in %s', (language) => {
  const marker = language === 'applescript' ? '(* drop *)' : '#! drop';
  for (const quote of language === 'applescript' ? '"|' : '"\'`') {
    const value = quote + '\\' + quote + marker + '\\\\' + quote;
    expect(strip(value + marker, { language })).toBe(value);
  }
});
