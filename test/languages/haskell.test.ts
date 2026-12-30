import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import strip from '../../index.js';
import { read } from '../support/read.mts';

const options = { language: 'haskell' };

describe('Haskell', () => {
  it('keeps pragmas and removes nested comments', () => {
    expect(strip(read('languages/fixtures/haskell.txt'), options)).toBe(read('expected/other/haskell-pragmas.txt'));
  });

  it.each([
    'foldl\' f "" "Supports --format"',
    'f \'Just \'"\' "--"',
    '"gap\\\n  \\"',
    '"gap\\\n  \\--"',
    '{- stack script --package text -}',
    '[r| -- {- |]',
    '[| f "--" |]',
    'a --> b |-- c ----> d',
    '{-# OPTIONS_GHC -Wall #-}',
  ])('keeps %s', (text) => {
    expect(strip(text + ' -- comment', options)).toBe(text + ' ');
  });

  it('skips the other comment kind and preserves a shebang', () => {
    const src = '#!runhaskell --opt\n{- -- -}x-- {-';
    expect(strip.line(src, options)).toBe('#!runhaskell --opt\n{- -- -}x');
    expect(strip.block(src, options)).toBe('#!runhaskell --opt\nx-- {-');
  });

  it('handles long symbolic operators', () => {
    const op = '-'.repeat(100000) + '>';
    expect(strip(op + ' -- end', options)).toBe(op + ' ');
  });

  it('preserves string contents', async () => {
    await fc.assert(
      fc.property(fc.string(), (s) => {
        const text = JSON.stringify(s + '-- {-');
        expect(strip(text, options)).toBe(text);
      }),
    );
  });
});

it.each(["q = char' '\"' <* ws", "x = span' '\"' s", "x = go (c':'\"':cs)", "x = span'' '\"' s"])(
  'distinguishes identifier primes from characters in %s',
  (line) => {
    const code = line + '\nsep = "a -- b"';
    expect(strip(code + ' -- comment', options)).toBe(code + ' ');
  },
);

it('resumes after list comprehensions without searching the remaining input for each one', () => {
  const code = 's = [r| -- text |]\n' + 'x = [x|x <- xs]\n'.repeat(30000);
  expect(strip(code + '-- comment\ny = 1 -- end', options)).toBe(code + '\ny = 1 ');
});
