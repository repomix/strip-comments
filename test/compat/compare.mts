import assert from 'node:assert/strict';
import baseline from 'strip-comments-baseline';
import type strip from '../../index.js';
import { expectedOutput } from '../support/expected.mts';
import { type Method, scannerLanguages } from './results.mts';

const kinds = {
  strip: { line: true, block: true },
  block: { block: true },
  line: { line: true },
  first: { line: true, block: true, first: true },
};

// Whether 2.6.0 has the same rules for this call with preserveNewlines.
function comparable(method: Method, input: string, options: strip.StripOptions) {
  const { language, line, block } = options;
  // 2.6.0 turned CRLF in a comment into LF and removed protected blocks.
  if (input.includes('\r') || ((options.keepProtected || options.safe) && input.includes('!'))) return false;
  // 2.6.0 could expose a marker inside a retained comment or remove multiple blocks.
  if (method === 'line' && !block && baseline.block(input, { language }) !== input) return false;
  if (method === 'block' && !line && baseline.line(input, { language }) !== input) return false;
  return !(options.first || method === 'first') || (method === 'line' && !block);
}

// Compare with the comments that the last release finds, and with 2.6.0 where
// it has the same rules. Every comparison is exact.
export function compareOutput(
  candidate: typeof strip,
  method: Method,
  input: string,
  options: strip.StripOptions,
  historical: boolean,
) {
  const { language = 'javascript' } = options;
  const run = method === 'strip' ? candidate : candidate[method];
  const label = language + ' ' + method;
  const scanner = scannerLanguages.includes(language) || language === 'js-scanner';
  const syntax = scanner && {
    jsx: options.jsx ?? (language !== 'ts' && language !== 'typescript'),
    typescript: options.typescript ?? true,
  };
  if (language === 'js-scanner') {
    const expected = method === 'strip' ? baseline : baseline[method];
    assert.equal(run(input, options), expected(input, options), label);
    return;
  }
  const output = expectedOutput(input, { ...options, ...syntax, ...kinds[method] });
  // The tests for Sass cover the input where its comments changed.
  if (output === undefined) return;
  assert.equal(run(input, options), output, label);
  // Also check each name against the default with both syntax flags explicit.
  if (syntax) assert.equal(run(input, options), run(input, { ...options, language: 'javascript', ...syntax }), label);
  if (!historical || !comparable(method, input, options)) return;
  const preserve = { ...options, preserveNewlines: true };
  const expected = method === 'strip' ? baseline : baseline[method];
  assert.equal(run(input, preserve), expected(input, preserve), label);
}
