import assert from 'node:assert/strict';
import { it } from 'vitest';
import strip from '../../index.js';

it.each([
  ['html', '<!-- C:\\path\\-->', '<h1>Hi</h1>'],
  ['xml', '<!-- C:\\path\\-->', '<item/>'],
  ['javascript', '/* a\\*/', ' x'],
])('closes a %s comment after a backslash', (language, comment, tail) => {
  const input = comment + tail;
  assert.equal(strip(input, { language }), tail);
  assert.equal(strip.first(input, { language }), tail);
  assert.equal(strip.parse(input, { language, block: true }).nodes[1].value, tail);
});

it('keeps escaped triple quotes inside Python docstrings', () => {
  assert.equal(strip('"""a\\""" b"""\nx', { language: 'python' }), '\nx');
});
