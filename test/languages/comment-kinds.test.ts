import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { it } from 'vitest';
import strip from '../../index.js';
import { Kind } from '../../src/lib/comments.ts';
import { emit, layout } from '../../src/lib/regex/emit.ts';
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

const changedReaders = new Set([
  'ada',
  'apl',
  'applescript',
  'pascal',
  'ocaml',
  'shebang',
  'hashbang',
  'html',
  'xml',
  'vue',
  'svelte',
]);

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
        if (options.language === 'ruby') {
          // 3.1.0 treats some literal hashes as comments. Apply the selected
          // ranges directly, including the line break after standalone docs.
          let expected = '';
          let pos = 0;
          for (const { start, end, type } of all) {
            if (type !== kind) continue;
            expected += input.slice(pos, start);
            pos = end;
            if (preserveNewlines) expected += input.slice(start, end).replace(/[^\r\n]/g, '');
            else if (kind === 'block' && !/\\[ \t]*\r?\n$/.test(input.slice(0, start))) {
              pos += /^[ \t]*(?:\r\n?|\n|$)/.exec(input.slice(end))?.[0].length ?? 0;
            }
          }
          assert.equal(strip[kind](input, flags), expected + input.slice(pos));
        } else if (changedReaders.has(mode.name)) {
          // 3.1.0 can mistake literal contents for comments. Select the
          // requested kind from the unfiltered ranges before writing gaps.
          const ranges = all
            .filter(({ type }) => type === kind)
            .flatMap(({ start, end }) => [kind === 'line' ? Kind.Line : Kind.Block, start, end]);
          assert.equal(strip[kind](input, flags), emit(input, ranges, {}, layout(flags)));
        } else compareOutput(strip, kind, input, flags);
      }
    }),
  );
});
