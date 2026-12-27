import assert from 'node:assert/strict';
import { it } from 'vitest';
import strip from '../../index.js';

it.skip('should keep PHP data after __halt_compiler()', () => {
  const input = '<?php __halt_compiler(); //payload';
  assert.equal(strip(input, { language: 'php' }), input);
});
