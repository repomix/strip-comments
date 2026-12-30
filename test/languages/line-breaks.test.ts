import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { expect, it } from 'vitest';
import strip from '../../index.js';
import { fragments, modes } from '../support/release-inputs.mts';

it.each([
  ['c', 'a;\r\n/* x\r\n y */\r\nb; // c\r\n', 'a;\r\n\r\n\r\nb; \r\n'],
  ['css', '/* a\r\n\n */\nx{}', '\r\n\n\nx{}'],
  ['python', '"""a\r\nb"""\r\nx = 1', '\r\n\r\nx = 1'],
  ['html', '<p>\r\n<!-- a\r\n-->\r\n</p>', '<p>\r\n\r\n\r\n</p>'],
  ['ruby', '=begin\r\na\r\n=end\r\nx', '\r\n\r\n\r\nx'],
  ['vue', '<style>\r\n/* a\r\n*/\r\n</style>', '<style>\r\n\r\n\r\n</style>'],
  ['makefile', 'a: # b\\\r\n c\r\n', 'a: \r\n\r\n'],
])('keeps the line breaks of a removed comment as they were in %s', (language, input, expected) => {
  expect(strip(input, { language, preserveNewlines: true })).toBe(expected);
});

it.each([...modes()])('gives the same result for LF and CRLF with preserveNewlines in $name', async (mode) => {
  const options = { ...mode.options, preserveNewlines: true };
  await fc.assert(
    fc.property(fragments(mode), (source) => {
      const input = source.replaceAll('\r', '');
      const crlf = (text: string) => text.replaceAll('\n', '\r\n');
      assert.equal(strip(crlf(input), options), crlf(strip(input, options)));
    }),
  );
});
