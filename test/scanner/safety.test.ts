import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'vitest';
import strip from '../../index.js';
import { certainComments } from '../support/candidates.mts';
import { babelRanges } from '../support/differential.mts';
import { scan } from '../support/scanner.mts';

describe('uncertain comment markers', () => {
  it('should keep an unclosed block comment and everything after it', () => {
    const tail = '/* no close\r\nkeep(); // still here';
    assert.strictEqual(scan('/* strip */' + tail), tail);
    assert.deepStrictEqual(certainComments(tail), []);
    assert.strictEqual(scan('/*/'), '/*/');
    assert.strictEqual(scan('x(); // EOF'), 'x(); ');
  });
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

  for (const [mode, input] of examples) {
    it(`should keep ${mode} code: ${input}`, () => {
      const options = { language: 'javascript', jsx: mode !== 'ts', typescript: mode !== 'js' };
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
      assert.strictEqual(strip(input, { language: 'javascript', typescript: true }), input.replace(comment, ''));
    });
  }

  it('should keep uncertain markers when the line budget runs out and reset at a newline', () => {
    const line = 'if (x) /a/.test(y);'.repeat(256) + ' /* keep */';
    const input = line + '\n// remove';
    assert.deepStrictEqual(certainComments(input), [line.length + 1, input.length]);
  });

  it('should check schemes in every mode without keeping spaced comments or empty markers', () => {
    for (const jsx of [true, false]) {
      for (const typescript of [true, false]) {
        const input = 'a+b.c-d_1://host\nx:// note\nx://\nx: //note\nx://';
        assert.strictEqual(
          strip(input, { language: 'javascript', jsx, typescript }),
          'a+b.c-d_1://host\nx:\nx:\nx: \nx:',
        );
      }
    }
  });
});

describe('adversarial cases', () => {
  const fixture = path.join(import.meta.dirname, '../fixtures/scanner/adversarial.txt');
  const lines = fs.readFileSync(fixture, 'utf8').split('\n').filter(Boolean);
  // An alternative regex could close at the block comment.
  const kept = new Set(['nonNull.ts', 'satisfy.ts', 'div.js']);

  for (const line of lines) {
    const name = line.slice(0, line.indexOf(' '));
    const input = line.slice(name.length + 1) + '\nkeep();\n';

    it(`should not cut code in ${name}`, () => {
      const expected = babelRanges(input, name);
      const actual = certainComments(input, !/\.ts$/.test(name), /\.tsx?$/.test(name));
      assert.ok(expected, 'Babel should parse the case');
      for (let k = 0; k < actual.length; k += 2) {
        const found = expected.some(
          (v, idx) => idx % 2 === 0 && v === actual[k] && expected[idx + 1] === actual[k + 1],
        );
        assert.ok(
          found,
          `removed ${JSON.stringify(input.slice(actual[k], actual[k + 1]))}, which Babel does not see as a comment`,
        );
      }
      assert.deepStrictEqual(actual, kept.has(name) ? [] : expected);
    });
  }
});
