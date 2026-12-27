import assert from 'node:assert/strict';
import { it } from 'vitest';
import strip from '../../index.js';

it('keeps PHP attributes and ends line comments at CRLF, closing tags and EOF', () => {
  const input = '<?php\r\n#[Attr]\r\n$x = 1; // c\r\n# c ?>text<?php // last';
  assert.equal(strip(input, { language: 'php' }), '<?php\r\n#[Attr]\r\n$x = 1; \r\n?>text<?php ');
});

function examples(language: string, cases: string[][]) {
  for (const [input, expected] of cases) {
    it(`${language} keeps literal text in ${input}`, () => {
      assert.equal(strip(input, { language }), expected);
      assert.equal(strip(input, { language, keepProtected: true }), expected);
    });
  }
}

for (const language of ['c', 'cpp']) {
  examples(language, [
    [`case'"': x("//"); // c`, `case'"': x("//"); `],
    [`u8'"'; L'"'; x("//"); // c`, `u8'"'; L'"'; x("//"); `],
    [
      "0xFE'DC; 0x1.AB'CDp0; 1'000'000; 0.123'456; 1e+1'0; // c",
      "0xFE'DC; 0x1.AB'CDp0; 1'000'000; 0.123'456; 1e+1'0; ",
    ],
  ]);
}

examples('c', [
  ['"" "//" // c', '"" "//" '],
  ['L"/*" "\\\\" // c', 'L"/*" "\\\\" '],
  ['/* C:\\*/ int x;', ' int x;'],
]);
examples('cpp', [
  ['u8R"tag(" // keep)tag"; // c', 'u8R"tag(" // keep)tag"; '],
  ["1'000 // c", "1'000 "],
]);
examples('java', [['"""\n"// keep"\n""" // c', '"""\n"// keep"\n""" ']]);
examples('go', [
  ['//go:embed all:x/*\nvar x FS // c', '//go:embed all:x/*\nvar x FS '],
  ['`a\n/* keep */` // c', '`a\n/* keep */` '],
]);

function textNode(language: string, marker: string) {
  it(`${language} merges literal text without a quote match`, () => {
    const { nodes } = strip.parse('"x" ' + marker + ' c', { language, line: true, block: true });
    assert.deepEqual(
      nodes.map((n) => [n.type, n.value, n.match?.[0]]),
      [
        ['text', '"x" ', undefined],
        ['line', marker + ' c', marker + ' c'],
      ],
    );
  });
}
for (const language of ['c', 'cpp', 'java', 'go']) textNode(language, '//');
