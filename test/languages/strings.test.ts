import assert from 'node:assert/strict';
import { it } from 'vitest';
import strip from '../../index.js';

it('keeps PHP attributes and ends line comments at CRLF, closing tags and EOF', () => {
  const input = '<?php\r\n#[Attr]\r\n$x = 1; // c\r\n# c ?>text<?php // last';
  assert.equal(strip(input, { language: 'php' }), '<?php\r\n#[Attr]\r\n$x = 1; \r\n?>text<?php ');
});
