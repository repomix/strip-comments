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
