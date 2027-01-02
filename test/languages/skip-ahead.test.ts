import assert from 'node:assert/strict';
import { it } from 'vitest';
import strip from '../../index.js';
import { profile } from '../../src/lib/regex/profile.ts';
import { skipString } from '../../src/lib/regex/strings.ts';
import { tokenize } from '../../src/lib/regex/tokens.ts';
import { checkRepeated } from '../support/growth.mts';
import { modes } from '../support/release-inputs.mts';

it('bounds each token search even with a long suffix', () => {
  const options = { language: 'c' };
  const c = profile(options);
  assert.ok(c);
  const unit = 'a'.repeat(64);
  checkRepeated(options, unit, '', (input) => {
    // Isolate the tokenizer from the cost of finding the last marker.
    for (let i = 0; i < input.length; i += unit.length) tokenize(input, c, unit.length);
  });
});

it('stops at every delimiter the literal loop handles', () => {
  for (const { name, options, rules } of modes()) {
    const p = profile(options);
    if (!p?.strings) continue;
    const table = p.strings;
    const samples = Object.values(rules.groups)
      .flat()
      .map((form) => (typeof form === 'string' ? form : form[0]));
    samples.push("q'Ω");
    for (const entry of Object.values(table).flat()) {
      if (typeof entry === 'function') continue; // Complete literals do not use the stop mask.
      const [open, rule] = entry;
      const literals = [];
      if (typeof rule !== 'function') literals.push(rule);
      else {
        for (const input of samples) {
          for (let pos = 0; pos < input.length; pos++) {
            open.lastIndex = pos;
            const match = open.exec(input);
            if (match) literals.push(rule(match));
          }
        }
        assert.ok(literals.some(Boolean), name + ' needs an example for ' + open);
      }
      for (const literal of literals) {
        if (!literal?.close || literal.heredoc) continue;
        // Enter this rule directly, including ones shadowed by earlier openers.
        const previous = table['@'];
        table['@'] = [[/@/y, literal]];
        try {
          skipString('@x', 0, table, p);
        } finally {
          if (previous) table['@'] = previous;
          else delete table['@'];
        }
        const stops = [literal.close, literal.escapePrefix, literal.hole];
        if (!literal.multiline) stops.push('\n');
        if (literal.close === '/$') stops.push('$');
        if (name === 'hcl' && literal.hole) stops.push('%');
        for (const ch of stops) {
          if (!ch) continue;
          const bit = 1 << ch.charCodeAt(0);
          assert.ok(literal.stops && literal.stops & bit, name + ' ' + open + ' missed ' + JSON.stringify(ch));
        }
      }
    }
  }
});

it('distinguishes non-ASCII delimiters from mask collisions', () => {
  assert.equal(strip('x ] ⍝ drop', { language: 'apl' }), 'x ] ');
  assert.equal(strip('x = %QΩa) # keepΩ # drop', { language: 'ruby' }), 'x = %QΩa) # keepΩ ');
  assert.equal(strip("q'Ωa)' -- keepΩ' -- drop", { language: 'sql' }), "q'Ωa)' -- keepΩ' ");
});
