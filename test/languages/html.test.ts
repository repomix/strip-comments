/*!
 * strip-comments <https://github.com/jonschlinkert/strip-comments>
 *
 * Copyright (c) 2014-2018, Jon Schlinkert.
 * Released under the MIT license.
 */

import assert from 'node:assert';
import { describe, it } from 'vitest';
import strip from '../../index.js';
import { read } from '../support/read.mts';

describe('HTML comments', () => {
  it('should strip HTML comments.', () => {
    const actual = strip('No <!-- I should be gone-->comment', { language: 'html' });
    assert.strictEqual(actual, 'No comment');
  });

  it('should not strip comments inside quoted strings.', () => {
    const input = 'No "<!-- I should NOT be gone-->"comment';
    const actual = strip(input, { language: 'html' });
    assert.strictEqual(actual, input);
  });

  it('should not strip comment _parts_ inside quoted strings.', () => {
    const name = 'quoted';
    const input = read(`fixtures/html/${name}.html`);
    const output = read(`expected/html/${name}.html`);
    const actual = strip(input, { language: 'html' });
    assert.strictEqual(actual, output);
  });

  it('should strip multiline comments', () => {
    const name = 'multiline';
    const input = read(`fixtures/html/${name}.html`);
    const output = read(`expected/html/${name}.html`);
    const actual = strip(input, { language: 'html' });
    assert.strictEqual(actual, output);
  });

  it('should strip comments with only dashes', () => {
    const name = 'dashes';
    const input = read(`fixtures/html/${name}.html`);
    const output = read(`expected/html/${name}.html`);
    const actual = strip(input, { language: 'html' });
    assert.strictEqual(actual, output);
  });
});

describe('HTML raw text', () => {
  const options = { language: 'html' };

  it.each([
    '<textarea><!-- keep --></textarea>',
    '<title><!-- keep --></title>',
    '<XMP><!-- keep --></xmp>',
    '<style><!-- p { } --></style>',
    '<ScRiPt type="text/javascript"><!--\nrun();\n//--></sCrIpT >',
    '<style media="(width > 10px)"><!-- p {} --></style>',
    '<script>"</style>"; <!-- data --></script>',
  ])('keeps %s and resumes after the closing tag', (body) => {
    const src = body + '<!-- remove -->';
    assert.equal(strip(src, options), body);
    assert.equal(strip.first(src, options), body);
    assert.equal(strip(src, { ...options, preserveNewlines: true }), body);
    assert.equal(strip.parse(src, { ...options, block: true }).nodes.filter((n) => n.type === 'block').length, 1);
  });

  it('checks tag boundaries and ignores tags in comments', () => {
    assert.equal(
      strip('<!-- <script> --><stylesheet><!-- remove --></stylesheet>', options),
      '<stylesheet></stylesheet>',
    );
    assert.equal(strip('<script><!-- remove --></script>', { language: 'xml' }), '<script></script>');
  });

  it('keeps unclosed raw text without retrying every tag', () => {
    const text = '<script>'.repeat(50000) + '<!-- data -->';
    assert.equal(strip(text, options), text);
  });

  it.each(['vue', 'svelte'])('keeps the existing %s markup rules', (language) => {
    assert.equal(strip('<script src="x"/><!-- remove -->', { language }), '<script src="x"/>');
    assert.equal(strip('<!-- drop --><textarea><!-- keep -->', { language }), '<textarea>');
    const component = '<Textarea disabled={n > 0} />';
    assert.equal(strip(component + '<!-- c --><style>/*x*/</style>', { language }), component + '<style></style>');
    const selfClosing = '<textarea on:input={() => edit()} />';
    assert.equal(strip(selfClosing + '<!-- drop -->', { language }), selfClosing);
    const raw = '<textarea><!-- keep --><script>// keep</script></textarea>';
    assert.equal(strip(raw + '<!-- drop -->', { language, preserveNewlines: true }), raw);
    assert.equal(strip('<style><!-- remove -->', { language }), '<style>');
  });
});

it.each(['vue', 'svelte'])('keeps textarea markup inside %s attribute values', (language) => {
  const real = '<textarea><!-- keep --></textarea>';
  for (const input of [
    '<a b="<textarea></textarea><!---->"/>',
    '<div data-html="<textarea></textarea><!-- draft -->"></div>',
  ]) {
    assert.equal(strip(input + real + '<!-- drop -->', { language }), input + real);
  }
});

it('checks a quoted tag with multiple textarea references only once', () => {
  const input = '<a b="' + '<textarea></textarea>'.repeat(10000) + '<!---->"/>';
  assert.equal(strip(input + '<!-- drop -->', { language: 'vue' }), input);
});
