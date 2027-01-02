import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import strip from '../../index.js';
import { comments } from '../support/comments.mts';

const options = { language: 'xml' };

describe('XML', () => {
  it('keeps CDATA and strips only surrounding comments', () => {
    const data = '<![CDATA[\n<!-- literal -->\n]]>';
    const src = '<!--before-->' + data + '<!--after-->';
    expect(strip(src, { ...options, preserveNewlines: true })).toBe(data);
    expect(strip.first(src, options)).toBe(data + '<!--after-->');
    expect(strip.line(src, options)).toBe(src);
    expect(comments(src, options)).toHaveLength(2);
  });

  it.each(['"', '\\', ''])('recognizes CDATA after %s', (prefix) => {
    const text = prefix + '<![CDATA["<!-- keep -->]]>';
    expect(strip(text + '<!--remove-->', options)).toBe(text);
  });

  it('keeps an unterminated section without retrying every opener', () => {
    const src = '<![CDATA['.repeat(50000) + '<!-- text -->';
    expect(strip(src, options)).toBe(src);
  });

  it('keeps arbitrary CDATA contents until the first closing delimiter', async () => {
    await fc.assert(
      fc.property(fc.string(), (s) => {
        const text = '<![CDATA[' + s.replace(/>/g, '') + '<!-- x -->]]>';
        expect(strip(text + '<!--remove-->', options)).toBe(text);
      }),
    );
  });
});

it('reads comments and entity values separately in the internal subset', () => {
  const input = '<!DOCTYPE d [<!--> note --><!ENTITY text "<!-- keep -->">]><d>{?name}<!-- drop --></d>';
  expect(strip(input, options)).toBe('<!DOCTYPE d [<!ENTITY text "<!-- keep -->">]><d>{?name}</d>');
});
