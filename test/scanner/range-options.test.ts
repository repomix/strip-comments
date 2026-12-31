import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import release from 'strip-comments-release';
import { it } from 'vitest';
import strip from '../../index.js';

const newline = fc.constantFrom('\n', '\r', '\r\n', '\u2028', '\u2029');
const block = fc.constantFrom('/**/', '/*x*/', '/*!keep*/', '/**!doc*/');
const run = fc.tuple(block, fc.constantFrom('', ' ', '\t'), block).map((parts) => parts.join(''));
const gap = fc.constantFrom(['a+', '+b'], ['1', '.x'], ['.', '5'], ['a<', '!--b'], ['a<!', '--b'], ['x-', 'y']);

const fragment = fc.tuple(gap, run, newline, block).chain(([[left, right], blocks, br, next]) =>
  fc.constantFrom(
    left + blocks + right,
    'x=<A a-' + blocks + 'b/>',
    'a</**/!' + blocks + '--b',
    'return/*a' + br + 'b*/' + blocks + 'x',
    'a' + br + ' ' + blocks + br + 'b',
    'https://a' + br + blocks + 'x',
    'x = {} / 2 ' + next + blocks + br + '// end',
    // The middle block looks like JSX text until the opening brace.
    '/*<p>*/' + '/*u{*/' + next + '"</p>"',
  ),
);
const source = fc.array(fragment, { minLength: 1, maxLength: 4 }).map((parts) => parts.join(';\n'));
const keys = ['first', 'safe', 'keepProtected', 'line', 'block', 'preserveNewlines'];
const options = Array.from({ length: 2 ** keys.length }, (_, mask) =>
  Object.fromEntries(keys.map((key, bit) => [key, !!(mask & (1 << bit))])),
);

it.each(['javascript', 'jsx', 'typescript', 'tsx', 'vue', 'svelte'])(
  'matches all comment options at %s gaps',
  async (language) => {
    await fc.assert(
      fc.property(source, (code) => {
        const input =
          language === 'vue' || language === 'svelte' ? '<script>' + code + '</script><style>/*drop*/a</style>' : code;
        for (const flags of options) {
          const opts = { language, ...flags };
          assert.equal(strip(input, opts), release(input, opts));
          for (const method of ['line', 'block', 'first'] as const) {
            assert.equal(strip[method](input, opts), release[method](input, opts), method);
          }
        }
      }),
      { numRuns: Number(process.env.FC_NUM_RUNS ?? 16) },
    );
  },
);
