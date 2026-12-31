import assert from 'node:assert/strict';
import release from 'strip-comments-release';
import type strip from '../../index.js';
import { explicitSyntax, type Method } from './results.mts';

export function compareOutput(candidate: typeof strip, method: Method, input: string, options: strip.StripOptions) {
  const language = options.language?.toLowerCase() ?? 'javascript';
  const run = method === 'strip' ? candidate : candidate[method];
  const published = method === 'strip' ? release : release[method];
  const label = language + ' ' + method;
  const output = published(input, options);
  assert.equal(run(input, options), output, label);

  const syntax = explicitSyntax(options);
  if (syntax) assert.equal(run(input, syntax), output, label);
  if (!options.preserveNewlines) {
    const preserve = { ...options, preserveNewlines: true };
    assert.equal(run(input, preserve), published(input, preserve), label);
  }
}
