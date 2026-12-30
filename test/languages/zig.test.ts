import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import strip from '../../index.js';
import { comments } from '../support/comments.mts';
import { read } from '../support/read.mts';

const options = { language: 'zig' };

describe('Zig', () => {
  it('keeps multiline strings and quoted identifiers', () => {
    expect(strip(read('languages/fixtures/zig.txt'), options)).toBe(read('expected/other/zig.txt'));
  });

  it('recognizes character escapes and leaves block markers alone', () => {
    const text = String.raw`'"' '\'' @"//" /* text */`;
    expect(strip(text + ' // tail', options)).toBe(text + ' ');
  });

  it('handles protected documentation and interpreter directives', () => {
    const src = '#!zig // option\n//! doc\n/// more';
    expect(strip.first(src, options)).toBe('#!zig // option\n\n/// more');
    expect(strip.block(src, options)).toBe(src);
    expect(strip.line(src, { ...options, safe: true })).toBe('#!zig // option\n//! doc\n');
    expect(comments(src, { ...options, line: true })).toHaveLength(2);
  });

  it('handles many multiline string lines', () => {
    const text = '  \\\\//"\n'.repeat(50000);
    expect(strip(text + '// end', options)).toBe(text);
  });

  it('keeps the rest of each multiline string line', async () => {
    await fc.assert(
      fc.property(fc.string(), (s) => {
        const text = '  \\\\' + s.replace(/[\r\n]/g, '') + '//';
        expect(strip(text, options)).toBe(text);
      }),
    );
  });
});
