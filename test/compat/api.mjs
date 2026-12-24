import assert from 'node:assert/strict';
import test from 'node:test';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { entryPoint, languages, profiles } from './results.mjs';

const entry = entryPoint();
const { default: strip } = await import(entry);

const input = 'a/* block */b// line';

test('exports a callable with four enumerable methods in order', () => {
  assert.equal(typeof strip, 'function');
  assert.equal(strip.name, '');
  assert.deepEqual(Object.keys(strip), ['block', 'line', 'first', 'parse']);
  for (const method of Object.values(strip)) assert.equal(typeof method, 'function');
});

test('inherited language names leave the input intact', () => {
  for (const language of ['constructor', '__proto__']) assert.equal(strip(input, { language }), input);
});

test('language lookup ignores case and retains the typscript alias', () => {
  assert.equal(strip(input, { language: 'JS-Scanner' }), 'a b');
  assert.equal(strip(input, { language: 'typscript' }), 'ab');
});

test('parse requires an explicit line or block flag to recognize comments', () => {
  for (const language of ['javascript', 'js-scanner']) {
    const tree = strip.parse(input, { language });
    assert.deepEqual(
      tree.nodes.map((node) => [node.type, node.value]),
      [['text', input]],
    );
  }
});

test('invalid arguments preserve error classes and messages', () => {
  for (const fn of [strip, ...Object.values(strip)]) {
    assert.throws(() => fn(42), { constructor: TypeError, message: 'Expected input to be a string' });
    assert.throws(() => fn(input, { language: 'typescript' }), {
      constructor: Error,
      message: 'Language "typescript" is not supported by strip-comments',
    });
    assert.throws(() => fn(input, { language: 42 }), {
      constructor: TypeError,
      message: '(options.language || "javascript").toLowerCase is not a function',
    });
  }
  assert.throws(() => strip.parse(input, null), {
    constructor: TypeError,
    message: "Cannot read properties of null (reading 'language')",
  });
});

test('the language table has exactly the published names and shared profiles', async () => {
  // The registry is internal. Resolve it relative to the candidate, including unpacked packages.
  const nested = new URL('./lib/languages.js', entry);
  const registry = await import(existsSync(nested) ? nested : new URL('./languages.js', entry));
  const table = registry.default ?? registry;
  assert.deepEqual(Object.keys(table).sort(), [...languages].sort());
  const covered = Object.entries(profiles).flatMap(([name, aliases]) => [name, ...aliases]);
  assert.deepEqual(covered.sort(), [...languages].sort());
  assert.equal(new Set(Object.values(table)).size, Object.keys(profiles).length);
  for (const [name, aliases] of Object.entries(profiles)) {
    for (const alias of aliases) assert.equal(table[alias], table[name], alias);
  }
});

const scanner = { language: 'js-scanner' };
const nodes = (tree) => tree.nodes.map((node) => [node.type, node.value]);

test('strip forces both kinds while block and line honor the other flag', () => {
  assert.equal(strip('a // b', { line: false }), 'a ');
  assert.equal(strip.block('a // b', { line: true }), 'a ');
  assert.equal(strip.line('a /* b */', { block: true }), 'a ');
  assert.deepEqual(nodes(strip.parse('a /* b */', { ...scanner, line: true })), [['text', 'a /* b */']]);
});

test('omitted parse options and null strip options are accepted', () => {
  assert.deepEqual(nodes(strip.parse('a // b')), [['text', 'a // b']]);
  assert.equal(strip('a // b', null), 'a ');
});

test('Python triple quotes preserve literals and terminate on unclosed strings', () => {
  // A broken delimiter search can loop and allocate until the process runs out of memory.
  const inputs = ['return """x // y"""\n# c\n', 'return """x', `'"""`, '\r"""'];
  const child = spawnSync(
    process.execPath,
    [
      '--max-old-space-size=48',
      '--input-type=module',
      '-e',
      `const { default: strip } = await import(process.argv[1]);
     const outputs = JSON.parse(process.argv[2]).map(input => strip(input, { language: 'python' }));
     process.stdout.write(JSON.stringify(outputs));`,
      entry.href,
      JSON.stringify(inputs),
    ],
    { timeout: 3000, killSignal: 'SIGKILL', encoding: 'utf8' },
  );
  assert.ifError(child.error);
  assert.equal(child.status, 0, child.stderr || child.signal);
  assert.deepEqual(JSON.parse(child.stdout), ['return """x // y"""\n\n', 'return """x', `'"""`, '\r']);
});

test('line terminators, Unicode spaces and BOM preserve scanner boundaries', () => {
  for (const end of ['\u2028', '\u2029']) {
    assert.equal(strip('// a' + end + 'b'), end + 'b');
    assert.equal(strip('// a' + end + 'b', scanner), end + 'b');
  }
  for (const space of ['\u202f', '\u205f']) {
    const source = 'a =' + space + '/[//]/';
    assert.equal(strip(source, scanner), source);
  }
  assert.equal(strip('\ufeff/[/*]/ /* c */', scanner), '\ufeff/[/*]/ ');
});

test('legacy quote and newline patterns retain their exact boundaries', () => {
  assert.equal(strip("'\x01//' b"), "'\x01");
  assert.equal(strip("_'//'"), "_'");
  assert.deepEqual(nodes(strip.parse('\r\r\n', { line: true, block: true })), [['newline', '\r\r\n']]);
});

test('incomplete programs retain mode-specific slash handling', () => {
  assert.equal(strip('<g>(//', { ...scanner, jsx: true, typescript: false }), '<g>(//');
  assert.equal(strip(')/ /**/', { ...scanner, jsx: false, typescript: false }), ')/ ');
});

test('non-boolean options retain their individual coercion rules', () => {
  for (const mode of [{}, scanner]) {
    assert.equal(strip('/*! a */', { ...mode, keepProtected: 1 }), '');
    assert.equal(strip('/*\n\n*/', { ...mode, preserveNewlines: 1 }), mode === scanner ? '\n' : '');
    assert.equal(strip('//a\n//b', { ...mode, first: 1 }), '\n//b');
    assert.equal(strip('/*a*//*b*/', { ...mode, first: 1 }), '/*b*/');
  }
  assert.equal(strip('<a>//b</a>', { ...scanner, jsx: 0 }), '<a>//b</a>');
});
