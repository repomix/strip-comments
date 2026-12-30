import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { it } from 'vitest';
import strip from '../../index.js';
import { modes } from '../support/release-inputs.mts';

const require = createRequire(import.meta.url);
const { profile }: typeof import('../../src/lib/regex/profile') = require('../../lib/regex/profile.js');
const { skipString }: typeof import('../../src/lib/regex/strings') = require('../../lib/regex/strings.js');

it('stops at every delimiter the literal loop handles', () => {
  for (const { name, options, rules } of modes()) {
    const p = profile(options);
    if (!p?.strings) continue;
    const table = p.strings;
    const samples = Object.values(rules.groups)
      .flat()
      .map((form) => (typeof form === 'string' ? form : form[0]));
    samples.push('= /a/x', '\n  /\n  x/x', '%QΩ', "q'Ω");
    for (const [open, rule] of Object.values(table).flat()) {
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
        const stops = [literal.close, literal.nest, literal.escapePrefix, literal.hole];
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
