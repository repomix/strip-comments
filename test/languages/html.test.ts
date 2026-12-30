/*!
 * strip-comments <https://github.com/jonschlinkert/strip-comments>
 *
 * Copyright (c) 2014-2018, Jon Schlinkert.
 * Released under the MIT license.
 */

import assert from 'node:assert';
import { describe, it } from 'vitest';
import strip from '../../index.js';
import { comments } from '../support/comments.mts';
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
    assert.equal(comments(src, { ...options, block: true }).length, 1);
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
    assert.equal(strip('<textarea><!-- remove --></textarea>', { language }), '<textarea></textarea>');
    assert.equal(strip('<style><!-- remove -->', { language }), '<style>');
  });
});
