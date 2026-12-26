import assert from 'node:assert';
import { describe, it } from 'vitest';
import strip from '../index.js';
import type { ScannerTree } from '../lib/scanner.js';
import { scanComments } from '../lib/scanner.js';

const examples = [
  ['ts', "x as T<(x:T)=>x is (A|B)> / 2; 'a/b//c'; f();"],
  ['ts', 'x as T<{[K in (A|B)]:V}> / 2; "a/b//c"; run()'],
  ['ts', 'x as T<{[K in A as (K)]:V}> / 2; "a/b//c"; run()'],
  ['ts', 'x as T<{p:typeof obj. in\nm():T}> / 2; "a/b//c"; run()'],
  ['tsx', 'a < (()=>{return <x>//keep</x>\n}) > b;'],
  ['ts', 'a<(f)()> /[//]/; run()'],
  ['ts', 'a<(x?y:z)> /[//]/; run()'],
  ['ts', 'a<obj.new()> /[//]/; run()'],
  ['ts', 'a<{v:x instanceof y}> /[//]/; run()'],
  ['ts', 'x as T<{v:"ok"\nm():T}> / 2; \'a/b//c\'; f()'],
  ['ts', 'a<typeof(x)> /[//]/; run()'],
  ['ts', 'a<{v:is()}> /[//]/; run()'],
  ['js', 'export {x as await, y} from "m"; await /[//]/; run()'],
  ['tsx', 'a < b ? ()=>{return <x>/*keep*/</x>} : c > d'],
  ['js', "await / 2; 'a/g//b\u2028';run()"],
  ['js', 'globalThis.await=4; const n=await / 2; "a/b//c"; run()'],
  ['ts', 'a < x as T > /[//]/; run()'],
  ['tsx', 'a<b> <p>/*keep*/</p>; run()'],
  ['ts', 'foo<await, X>(); await /[//]/; run()'],
  ['tsx', 'async function Page(): Promise<JSX.Element> { return <p>https://example.org</p>; }'],
  ['ts', 'interface T {await;} await /[//]/; run()'],
  ['ts', 'a < this.x > /[//]/; run()'],
  ['ts', 'a < [,,] > /[//]/; run()'],
  ['ts', 'declare function f(await: number):void; await /[//]/; run()'],
  ['ts', 'declare const await: number; await /[//]/; run()'],
  ['ts', 'x as T | void / 2; "a/b//c"; run()'],
  ['ts', 'async function f(){const fn = x as () => void\nawait /[//]/; run()}'],
  ['tsx', 'async function f(){const fn = x as () => void\nreturn <p>https://foo</p>}'],
  ['ts', 'x as number < typeof /[//]/ > 1; run()'],
  ['ts', 'const invalid = n as number < 0 || paths.filter(p => { return /[//]/.test(p) }).length > 0;'],
  ['ts', 'let x: {}\n/[//]/.test(x)'],
  ['ts', 'x as A.extends ? /[//]/ : false'],
  ['ts', 'declare function f(): () => T\n/[//]/.test(x)'],
  ['tsx', 'let x: is\n<p>https://x</p>'],
  ['tsx', 'let x: T<() => {}>\n<p>https://x</p>'],
  ['tsx', 'declare function f(): () => T\n<p>https://x</p>'],
  ['ts', 'x as T\nis(typeof /[//]/)'],
  ['ts', 'x as T\nis(() => {return /[//]/})'],
  ['ts', 'x as infer\nabstract < typeof /[//]/ > 1;'],
  ['ts', 'function f(): () => T\n/[//]/.test(x)'],
  ['tsx', 'type X = is\n<p>https://x</p>'],
  ['ts', 'let x: T\nunique / 2; "a/b//c"; run()'],
];

// These need a different reading of more than one token.
const limits = [
  ['js', 'await <x> y; "</x>//";run()'],
  ['js', 'await / /g[//]/;run()'],
  ['tsx', 'x as () => {} < typeof /[//]/; run()'],
];

describe('js-scanner local safety check', () => {
  for (const [mode, input] of [...examples, ...limits]) {
    const test = limits.some(([, source]) => source === input) ? it.skip : it;
    test(`should keep ${mode} code: ${input}`, () => {
      const options = { language: 'js-scanner', jsx: mode !== 'ts', typescript: mode !== 'js' };
      assert.strictEqual(strip(input, options), input);
    });
  }

  for (const [input, comment] of [
    ['a / b // ratio', '// ratio'],
    ['(a + b) / 2 // half', '// half'],
    ['arr[0] / 2 /* x */', '/* x */'],
    ['const url = "https://example.org"; // docs', '// docs'],
    ['const pattern = /[//]"/g; // pattern', '// pattern'],
    ['return /[/*]/.test(x); /* done */', '/* done */'],
    ['<p>{/* c */}https://example.org</p>', '/* c */'],
    ['const X = styled.div<Props>`color: red; /* css */`; // end', '// end'],
    ['const clamp = x => x < 0 ? 0 : x > 1 ? 1 : x / 2; // clamp', '// clamp'],
  ]) {
    it(`should remove ${comment} from ${input}`, () => {
      assert.strictEqual(strip(input, { language: 'js-scanner', typescript: true }), input.replace(comment, ''));
    });
  }

  it('should keep uncertain markers when the line budget runs out and reset at a newline', () => {
    const line = 'if (x) /a/.test(y);'.repeat(256) + ' /* keep */';
    const input = line + '\n// remove';
    assert.deepStrictEqual(scanComments(input), [line.length + 1, input.length]);
  });
});

describe('js-scanner URLs in JSX text', () => {
  for (const head of [
    'async function Page(): Promise<JSX.Element>',
    'function Page(): React.ReactElement<Props>',
    'class Page { async render(): Promise<JSX.Element>',
    'class Page { render(): React.ReactElement<Props>',
  ]) {
    for (const body of [
      ' return <p>{name} https://example.org</p>; ',
      '\n  return <p>\n      See https://example.org\n    </p>;\n',
    ]) {
      it(`should keep URLs in ${head} with ${body.includes('\n') ? 'multiline' : 'inline'} children`, () => {
        const input = head + ' {' + body + '}' + (head.startsWith('class') ? ' }' : '');
        assert.strictEqual(strip(input, { language: 'js-scanner', typescript: true }), input);
      });
    }
  }

  it('should check schemes in every mode without keeping spaced comments or empty markers', () => {
    for (const jsx of [true, false]) {
      for (const typescript of [true, false]) {
        const input = 'a+b.c-d_1://host\nx:// note\nx://\nx: //note\nx://';
        assert.strictEqual(
          strip(input, { language: 'js-scanner', jsx, typescript }),
          'a+b.c-d_1://host\nx:\nx:\nx: \nx:',
        );
      }
    }
  });
});

describe('js-scanner first removable comment', () => {
  const options = { language: 'js-scanner', typescript: true, first: true };
  const quote = `const isQuote = s => /["']/.test(s); // check\n`;
  for (const tail of [
    'async function Page(): Promise<JSX.Element> { return <p>{name} https://example.org</p>; }',
    'run(); // real',
  ]) {
    it(`should not promote a later range in ${tail}`, () => {
      const input = quote + tail;
      assert.strictEqual(strip(input, options), input);
      assert.strictEqual(strip.first(input, options), input);
      assert.strictEqual(
        (strip.parse(input, options) as ScannerTree).compileScanner({ first: true, line: true, block: true }),
        input,
      );
    });
  }

  it('should apply line, block and protection choices at compile time', () => {
    const input = 'x://!protected\nconst n = {} / 2 /* kept */;\n// later\n/* later */';
    const cst = strip.parse(input, options) as ScannerTree;
    assert.strictEqual(cst.compileScanner({ first: true, line: true }), input);
    assert.strictEqual(cst.compileScanner({ first: true, block: true }), input);
    assert.strictEqual(
      cst.compileScanner({ first: true, line: true, keepProtected: true }),
      input.replace('// later', ''),
    );
    assert.strictEqual(strip(input, { ...options, keepProtected: true }), input);
    assert.strictEqual(strip.block(quote + '/* later */', options), quote);
    assert.strictEqual(strip.line('x = {} / 2 /**! kept */;\n// later', options), 'x = {} / 2 /**! kept */;\n');
    assert.strictEqual(
      strip('x = {} / 2 /**! kept */;\n// later', { ...options, keepProtected: true }),
      'x = {} / 2 /**! kept */;\n',
    );
  });
});
