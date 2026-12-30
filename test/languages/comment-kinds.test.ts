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
  ['js-scanner', '/* // */const x = /[//]/;// end', '/* // */const x = /[//]/;', 'const x = /[//]/;// end'],
  ['rust', '/* a /* // */ b */x// c', '/* a /* // */ b */x', 'x// c'],
  ['python', '"""# doc"""\nx = "# data" # c', '"""# doc"""\nx = "# data" ', '\nx = "# data" # c'],
  ['ruby', '=begin\n# doc\n=end\nx # c', '=begin\n# doc\n=end\nx ', '\nx # c'],
])('selects comments in %s in %j', (language, input, line, block) => {
  assert.equal(strip.line(input, { language }), line);
  assert.equal(strip.block(input, { language }), block);
});

it.each([...modes()])('selects the same ranges as the full scan in $name', async (mode) => {
  const { options } = mode;
  await fc.assert(
    fc.property(fragments(mode), fc.boolean(), (input, preserveNewlines) => {
      const all = comments(input, { ...options, line: true, block: true });
      let last = 0;
      for (const { start, end } of all) {
        assert.ok(last <= start && start < end && end <= input.length);
        last = end;
      }
      for (const kind of ['line', 'block'] as const) {
        const flags = { ...options, [kind]: true, preserveNewlines };
        assert.deepEqual(
          comments(input, flags),
          all.filter(({ type }) => type === kind),
        );
        compareOutput(strip, kind, input, flags, false);
      }
    }),
  );
});
