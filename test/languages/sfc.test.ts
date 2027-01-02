import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import strip from '../../index.js';
import { comments } from '../support/comments.mts';
import { sectionOpeners } from '../support/growth.mts';
import { read } from '../support/read.mts';

describe.each(['vue', 'svelte'])('%s', (language) => {
  const options = { language, preserveNewlines: true };
  it('reads markup, scripts and styles in source order', () => {
    expect(strip(read(`languages/fixtures/${language}.txt`), options)).toBe(read(`expected/other/${language}.txt`));
  });

  it.each([
    [
      '<SCRIPT data-lang="tsx" title="lang=tsx >" LANG = TS>const x = <T>v;//c</script >',
      '<SCRIPT data-lang="tsx" title="lang=tsx >" LANG = TS>const x = <T>v;</script >',
    ],
    [
      '<script lang="tsx">const x = <A> //keep </A>;//c</script>',
      '<script lang="tsx">const x = <A> //keep </A>;</script>',
    ],
    ['<!-- <script>//c</script> -->http://a/*b*/', 'http://a/*b*/'],
    ['<script src="a"/>http://a<script>//c</script>', '<script src="a"/>http://a<script></script>'],
    ['<style lang=less>a{`/[/*]/`}//c</style>', '<style lang=less>a{`/[/*]/`}</style>'],
    [
      '<style lang="sass">a{background:url(https://x)}//c</style>',
      '<style lang="sass">a{background:url(https://x)}</style>',
    ],
  ])('respects tags in %s', (input, expected) => expect(strip(input, options)).toBe(expected));

  it('applies first to the first section that changes, using its own comment rules', () => {
    const markup = '<!--a--><!--b-->';
    const rest = '<script>//c</script>';
    expect(strip.first(markup + rest, options)).toBe(strip.first(markup, { ...options, language: 'html' }) + rest);
    expect(strip.first('<style>/*!keep*/</style>' + rest, { language, safe: true })).toBe(
      '<style>/*!keep*/</style><script></script>',
    );
    // A URL veto ends the search in the script without removing anything.
    const script = '<script>https://a\n// next\nx()</script>';
    expect(strip.first(script + '<style>/*drop*/a</style>', options)).toBe(script + '<style>a</style>');
  });

  it('treats a style body exactly like standalone SCSS', () => {
    const body = '/*!keep*///!keep\n/* // */x// /*\ny';
    for (const run of [strip, strip.line, strip.block, strip.first]) {
      for (const flags of [{}, { safe: true }, { keepProtected: true }, { first: true, preserveNewlines: true }]) {
        const expected = run(body, { language: 'scss', ...flags });
        expect(run(`<style lang=scss>${body}</style>`, { language, ...flags })).toBe(
          `<style lang=scss>${expected}</style>`,
        );
      }
    }
  });

  it('selects comment kinds across sections and preserves JS separators', () => {
    const input = '<!--m--><script>let/**/x;//c</script><style>/*s*/</style>';
    expect(comments(input, options).map(({ start, end }) => input.slice(start, end))).toEqual([
      '<!--m-->',
      '/**/',
      '//c',
      '/*s*/',
    ]);
    expect(strip(input, options)).toBe('<script>let x;</script><style></style>');
    expect(strip.line(input, options)).toBe('<!--m--><script>let/**/x;</script><style>/*s*/</style>');
    expect(strip.block(input, options)).toBe('<script>let x;//c</script><style></style>');
  });

  it('scans repeated unclosed openers in linear time', () => {
    for (const opener of sectionOpeners) {
      const text = opener.repeat(50000);
      expect(strip('<!--c-->' + text, options)).toBe(opener === '<!--' ? '' : text);
    }
  });

  it('preserves plain markup and switches rules at script and style boundaries', async () => {
    await fc.assert(
      fc.property(
        fc.string(),
        fc.boolean(),
        fc.constantFrom('css', 'scss', 'less'),
        fc.boolean(),
        (s, ts, style, reverse) => {
          // Plain markup ends where a tag or component expression begins.
          const value = s.replace(/[<{]/g, '') + '// # /* */';
          expect(strip(value, options)).toBe(value);
          const script = ts ? '<script lang=ts>let x = <T>"//";' : '<script>let x = /[//]/;';
          const css = '<style lang="' + style + '">a{background:url(//host/x)}';
          const sections = [
            [script + '// <!-- data --></script>', script + '</script>'],
            [css + '/* <!-- data --> */// tail</style>', css + (style === 'css' ? '// tail' : '') + '</style>'],
          ];
          if (reverse) sections.reverse();
          const input = sections.map(([code]) => code).join('<!-- drop -->');
          const expected = sections.map(([, code]) => code).join('');
          expect(strip(value + input, options)).toBe(value + expected);
          // Plain HTML keeps both raw sections, including marker text in them.
          const raw = '<textarea><!-- data --></textarea>';
          expect(strip(input + raw, { language: 'html' })).toBe(sections.map(([code]) => code).join('') + raw);
        },
      ),
    );
  });
});

describe.each(['vue', 'svelte'])('%s expressions', (language) => {
  const options = { language };
  const expression = (s: string) => (language === 'vue' ? `{{ ${s} }}` : `{${s}}`);

  it.each([
    `a ? '<!--' : "b"`,
    `a < b ? '<!--' : "b"`,
    `a ? 'example <style>/* keep */</style>' : ''`,
    String.raw`url.replace(/^https?:\/\//, '')`,
    String.raw`item.command.replace(/^\//, '')`,
    `x.replace(/['"]/g, '')`,
    `a / b + c / d`,
    "`a ${b ? `x}` : ''} c`",
    "`a ${b ? `x}` : ''} <!-- keep -->`",
  ])('resumes markup after %s', (body) => {
    const value = `<p>${expression(body)}</p>`;
    const input = value + '\n<!-- remove -->\n<script>// remove\n</script>';
    expect(strip(input, options)).toBe(value + '\n<script>\n</script>');
  });

  it.each(['Title', 'Textarea', 'Xmp'])('reads comments in a <%s> component', (tag) => {
    const input = `<${tag}><!-- drop --><b>hello</b></${tag}>`;
    expect(strip(input, options)).toBe(`<${tag}><b>hello</b></${tag}>`);
  });

  it.each([
    `<input title="<!--">`,
    '<textarea><script>// keep</script><!-- keep --></textarea>',
    '<textarea />',
    '<input placeholder="<?php">',
    '<input placeholder="<%">',
    '<% <?',
    `<div title="example <script>// keep</script>">`,
  ])('skips raw text and attribute values in %s', (value) => {
    const input = value + '<script>// remove\n</script><!-- remove -->';
    expect(strip(input, options)).toBe(value + '<script>\n</script>');
  });
});

it.each([
  '<textarea v={a > b} />',
  '<div style={{ a: 1 } / 2}></div>',
  `{ #if /['"]/.test(x)}<p>{a}</p>{ /if }<br/>`,
  `{ #each xs as x }{x}{ /each }<br/>`,
  `{#if a < b}<p>{a}</p>{/if}`,
  `{#if /['"]/.test(x)}<p>{a}</p>{/if}`,
  `<button onclick={() => { /* } */ return "<!--"; }}>`,
  `<button onclick={() => { // don't count }\n return '<!--'; }}>`,
])('recognizes Svelte blocks and attributes in %s', (value) => {
  expect(strip(value + '<!-- remove -->', { language: 'svelte' })).toBe(value);
});

it('resumes markup, styles and scripts after a spaced Svelte closing directive', () => {
  const block = '{#if x === "a"}x{ /if }';
  for (const section of ['<br/>', '<style>/*d*/</style>', '<script>//d\n</script>']) {
    const input = block + '<!--d-->' + section;
    expect(strip(input, { language: 'svelte' })).toBe(block + section.replace('/*d*/', '').replace('//d', ''));
  }
});

it('keeps script and style tags inside Svelte raw HTML expressions', () => {
  const value = '{@html `<!--a--><script>x() // keep\n</script><style>/* keep */</style><!--b-->`}';
  const input = value + '<script>// drop\n</script><!-- drop -->';
  expect(strip(input, { language: 'svelte' })).toBe(value + '<script>\n</script>');
});

it('keeps a script after {/if} in a Svelte template literal', () => {
  const sample = '<Code code={`{#if a}\n<p/>\n{/if}\n\n<script>\n// keep\nlet a\n</script>`} />';
  expect(strip(sample + '<script>// drop\n</script>', { language: 'svelte' })).toBe(sample + '<script>\n</script>');
});

it('does not reuse failed Svelte regex searches across inputs', () => {
  const options = { language: 'svelte' };
  expect(strip('{/[}<!--d-->', options)).toBe('{/[}');
  const value = `{/['"}]/.test(x)}`;
  expect(strip(value + '<!--d-->', options)).toBe(value);
});

it.each([
  '<p>Use { to open</p>',
  '<code>{</code>',
  '<span v-pre>{{#if a}}{{a}}{{/if}}</span>',
  "<span v-pre>{{ the actor's name }}</span>",
  '<span v-pre>{{</span>',
  '<p>{{ "}}</p>',
  '<p>{{ /}}/</p>',
  String.raw`<a :class="{ a: /\/\//.test(x) }">x</a>`,
])('recognizes Vue markup after %s', (value) => {
  const input = `<template>${value}<!-- drop --></template><script>x // drop\n</script>`;
  expect(strip(input, { language: 'vue' })).toBe(`<template>${value}</template><script>x \n</script>`);
});
