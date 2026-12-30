import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import strip from '../../index.js';
import { comments } from '../support/comments.mts';
import { read } from '../support/read.mts';

const options = { language: 'elixir' };

describe('Elixir', () => {
  it('keeps documentation values', () => {
    expect(strip(read('languages/fixtures/elixir.txt'), options)).toBe(read('expected/other/elixir.txt'));
  });

  it.each([
    `{"a#b", 'a#b', :"a#b", :'a#b'}`,
    String.raw`[?#, ?", ?', ?\\, ?\#]`,
    '"#{Map.get(%{"#key" => "#"}, "#key")} #value"',
    '~s(#{call(")") } #value)',
    '~r/#[a-z]/iu',
    '~w[# #]',
    '~S|#{ #raw|',
    '~ABC1{#raw}',
    '~H"""\n<p>""" #hello</p>\n"""',
    "'''\n # charlist\n '''",
    '~s"#{~s<#>} #"',
    "~S'#'",
    String.raw`~S/foo\\/#bar/`,
  ])('preserves %s', (value) => {
    expect(strip(value + ' # comment', options)).toBe(value + ' ');
  });

  it('treats a predicate suffix as part of its name', () => {
    expect(strip('ok?# comment', options)).toBe('ok?');
  });

  it('handles shebangs and protected comments like Python', () => {
    const input = '#!/usr/bin/env elixir\n#! note\n# last';
    expect(strip.first(input, options)).toBe('#!/usr/bin/env elixir\n\n# last');
    expect(strip.block(input, options)).toBe(input);
    expect(strip.line(input, { ...options, safe: true })).toBe('#!/usr/bin/env elixir\n\n');
    expect(strip(input, { ...options, keepProtected: true })).toBe('#!/usr/bin/env elixir\n\n');
    expect(comments(input, { ...options, line: true })).toHaveLength(2);
  });

  it('handles deep interpolation without recursion', () => {
    const value = '"#{'.repeat(30000) + '?#' + '}"'.repeat(30000);
    expect(strip(value + '# end', options)).toBe(value);
  });

  it('leaves input without hashes intact', async () => {
    await fc.assert(
      fc.property(fc.string(), (text) => {
        const input = text.replace(/#/g, '');
        expect(strip(input, options)).toBe(input);
      }),
    );
  });
});
