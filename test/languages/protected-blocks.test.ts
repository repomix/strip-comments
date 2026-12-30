import { expect, it } from 'vitest';
import strip from '../../index.js';

const languages =
  'c cpp cxx cc java csharp css sass less go swift rust kotlin dart php hcl nix scala groovy javascript ts'.split(' ');

it.each(languages)('keeps whole protected blocks with preserveNewlines in %s', (language) => {
  const banner = '/*! Copyright\n * MIT\n */';
  const input = `${banner}\na\n/* b\n */\nc /*! d */`;
  for (const flag of [{ keepProtected: true }, { safe: true }]) {
    const options = { ...flag, language, preserveNewlines: true };
    expect(strip(input, options)).toBe(`${banner}\na\n\n\nc /*! d */`);
    expect(strip.first(input, options)).toBe(`${banner}\na\n\n\nc /*! d */`);
    expect(strip.block(banner, options)).toBe(banner);
  }
});

it.each(['vue', 'svelte'])('keeps protected blocks in the styles of %s', (language) => {
  const input = '<script>/*! a */</script>\n<style>/*! b\n */x{}/* c */</style>\n<style lang="scss">/*! d */</style>';
  const options = { language, keepProtected: true, preserveNewlines: true };
  expect(strip(input, options)).toBe(input.replace('/* c */', ''));
});
