import assert from 'node:assert/strict';
import release from 'strip-comments-release';
import { it } from 'vitest';
import strip from '../../index.js';
import { modes } from '../support/release-inputs.mts';

// Exercise the default comment kinds as well as every explicit combination.
function* commentOptions() {
  for (const preserveNewlines of [false, true]) {
    for (const keepProtected of [false, true]) {
      for (const safe of [false, true]) {
        const flags = { preserveNewlines, keepProtected, safe };
        yield flags;
        for (const line of [false, true]) {
          for (const block of [false, true]) yield { ...flags, line, block };
        }
      }
    }
  }
}

it.each([...modes()])('matches the release on comment options in $name', ({ rules, options }) => {
  for (const [open, close] of rules.comments) {
    const input = `\r\n${open}!a${close}\r\n${open}b${close}\r\n${open}c${close}`;
    for (const flags of commentOptions()) {
      const opts = { ...options, ...flags };
      assert.equal(strip(input, opts), release(input, opts));
      for (const method of ['line', 'block', 'first'] as const) {
        assert.equal(strip[method](input, opts), release[method](input, opts), method);
      }
    }
  }
});

it.each(['rust', 'scala'])('keeps the comments nested in a protected %s block', (language) => {
  const input = 'a/*! x/*nested*/y */b/* last */c';
  for (const preserveNewlines of [false, true]) {
    const options = { language, safe: true, preserveNewlines };
    assert.equal(strip.first(input, options), 'a/*! x/*nested*/y */b c');
    assert.equal(strip.block(input, options), 'a/*! x/*nested*/y */b c');
  }
});
