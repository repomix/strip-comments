import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { it } from 'vitest';
import strip from '../../index.js';
import { compareOutput } from '../compat/compare.mts';
import { comments } from '../support/comments.mts';
import { fragments, modes } from '../support/release-inputs.mts';

it.each([
  ['javascript', '/* // */run()', '/* // */run()', 'run()'],
  ['javascript', '/*a*///b', '/*a*/', '//b'],
  ['javascript', '// /*\nrun()', '\nrun()', '// /*\nrun()'],
  ['javascript', '/* // unfinished', '/* // unfinished', '/* // unfinished'],
  ['javascript', '/* " */"//"// end', '/* " */"//"', '"//"// end'],
  ['javascript', '/* // */const x = /[//]/;// end', '/* // */const x = /[//]/;', 'const x = /[//]/;// end'],
  ['rust', '/* a /* // */ b */x// c', '/* a /* // */ b */x', 'x// c'],
  ['python', '"""# doc"""\nx = "# data" # c', '"""# doc"""\nx = "# data" ', 'x = "# data" # c'],
  ['ruby', '=begin\n# doc\n=end\nx # c', '=begin\n# doc\n=end\nx ', 'x # c'],
])('selects comments in %s in %j', (language, input, line, block) => {
  assert.equal(strip.line(input, { language }), line);
  assert.equal(strip.block(input, { language }), block);
});

it.each([...modes()])('reports disjoint ranges and matches line and block output in $name', async (mode) => {
  const { options } = mode;
  await fc.assert(
    fc.property(fragments(mode), fc.boolean(), (input, preserveNewlines) => {
      const all = comments(input, options);
      let last = 0;
      for (const { start, end } of all) {
        assert.ok(last <= start && start < end && end <= input.length);
        last = end;
      }
      for (const kind of ['line', 'block'] as const) {
        const flags = { ...options, [kind]: true, preserveNewlines };
        if (options.language === 'sql' && input.includes('/*')) {
          // The release has no SQL blocks. Check the selected ranges directly.
          let expected = '';
          let pos = 0;
          for (const [i, { type, start, end }] of all.entries()) {
            if (type !== kind) continue;
            expected += input.slice(pos, start);
            const breaks = input.slice(start, end).replace(/[^\r\n]/g, '');
            if (breaks) expected += breaks;
            else if (
              kind === 'block' &&
              !(all[i + 1]?.start === end && all[i + 1].type === 'block') &&
              /[^\s(),;]$/.test(expected) &&
              end < input.length &&
              /[^\s(),;]/.test(input[end])
            )
              expected += ' ';
            pos = end;
          }
          assert.equal(strip[kind](input, { ...flags, preserveNewlines: true }), expected + input.slice(pos));
        } else compareOutput(strip, kind, input, flags);
      }
    }),
  );
});
