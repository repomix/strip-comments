import assert from 'node:assert/strict';
import baseline from 'strip-comments-baseline';
import release from 'strip-comments-release';
import type strip from '../../index.js';
import { type Method, scannerLanguages } from './results.mts';

function comparable(method: Method, input: string, options: strip.StripOptions) {
  const { language, line, block } = options;
  const first = options.first || method === 'first';
  if (language !== 'js-scanner') {
    // 2.6.0 could expose a marker inside a retained comment or remove multiple blocks.
    if (method === 'line' && !block && baseline.block(input, { language }) !== input) return false;
    if (method === 'block' && !line && baseline.line(input, { language }) !== input) return false;
    if (first && options.preserveNewlines && (method !== 'line' || block)) return false;
  }
  // 2.6.0 counted a protected line as the first removal.
  if (first && (options.keepProtected || options.safe) && (method !== 'block' || line)) {
    const mode = { language, jsx: options.jsx, typescript: options.typescript };
    return baseline.line(input, { ...mode, keepProtected: true }) === baseline.line(input, mode);
  }
  return true;
}

const protectedBlock = /(?:\/\*\*?|#\[=*\[|<#)!/;
const nestedLanguages = ['rust', 'kotlin', 'dart', 'swift', 'scala'];
const withoutSpace = (output: string) => output.replace(/\s/g, '');

// 2.x had other rules for the line breaks next to a removed block. Compare the
// removed text with preserveNewlines instead, which kept its layout.
function checkLayout(run: typeof strip.block, input: string, options: strip.StripOptions, label: string) {
  if (options.preserveNewlines || run(input, { ...options, line: false }) === input) return options;
  const preserve = { ...options, preserveNewlines: true };
  assert.equal(withoutSpace(run(input, options)), withoutSpace(run(input, preserve)), label);
  return preserve;
}

// Use the last release where 2.6.0 predates a language or a change in syntax.
export function compareOutput(
  candidate: typeof strip,
  method: Method,
  input: string,
  options: strip.StripOptions,
  historical: boolean,
) {
  const { language } = options;
  const run = method === 'strip' ? candidate : candidate[method];
  const label = language + ' ' + method;
  options = checkLayout(run, input, options, label);
  const reference: typeof strip = historical && comparable(method, input, options) ? baseline : release;
  const expected = method === 'strip' ? reference : reference[method];
  if (language && scannerLanguages.includes(language)) {
    const syntax = { jsx: language !== 'ts' && language !== 'typescript', typescript: true };
    // Also check each name against the default with both syntax flags explicit.
    assert.equal(run(input, options), run(input, { ...options, language: 'javascript', ...syntax }), label);
    assert.equal(run(input, options), expected(input, { ...options, language: 'js-scanner', ...syntax }), label);
    return;
  }
  // 2.x removed the rest of the input after an unclosed Sass comment.
  if (language === 'sass') {
    const output = run(input, options);
    const before = expected(input, options).replaceAll('\r', '');
    for (let i = input.indexOf('/*'); i >= 0 && output.length > before.length; i = input.indexOf('/*', i + 1)) {
      const tail = input.slice(i);
      const breaks = options.preserveNewlines ? tail.replace(/[^\n]/g, '') : '';
      if (output.endsWith(tail) && (output.slice(0, -tail.length) + breaks).replaceAll('\r', '') === before) return;
    }
  }
  // 2.x removed protected blocks with preserveNewlines, and comments nested in
  // them without it. The text must still match a run without preserveNewlines.
  if ((options.keepProtected || options.safe) && protectedBlock.test(input)) {
    if (nestedLanguages.includes(language ?? '')) return;
    const compact = { ...options, preserveNewlines: false };
    assert.equal(withoutSpace(run(input, options)), withoutSpace(expected(input, compact)), label);
  } else if (options.preserveNewlines && input.includes('\r')) {
    // 2.x turned the CRLF line breaks of a removed comment into LF.
    const lf = (output: string) => output.replaceAll('\r', '');
    assert.equal(lf(run(input, options)), lf(expected(input, options)), label);
  } else {
    assert.equal(run(input, options), expected(input, options), label);
  }
}
