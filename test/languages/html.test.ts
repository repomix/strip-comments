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
    assert.equal(comments(src, options).length, 1);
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
    assert.equal(strip('<style><!-- remove -->', { language }), '<style>');
  });
});

describe.each(['html', 'xml'])('%s attributes and character data', (language) => {
  const options = { language, preserveNewlines: true };

  it.each([
    [`<p>'a</p><!-- drop --><p>b'</p>`, `<p>'a</p><p>b'</p>`],
    ['<p>"before <!-- drop --> after"</p>', '<p>"before  after"</p>'],
    ['<p>"<!-- drop --> after"</p>', '<p>" after"</p>'],
    ['<p>"before <!-- drop -->"</p>', '<p>"before "</p>'],
    ['<p>"a"<!-- c -->"b"</p>', '<p>"a""b"</p>'],
    ['"𝒂"<!-- c -->"b"', '"𝒂""b"'],
    ['"1"<!-- c -->"2"', '"1""2"'],
    ['"_"<!-- c -->"_"', '"_""_"'],
    ["<p>it's<!-- c --> it's</p>", "<p>it's it's</p>"],
    ['a < b <!-- drop --> x > y', 'a < b  x > y'],
    ['<p x="oops>broken<!-- drop --><b>', '<p x="oops>broken<b>'],
    ["<p stray'><!-- drop -->", "<p stray'>"],
    ['<p a="unfinished><!-- drop -->', '<p a="unfinished>'],
    ['<!--><!-- drop --><!--->', '<!--><!--->'],
    ['<!--[if IE]><p>hello</p><![endif]-->x', 'x'],
  ])('reads %s', (input, expected) => assert.equal(strip(input, options), expected));

  it.each([
    `<a\n href = "a > b <!-- keep -->" data-x='<!--' title="">`,
    `<a title="a\\" data-other='<!-- keep -->'>`,
    '<?example text="<!-- keep -->" ?>',
    '<!DOCTYPE root SYSTEM "a>b" [<!ENTITY note "<!-- keep -->">]>',
  ])('keeps delimiters inside %s', (tag) => {
    const input = tag + '<!-- drop -->';
    assert.equal(strip(input, options), tag);
    assert.equal(strip.first(input, options), tag);
    assert.equal(strip.line(input, options), input);
    assert.deepEqual(comments(input, options), [{ type: 'block', start: tag.length, end: input.length }]);
  });
});

it('removes XML comments even directly between quotes', () => {
  assert.equal(strip('<p>"<!-- drop -->"</p>', { language: 'xml' }), '<p>""</p>');
});

it('uses the first HTML comment closer even after a nested opener', () => {
  assert.equal(strip('<!-- a <!---> <p>2</p><!-- c -->', { language: 'html' }), ' <p>2</p>');
});

it.each(['{%}', '{#}', '<%>', '<?>'])('does not pair two %s markers across an HTML comment', (marker) => {
  const text = `<p>value${marker}</p>`;
  assert.equal(strip(text + '<!-- drop -->' + text, { language: 'html' }), text + text);
});

it.each([
  '<p>"<!--more-->"</p>',
  '"<!--more-->"',
  `@if (s.includes('<!--')) {<p>x</p>}`,
  `@if (s.includes('<!--more-->')) {<p>x</p>}`,
  '<#if text?contains("<!--")><b>x</b></#if>',
  '<#if text?contains("<!--more-->")><b>x</b></#if>',
  '<p>${s!"<!--k-->"}</p>',
  '${s!"<!--k-->"}',
  '<#assign m="<!-- ">${m}x-->',
  '<#assign m=" "+"<!-- ">${m}x-->',
  '<#if text?starts_with("<!-- ")>x</#if>',
  `@let start = indent + '<!-- ';`,
  `@let start = marker || '<!-- ';`,
  `@let start = enabled && '<!-- ';`,
  `@if (s.startsWith('<!-- ')) {<b>X</b>}`,
  '@if (s.endsWith("<!-- end -->")) {<b>x</b>}',
  '@if (a.includes(`<!--`)) {<b>x</b>}',
  '<#assign m =  "<!-- ">',
  '<#assign first = "<!--"><#assign last = "-->">',
  '<div {% if a > b %}class="<!-- keep -->"{% endif %}>',
  `<a href="<%= f("x") %>"><%= "<!-- keep -->" %></a>`,
  `<a href="{% url "a" %}<!-- keep -->">`,
  `<div title="{{ f("}}", "<!-- keep -->") }}">`,
  `{{#if a}}<div title="{{f "x"}} <!-- keep -->">{{/if}}`,
  `{{ if gt .X 0 }}<div title='{{ printf "%s" .Y }}<!-- keep -->'>{{ end }}`,
  `<div [title]="a > b ? '<!-- keep -->' : ''">`,
  `<div :title="a => a > 0 ? '<!-- keep -->' : ''">`,
  `<a href="<?= f("x") ?> <!-- keep -->">`,
  `<?php echo '<!-- keep -->'; ?>`,
  '<script data-s=">"></script><style title="<!-- keep -->"><!-- keep --></style>',
])('reads templates and attribute delimiters in %s', (input) => {
  assert.equal(strip(input + '<!-- remove -->', { language: 'html' }), input);
});

it.each(['{{', '{% raw', '{# note', '<%=', '<?'])('treats unfinished %s as HTML text', (opener) => {
  const tag = `<pre title="${opener}">${opener}</pre>`;
  assert.equal(strip(tag + '<!-- drop --><b/>', { language: 'html' }), tag + '<b/>');
});
