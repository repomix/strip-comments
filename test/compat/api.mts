import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { addedLanguages, entryPoint, languages, profiles } from './results.mts';

const entry = entryPoint();
const { default: strip }: { default: typeof import('../../index.js') } = await import(entry.href);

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

test('parse preserves own key order and omits absent fields', () => {
  const tree = strip.parse(input, { line: true, block: true });
  const [text, block, , line] = tree.nodes;
  assert.deepEqual(Reflect.ownKeys(tree), ['type', 'newline', 'nodes']);
  assert.deepEqual(Reflect.ownKeys(block), ['type', 'newline', 'nodes']);
  assert.deepEqual(Reflect.ownKeys(text), ['type', 'value', 'newline']);
  assert.deepEqual(Reflect.ownKeys(line), ['type', 'value', 'match', 'newline']);
});

test('invalid arguments preserve error classes and messages', () => {
  for (const fn of [strip, ...(Object.values(strip) as (typeof strip.block)[])]) {
    assert.throws(() => fn(42 as unknown as string), {
      constructor: TypeError,
      message: 'Expected input to be a string',
    });
    assert.throws(() => fn(input, { language: 'typescript' }), {
      constructor: Error,
      message: 'Language "typescript" is not supported by strip-comments',
    });
    assert.throws(() => fn(input, { language: 42 as unknown as string }), {
      constructor: TypeError,
      message: '(options.language || "javascript").toLowerCase is not a function',
    });
  }
  assert.throws(() => strip.parse(input, null as unknown as import('../../index.js').StripOptions), {
    constructor: TypeError,
    message: "Cannot read properties of null (reading 'language')",
  });
});

test('the language table has exactly the published names and shared profiles', async () => {
  // The registry is internal. Resolve it relative to the candidate, including unpacked packages.
  const nested = new URL('./lib/languages.js', entry);
  const registry: { default?: Record<string, unknown> } & Record<string, unknown> = await import(
    (existsSync(nested) ? nested : new URL('./languages.js', entry)).href
  );
  const table: Record<string, unknown> = registry.default ?? registry;
  assert.deepEqual(Object.keys(table), languages);
  const covered = Object.entries(profiles).flatMap(([name, aliases]) => [name, ...aliases]);
  assert.deepEqual(covered.sort(), [...languages].sort());
  assert.equal(new Set(Object.values(table)).size, Object.keys(profiles).length);
  for (const [name, aliases] of Object.entries(profiles)) {
    for (const alias of aliases) assert.equal(table[alias], table[name], alias);
  }
});

test('every published file offers the same named imports as 2.6.0', async () => {
  const files = ['index.js', 'lib/Node.js', 'lib/compile.js', 'lib/languages.js', 'lib/parse.js', 'lib/scanner.js'];
  const baseline = import.meta.resolve('strip-comments-baseline/index.js');
  for (const file of files) {
    const expected = Object.keys(await import(new URL(file, baseline).href));
    if (file === 'lib/languages.js') expected.push(...addedLanguages);
    assert.deepEqual(Object.keys(await import(new URL(file, entry).href)), expected.sort(), file);
  }
});

const scanner = { language: 'js-scanner' };
const nodes = (tree: ReturnType<typeof strip.parse>) => tree.nodes.map((node) => [node.type, node.value]);

test('strip forces both kinds while block and line honor the other flag', () => {
  assert.equal(strip('a // b', { line: false }), 'a ');
  assert.equal(strip.block('a // b', { line: true }), 'a ');
  assert.equal(strip.line('a /* b */', { block: true }), 'a ');
  assert.deepEqual(nodes(strip.parse('a /* b */', { ...scanner, line: true })), [['text', 'a /* b */']]);
});

test('omitted parse options and null strip options are accepted', () => {
  assert.deepEqual(nodes(strip.parse('a // b')), [['text', 'a // b']]);
  assert.equal(strip('a // b', null as unknown as import('../../index.js').StripOptions), 'a ');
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
  assert.equal(child.status, 0, child.stderr || (child.signal as string));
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
    assert.equal(strip('/*! a */', { ...mode, keepProtected: 1 as unknown as boolean }), '');
    assert.equal(
      strip('/*\n\n*/', { ...mode, preserveNewlines: 1 as unknown as boolean }),
      mode === scanner ? '\n' : '',
    );
    assert.equal(strip('//a\n//b', { ...mode, first: 1 as unknown as boolean }), '\n//b');
    assert.equal(strip('/*a*//*b*/', { ...mode, first: 1 as unknown as boolean }), '/*b*/');
  }
  assert.equal(strip('<a>//b</a>', { ...scanner, jsx: 0 as unknown as boolean }), '<a>//b</a>');
});
