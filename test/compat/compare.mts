import assert from 'node:assert/strict';
import baseline from 'strip-comments-baseline';
import release from 'strip-comments-release';
import type strip from '../../index.js';
import { type Method, scannerLanguages } from './results.mts';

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

// Compare the same public call with the last release, then check 2.6.0 where its rules still apply.
export function compareOutput(
  candidate: typeof strip,
  method: Method,
  input: string,
  options: strip.StripOptions,
  historical: boolean,
) {
  const language = options.language?.toLowerCase() ?? 'javascript';
  const run = method === 'strip' ? candidate : candidate[method];
  const published = method === 'strip' ? release : release[method];
  const label = language + ' ' + method;
  const output = published(input, options);
  assert.equal(run(input, options), output, label);

  const scanner = scannerLanguages.includes(language);
  const syntax = scanner && {
    jsx: options.jsx ?? (language !== 'ts' && language !== 'typescript'),
    typescript: options.typescript ?? true,
  };
  // Also check each name against the default with both syntax flags explicit.
  if (syntax) assert.equal(run(input, { ...options, language: 'javascript', ...syntax }), output, label);
  if (!syntax && (!historical || !comparable(method, input, options))) return;
  const preserve = { ...options, preserveNewlines: true };
  // 2.6.0 called the scanner js-scanner and read SCSS as sass.
  const old = syntax ? { ...preserve, ...syntax, language: 'js-scanner' } : preserve;
  const now = language === 'sass' ? { ...preserve, language: 'scss' } : preserve;
  const expected = method === 'strip' ? baseline : baseline[method];
  assert.equal(run(input, now), expected(input, old), label);
}
