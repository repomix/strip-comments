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
