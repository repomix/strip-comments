// biome-ignore lint/style/useNodejsImportProtocol: Node 10 cannot require node:assert.
const assert = require('assert');
const strip = require('@repomix/strip-comments');
const nodes = require('@repomix/strip-comments/lib/Node');
const compile = require('@repomix/strip-comments/lib/compile');
const languages = require('@repomix/strip-comments/lib/languages');
const parse = require('@repomix/strip-comments/lib/parse');
const scanner = require('@repomix/strip-comments/lib/scanner');

for (const entry of [strip, nodes, compile, languages, parse, scanner]) {
  assert.strictEqual('__esModule' in entry, false);
}
assert.strictEqual(typeof strip, 'function');
assert.strictEqual(strip.name, '');
assert.deepStrictEqual(Object.keys(strip), ['block', 'line', 'first', 'parse']);
assert.strictEqual(strip.parse, parse);
assert.deepStrictEqual(Object.keys(nodes), ['Node', 'Block']);
assert.deepStrictEqual(Object.keys(scanner), ['scanComments', 'parseScanner', 'stripScanner']);
assert.strictEqual(languages.js, languages.javascript);

const input = 'a/* block */b// line';
assert.strictEqual(strip(input), 'ab');
const options = { language: 'js-scanner', block: true, line: true };
const tree = parse(input, options);
assert.ok(tree instanceof nodes.Block);
assert.strictEqual(compile(tree, options), 'a b');
assert.strictEqual(strip(input, options), 'a b');

// Consumers may register additional patterns on the exported object.
languages.custom = { LINE_REGEX: /^@.*/, BLOCK_OPEN_REGEX: /^</, BLOCK_CLOSE_REGEX: /^>/ };
assert.strictEqual(strip('a<b>c@d', { language: 'CUSTOM' }), 'ac');
assert.strictEqual(strip.first('a<b\nc>d<e>@f', { language: 'CUSTOM', preserveNewlines: true }), 'a\nd<e>@f');
