import assert from 'node:assert/strict';
import { it } from 'vitest';
import strip from '../../index.js';

it.skip('should keep PHP data after __halt_compiler()', () => {
  const input = '<?php __halt_compiler(); //payload';
  assert.equal(strip(input, { language: 'php' }), input);
});

it.skip('should distinguish a Ruby format operator from a percent literal after a method name', () => {
  const input = 'fmt = "%s"\nx = fmt %("ok) #1")';
  assert.equal(strip(input, { language: 'ruby' }), input);
});

it.skip('should handle a multiline Ruby regex after a bare method name', () => {
  const input = 'puts /\n#pattern\n/x';
  assert.equal(strip(input, { language: 'ruby' }), input);
});
it.skip('should strip a Ruby comment after a heredoc opener', () => {
  assert.equal(strip('x = <<A # c\ntext\nA', { language: 'ruby' }), 'x = <<A \ntext\nA');
});

it.skip('should recognize a trailing backslash in standard SQL when MySQL escapes are disabled', () => {
  const input = "SELECT 'foo\\' COLLATE x; ";
  assert.equal(strip(input + '-- c', { language: 'sql' }), input);
});

it.skip('should resume SQL comments after a Perl regex inside a dollar-quoted body', () => {
  const input = `DO $$ s/(['])/x/; return "'$arg'"; $$;\n`;
  assert.equal(strip(input + '-- c', { language: 'sql' }), input);
});

it.skip('handles unmatched case pattern parentheses inside quoted shell substitutions', () => {
  const input = 'x="$(case $v in a) echo " # keep";; esac)"';
  assert.equal(strip(input, { language: 'shell' }), input);
});

it.skip('recognizes a quote at the start of a YAML plain scalar continuation as text', () => {
  const input = 'note: plain\n  " # comment';
  assert.equal(strip(input, { language: 'yaml' }), 'note: plain\n  " ');
});

it.skip('should resume after Lua brackets above level 16', () => {
  const value = '[=================[--keep]=================]';
  assert.equal(strip(value + '-- c', { language: 'lua' }), value);
});

it.skip('should strip comments inside Elixir interpolation', () => {
  assert.equal(strip('"#{1 # note\n}"', { language: 'elixir' }), '"#{1 \n}"');
});

it.skip('should strip HTML comments between empty attributes in Svelte markup', () => {
  const input = '<img alt=""><!-- note --><img alt="">';
  assert.equal(strip(input, { language: 'svelte' }), '<img alt=""><img alt="">');
});

it.skip('removes comments after mixed quotes in a Dockerfile delimiter', () => {
  const code = 'RUN <<E"OF"\n# data\nEOF\n';
  assert.equal(strip(code + '# c', { language: 'dockerfile' }), code);
});

it.skip('removes comments after semicolons in Makefile variable assignments', () => {
  assert.equal(strip('x = a;b # c', { language: 'makefile' }), 'x = a;b ');
});

it.skip('strips comments inside HCL interpolation expressions', () => {
  assert.equal(strip('"${a /* c */}"', { language: 'hcl' }), '"${a }"');
});

it.skip('strips comments inside Nix interpolation expressions', () => {
  assert.equal(strip('"${a /* c */}"', { language: 'nix' }), '"${a }"');
});

it.skip('keeps unquoted text in Scala XML literals', () => {
  const src = 'val site = <url>https://example.com</url>';
  assert.equal(strip(src, { language: 'scala' }), src);
});

it.skip('should resume Perl comments after a spaced quote operator with an intervening comment', () => {
  assert.equal(strip('q # note\n{#}; # end', { language: 'perl' }), 'q \n{#}; ');
});

it.skip('keeps a comma-delimited Perl quote', () => {
  const input = 'print q,a # b,;';
  assert.equal(strip(input, { language: 'perl' }), input);
});

it.skip('recognizes legacy Perl package separators', () => {
  const input = "Foo'Bar; print 'a # b'";
  assert.equal(strip(input, { language: 'perl' }), input);
});

it.skip('recognizes Groovy division after an intervening comment', () => {
  const next = "\ndef u = 'a/b // c'";
  assert.equal(strip('b /* x */ / 2' + next, { language: 'groovy' }), 'b  / 2' + next);
});

it.skip('keeps punctuation tokens separate across a removed comment', () => {
  assert.equal(strip('x-/**/-1', { language: 'c' }), 'x- -1');
  assert.equal(strip('0/**/.5em', { language: 'css' }), '0 .5em');
});

it.skip('avoids ending a Go expression at a newline inside a removed block', () => {
  assert.equal(strip('x := a /*\n*/ + b', { language: 'go', preserveNewlines: true }), 'x := a  + b');
});

it.skip('reads Java Unicode escapes before identifying quoted strings', () => {
  const s = String.raw`String s = \u0022// text\u0022;`;
  assert.equal(strip(s, { language: 'java' }), s);
});

it.skip('recognizes raw strings with more than sixteen delimiters', () => {
  const hashes = '#'.repeat(17);
  const s = `r${hashes}"a " // text"${hashes}`;
  assert.equal(strip(s, { language: 'rust' }), s);
});

it.skip('recognizes a regex on the same line as a Ruby method signature', () => {
  const code = 'def f(x) /#{x}/ end';
  assert.equal(strip(code, { language: 'ruby' }), code);
});

it.skip('ends an indented Sass comment before a later block', () => {
  assert.equal(strip('/* heading\na\n  color: red\n/* next */', { language: 'sass' }), '\na\n  color: red\n');
});

it.skip('keeps Octave tests inside block comments', () => {
  assert.equal(strip('%{\n%!assert (true)\n%}', { language: 'matlab' }), '\n%!assert (true)\n');
});

it.skip('keeps comments read back as data by Batch for /f', () => {
  const s = '::: data\nfor /f %%a in (%~f0) do echo %%a';
  assert.equal(strip(s, { language: 'batch' }), s);
});

it.skip('reads the Perl match after scalar as a pattern', () => {
  const s = 'print scalar /#\\d+/;';
  assert.equal(strip(s, { language: 'perl' }), s);
});

it.skip('recognizes a shell comment immediately after a pipe', () => {
  assert.equal(strip('echo ok |# note\ncat', { language: 'shell' }), 'echo ok |\ncat');
});

it.skip('keeps textarea contents in single file components', () => {
  const s = '<textarea><!-- text --></textarea>';
  for (const language of ['vue', 'svelte']) assert.equal(strip(s, { language }), s);
});

it.skip('keeps data after Ruby __END__', () => {
  const s = '__END__\n# data';
  assert.equal(strip(s, { language: 'ruby' }), s);
});

it.skip('keeps a quoted lowercase Ruby heredoc body', () => {
  const s = "puts <<'html'\n# body\nhtml";
  assert.equal(strip(s, { language: 'ruby' }), s);
});

it.skip('keeps PostgreSQL COPY rows and SQL Server bracketed identifiers', () => {
  const s = 'SELECT [a--b];\nCOPY t FROM stdin;\na--b\n\\.';
  assert.equal(strip(s, { language: 'sql' }), s);
});

it.skip('recognizes Swift regexes across lines', () => {
  const s = 'let r = #/\nhttps?://example.com\n/#';
  assert.equal(strip(s, { language: 'swift' }), s);
});

it.skip('keeps Haskell MultilineStrings', () => {
  const s = 'x = """\n  " -- text\n  """';
  assert.equal(strip(s, { language: 'haskell' }), s);
});

it.skip('closes Kotlin raw strings at the last three quotes', () => {
  assert.equal(strip('"""say "hi"""" // c', { language: 'kotlin' }), '"""say "hi"""" ');
});

it.skip('recognizes Unicode PHP heredoc labels', () => {
  const s = '<<<本文\n# text\n本文;';
  assert.equal(strip(s, { language: 'php' }), s);
});

it.skip('keeps bare URLs in Sass and Less custom properties', () => {
  const s = '--cdn:https://cdn.test';
  for (const language of ['sass', 'less']) assert.equal(strip(s, { language }), s);
});

it.skip('ignores slashes inside interpolation when finding a Ruby regex flag', () => {
  const input = 're = /\n  ^#{Regexp.escape(path.split("/").last)}$\n/x';
  assert.equal(strip(input, { language: 'ruby' }), input);
});

it.skip('recognizes a Ruby quote character across a line boundary', () => {
  const input = 'when ?"\nputs "#{}"';
  assert.equal(strip(input, { language: 'ruby' }), input);
});

it.skip('pairs Ruby percent literals when only the replacement contains a quote', () => {
  const input = 'html.gsub(%r%a+/b%, %q%src="/c%)\nputs "updated=#{id}"';
  assert.equal(strip(input, { language: 'ruby' }), input);
});

it.skip('keeps a Ruby hash character after a multiline pattern', () => {
  const input = 'phone.gsub(/\n  \\d\n/x, ?#)';
  assert.equal(strip(input, { language: 'ruby' }), input);
});

it.skip('distinguishes a Ruby regex closer from a path segment that looks like flags', () => {
  const input = 'header.match?(/a\ntitle: /)\nputs "docs/ex/#{slug}"';
  assert.equal(strip(input, { language: 'ruby' }), input);
});

it.skip('reads a Ruby regex after an escaped comma in a ternary', () => {
  const input = 'row.split(csv ? ?\\, :/,\\s*/).map { |t| "tags/#{t}" }';
  assert.equal(strip(input, { language: 'ruby' }), input);
});

it.skip('reads a Ruby format operator after a line continuation', () => {
  const input = 'key = "%s" \\\n  %s.strip\nputs "cache.#{key}"';
  assert.equal(strip(input, { language: 'ruby' }), input);
});

it.skip('pairs quotes in consecutive Ruby patterns when the first spans lines', () => {
  const input = 'r = /\na="?b\n/x\nvalue.gsub /["\\\\]/, ""\nputs "name=#{name}"';
  assert.equal(strip(input, { language: 'ruby' }), input);
});
