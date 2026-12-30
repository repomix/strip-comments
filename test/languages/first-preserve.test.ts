import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { it } from 'vitest';
import strip from '../../index.js';

it.each(['css', 'javascript', 'rust', 'js-scanner'])('keeps every block after the first in %s', async (language) => {
  const body = fc.stringMatching(/^[a-z\n]*$/);
  const options = { language, preserveNewlines: true };
  await fc.assert(
    fc.property(body, body, (a, b) => {
      const second = `/*${b}*/`;
      const input = `/*${a}*/${second}`;
      const expected = a.replace(/[^\n]/g, '') + second;
      assert.equal(strip.first(input, options), expected);
      assert.equal(strip(input, { ...options, first: true }), expected);
    }),
  );
});

it.each([
  ['css', '/* a */\nx{}\n/* b */\n', '\nx{}\n/* b */\n'],
  ['javascript', '/* a\nb */x// c\n/* d */', '\nx// c\n/* d */'],
  ['rust', 'a/* outer\n/* inner */\n*/b/* c */', 'a\n\nb/* c */'],
  ['python', '"""a\nb"""\nx = 1\n# c', '\n\nx = 1\n# c'],
  ['html', '<!--a--><!--b-->', '<!--b-->'],
  ['vue', '<!--a--><!--b--><script>//c</script>', '<!--b--><script>//c</script>'],
  ['svelte', '<style>/*a*//*b*/</style><!--c-->', '<style>/*b*/</style><!--c-->'],
])('preserves line breaks and the rest of the %s input', (language, input, expected) => {
  assert.equal(strip.first(input, { language, preserveNewlines: true }), expected);
});

it.each([{ keepProtected: true }, { safe: true }])('skips protected blocks with %o', (flags) => {
  const options = { ...flags, language: 'rust', preserveNewlines: true };
  const header = '/*! keep /* nested */ */\n';
  const input = header + '/* a\nb */x/* c */';
  assert.equal(strip.first(input, options), header + '\nx/* c */');
  assert.equal(strip(input, { ...options, first: true }), header + '\nx/* c */');
});

it.each([{ keepProtected: true }, { safe: true }])('skips comments nested in a protected block with %o', (flags) => {
  const input = '/*!a/*b*/c*/x/*d*/';
  for (const preserveNewlines of [false, true]) {
    assert.equal(strip.first(input, { ...flags, language: 'rust', preserveNewlines }), '/*!a/*b*/c*/x');
    assert.equal(strip(input, { ...flags, language: 'rust', preserveNewlines }), '/*!a/*b*/c*/x');
  }
});

it.each([true, false])('skips protected lines when preserveNewlines is %s', (preserveNewlines) => {
  const input = '//!keep\n//ordinary';
  assert.equal(strip.first(input, { preserveNewlines }), '\n//ordinary');
  for (const flags of [{ keepProtected: true }, { safe: true }]) {
    const options = { ...flags, preserveNewlines };
    assert.equal(strip.first(input, options), '//!keep\n');
    assert.equal(strip(input, { ...options, first: true }), '//!keep\n');
    assert.equal(strip.line(input, { ...options, first: true }), '//!keep\n');
    assert.equal(strip.first('//!a\n//!b\n/*c*/x//d', options), '//!a\n//!b\nx//d');
  }
});
