import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { it } from 'vitest';
import strip, { type Block, type Node } from '../../index.js';
import { compile } from '../../src/lib/compile.ts';
import { parse } from '../../src/lib/parse.ts';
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

function text(node: Node | Block): string {
  return 'nodes' in node ? node.nodes.map(text).join('') : (node.value ?? '');
}

// Compare positions as well as values, since identical markers can occur in different contexts.
function comments(tree: Block) {
  let offset = 0;
  const ranges = [];
  for (const node of tree.nodes) {
    const start = offset;
    offset += text(node).length;
    if (node.type === 'line' || node.type === 'block') ranges.push({ type: node.type, start, end: offset });
  }
  return ranges;
}

it.each([...modes()])('selects the same ranges as the full scan in $name', async (mode) => {
  const { options } = mode;
  await fc.assert(
    fc.property(fragments(mode), fc.boolean(), (input, preserveNewlines) => {
      const all = comments(strip.parse(input, { ...options, line: true, block: true }));
      for (const kind of ['line', 'block'] as const) {
        const flags = { ...options, [kind]: true, preserveNewlines };
        const tree = parse(input, flags);
        assert.equal(text(tree), input);
        assert.deepEqual(
          comments(tree),
          all.filter(({ type }) => type === kind),
        );
        assert.equal(strip[kind](input, flags), compile(tree, flags));
      }
    }),
  );
});
