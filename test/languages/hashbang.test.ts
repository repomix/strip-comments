import { expect, it } from 'vitest';
import strip from '../../index.js';
import { comments } from '../support/comments.mts';

it.each([
  'shell',
  'yaml',
  'perl',
  'python',
  'ruby',
  'elixir',
  'php',
  'toml',
  'dockerfile',
  'makefile',
  'cmake',
  'hcl',
  'nix',
])('keeps a leading hashbang as text in %s', (language) => {
  const options = { language };
  const header = '#!/usr/bin/env x';
  const input = header + '\r\n#! second\r\n# last';
  expect(strip(input, options)).toBe(header + '\r\n\r\n');
  expect(strip.line(input, { ...options, preserveNewlines: true })).toBe(header + '\r\n\r\n');
  expect(strip.block(input, options)).toBe(input);
  expect(strip.first(input, options)).toBe(header + '\r\n\r\n# last');
  expect(comments(input, { ...options, line: true })).toEqual([
    { type: 'line', start: header.length + 2, end: input.indexOf('\r\n# last') },
    { type: 'line', start: input.indexOf('# last'), end: input.length },
  ]);
  expect(strip(header, options)).toBe(header);
  expect(strip('#!', options)).toBe('#!');
  expect(strip('\uFEFF#!x\n# comment', options)).toBe('\uFEFF#!x\n');
  expect(strip(' #!x', options)).toBe(' ');
});

it('keeps a PHP interpreter directive before the opening tag', () => {
  const code = '#!/usr/bin/env php\n<?php\n';
  expect(strip(code + '# comment', { language: 'php' })).toBe(code);
});

it('keeps the YAML renderer directive', () => {
  expect(strip('#!jinja|yaml\nkey: value # note', { language: 'yaml' })).toBe('#!jinja|yaml\nkey: value ');
});

it.each(['hashbang', 'shebang'])('still strips directives in %s mode', (language) => {
  expect(strip('#!x\n# note', { language })).toBe('\n# note');
});
