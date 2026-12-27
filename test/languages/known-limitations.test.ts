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

it.skip('should keep hashes in multiline Ruby regexes', () => {
  const input = 'x = /\n#pattern\n/x';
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
