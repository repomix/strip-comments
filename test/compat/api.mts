import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { entryPoint, scannerLanguages } from './results.mts';

const entry = entryPoint();
const { default: strip }: { default: typeof import('../../index.js').default } = await import(entry.href);

const input = 'a/* block */b// line';

test('exports a callable with three enumerable methods in order', () => {
  assert.equal(typeof strip, 'function');
  assert.equal(strip.name, '');
  assert.deepEqual(Object.keys(strip), ['block', 'line', 'first']);
  for (const method of Object.values(strip)) assert.equal(typeof method, 'function');
});

test('inherited language names are not supported', () => {
  for (const language of ['constructor', '__proto__']) assert.throws(() => strip(input, { language }), /not supported/);
});

test('language lookup ignores case', () => {
  for (const language of scannerLanguages) {
    assert.equal(strip(input, { language: language.toUpperCase() }), 'a b', language);
  }
});

test('invalid arguments preserve error classes and messages', () => {
  for (const fn of [strip, ...(Object.values(strip) as (typeof strip.block)[])]) {
    assert.throws(() => fn(42 as unknown as string), {
      constructor: TypeError,
      message: 'Expected input to be a string',
    });
    for (const language of ['typscript', 'js-scanner']) {
      assert.throws(() => fn(input, { language }), {
        constructor: Error,
        message: `Language "${language}" is not supported by strip-comments`,
      });
    }
    assert.throws(() => fn(input, { language: 42 as unknown as string }), {
      constructor: TypeError,
      message: 'Expected options.language to be a string',
    });
  }
});

test('import and require return the same function', () => {
  const require = createRequire(import.meta.url);
  assert.equal(require(fileURLToPath(entry)), strip);
});

const scanner = { language: 'javascript', typescript: false };

test('strip forces both kinds while block and line honor the other flag', () => {
  assert.equal(strip('a // b', { line: false }), 'a ');
  assert.equal(strip.block('a // b', { line: true }), 'a ');
  assert.equal(strip.line('a /* b */', { block: true }), 'a ');
  assert.equal(strip.line('a /* b */', scanner), 'a /* b */');
});

test('null strip options are accepted', () => {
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

test('Ada comments start outside strings and stop before carriage returns', () => {
  const ada = { language: 'ada' };
  assert.equal(strip.line('-- c\r\r\n', ada), '\r\r\n');
  assert.equal(strip("'\x01--' b", ada), "'\x01");
  assert.equal(strip("_'--'", ada), "_'");
});

test('incomplete programs retain mode-specific slash handling', () => {
  assert.equal(strip('<g>(//', { ...scanner, jsx: true, typescript: false }), '<g>(//');
  assert.equal(strip(')/ /**/', { ...scanner, jsx: false, typescript: false }), ')/ ');
});

test('non-boolean options retain their individual coercion rules', () => {
  for (const mode of [{}, scanner]) {
    assert.equal(strip('/*! a */', { ...mode, keepProtected: 1 as unknown as boolean }), '');
    assert.equal(strip('/*\n\n*/', { ...mode, preserveNewlines: 1 as unknown as boolean }), '');
    assert.equal(strip('//a\n//b', { ...mode, first: 1 as unknown as boolean }), '\n//b');
    assert.equal(strip('/*a*//*b*/', { ...mode, first: 1 as unknown as boolean }), '/*b*/');
  }
  assert.equal(strip('<a>//b</a>', { ...scanner, jsx: 0 as unknown as boolean }), '<a>//b</a>');
});
