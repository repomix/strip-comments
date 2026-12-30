import assert from 'node:assert/strict';
import release from 'strip-comments-release';
import { it } from 'vitest';
import strip from '../../index.js';
import { scannerLanguages } from '../compat/results.mts';
import { modes } from '../support/release-inputs.mts';

// Cover every method and flag combination on a few comments per mode. The
// full release corpus is much larger and includes deliberate syntax changes.
it.each([...modes()])('matches the release on comment options in $name', ({ name, rules, options }) => {
  // Use the 2.x scanner for the new scanner defaults. CRLF stays in both modes.
  const language = scannerLanguages.includes(name) ? 'js-scanner' : options.language;
  for (const [open, close] of rules.comments) {
    const input = `\r\n${open}!a${close}\r\n${open}b${close}\r\n${open}c${close}`;
    for (const preserveNewlines of [false, true]) {
      for (const keepProtected of [false, true]) {
        for (const safe of [false, true]) {
          const opts = { ...options, preserveNewlines, keepProtected, safe };
          const before = { ...opts, language };
          assert.equal(strip(input, opts), release(input, before));
          for (const method of ['line', 'block', 'first'] as const) {
            assert.equal(strip[method](input, opts), release[method](input, before), method);
          }
        }
      }
    }
  }
});

it.each(['rust', 'scala'])('handles nested comments in a protected %s block', (language) => {
  const options = { language, safe: true };
  const input = 'a/*! x/*nested*/y */b/* last */c';
  assert.equal(strip.first(input, options), 'a/*! x y */b/* last */c');
  assert.equal(strip.block(input, options), 'a/*! x y */b c');
  const preserve = { ...options, preserveNewlines: true };
  assert.equal(strip.first(input, preserve), 'a/*! x/*nested*/y */b c');
  assert.equal(strip.block(input, preserve), language === 'rust' ? 'a b c' : 'a/*! x y */b c');
});
