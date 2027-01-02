import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { it } from 'vitest';
import strip from '../../index.js';
import { read } from '../support/read.mts';

const options = { language: 'hcl' };

it('strips hcl comments', () => {
  assert.equal(strip(read('languages/fixtures/hcl.txt'), options), read('expected/other/hcl.txt'));
});

it('keeps protected comments', () => {
  const code = '  #! license\n';
  assert.equal(strip(code + '# remove', { ...options, safe: true }), code);
});

it.each([
  '"${ f("${ "#inner" }") } // text"',
  '"${ {x = "}"} /* " } */.x } # text"',
  '"${ [ # " }\n1] } # text"',
  '"${ [ // " }\n1] } # text"',
  '"%{ if a == "#" } /* text */ %{ endif }"',
  '"$${ %%{ # text"',
  '<<EOF\n# data\n// keep\nEOF\n',
  '<<A \n# $${ %%{\nA\n',
  '<<-END\r\nENDx\r\n# data\r\n  END\r\n',
  '<<OUT\n${ <<IN\nOUT\n# inner\nIN\n}\n# outer\nOUT\n',
  '<<OUT\n%{ if <<IN\nOUT\n# inner\nIN\n}\n# outer\nOUT\n',
])('keeps %s', (code) => {
  assert.equal(strip(code + '// c', options), code);
});

it('keeps the rest of an unfinished heredoc', () => {
  const code = 'x = <<END\n${a}\nENDx\n# data\n';
  assert.equal(strip(code, options), code);
});

it('keeps disabled comment kinds opaque', () => {
  const block = '/* # text\n// text */';
  const line = '// /*';
  assert.equal(strip.line(block + line, options), block);
  assert.equal(strip.block(line + '\n' + block, options), line + '\n');
  assert.equal(
    strip('/*!keep*/ //!keep', { ...options, keepProtected: true, preserveNewlines: true }),
    '/*!keep*/ //!keep',
  );
});

it('scans nested templates in linear time', () => {
  const code = '"${'.repeat(30000) + '"# text"' + '}"'.repeat(30000);
  assert.equal(strip(code + '# c', options), code);
});

it('keeps hashes in heredocs', async () => {
  await fc.assert(
    fc.property(fc.stringMatching(/^[a-z#/* ]*$/), (s) => {
      const code = `<<END\n#${s}\nEND\n`;
      assert.equal(strip(code + '# c', options), code);
    }),
  );
});

it('does not rescan a run of heredoc openers', () => {
  const code = '<'.repeat(60000) + ' ';
  assert.equal(strip(code + '# c', options), code);
});
