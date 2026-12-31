import assert from 'node:assert/strict';
import release from 'strip-comments-release';
import { it } from 'vitest';
import strip from '../../index.js';
import { releaseNames, scannerLanguages } from '../compat/results.mts';
import { modes } from '../support/release-inputs.mts';

// Cover every method and flag combination on a few comments per mode. The
// full release corpus is much larger and includes deliberate syntax changes.
it.each([...modes()])('matches the release on comment options in $name', ({ name, rules, options }) => {
  // Use the 2.x scanner for the new scanner defaults. CRLF stays in both modes.
  const language = scannerLanguages.includes(options.language ?? '')
    ? 'js-scanner'
    : (releaseNames[name] ?? options.language);
  for (const [open, close] of rules.comments) {
    const protect = `${open}!a${close}`;
    const input = `\r\n${protect}\r\n${open}b${close}\r\n${open}c${close}`;
    const isProtected = release(`\n${protect}`, { ...options, language, safe: true }) === `\n${protect}`;
    for (const preserveNewlines of [false, true]) {
      for (const keepProtected of [false, true]) {
        for (const safe of [false, true]) {
          const opts = { ...options, preserveNewlines, keepProtected, safe };
          const before = { ...opts, language };
          // 2.x removed protected blocks with preserveNewlines. Hide them from it.
          const hide = isProtected && preserveNewlines && (keepProtected || safe);
          const source = hide ? input.replace(protect, 'keep') : input;
          const show = (output: string) => (hide ? output.replace('keep', protect) : output);
          // Blocks alone on their lines now go with those lines.
          const text = (output: string) => (preserveNewlines ? output : output.replace(/[\r\n]/g, ''));
          assert.equal(text(strip(input, opts)), text(show(release(source, before))));
          for (const method of ['line', 'block', 'first'] as const) {
            assert.equal(text(strip[method](input, opts)), text(show(release[method](source, before))), method);
          }
        }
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
