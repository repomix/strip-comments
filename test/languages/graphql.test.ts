import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import strip from '../../index.js';
import { comments } from '../support/comments.mts';
import { read } from '../support/read.mts';

const options = { language: 'graphql' };

describe('GraphQL', () => {
  it('keeps descriptions and block strings', () => {
    expect(strip(read('languages/fixtures/graphql.txt'), options)).toBe(read('expected/other/graphql.txt'));
  });

  it('preserves the interpreter directive and the first quoted hash', () => {
    const src = '#!graphql\n"#" # remove\n# last';
    expect(strip.first(src, options)).toBe('#!graphql\n"#" \n# last');
    expect(strip.block(src, options)).toBe(src);
    expect(strip.line(src, { ...options, safe: true })).toBe('#!graphql\n"#" \n');
    expect(comments(src, { ...options, line: true })).toHaveLength(2);
  });

  it('scans many escaped block delimiters', () => {
    const text = '"""' + '\\"""#'.repeat(50000) + '"""';
    expect(strip(text + '# end', options)).toBe(text);
  });

  it('keeps hashes in quoted arguments', async () => {
    await fc.assert(
      fc.property(fc.string(), (s) => {
        const text = JSON.stringify(s + '#');
        expect(strip(text + '# comment', options)).toBe(text);
      }),
    );
  });
});
