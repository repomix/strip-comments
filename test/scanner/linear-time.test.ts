import assert from 'node:assert';
import { describe, it } from 'vitest';
import { scanComments } from '../../build/lib/scanner.js';
import strip from '../../index.js';

describe('linear scanning', () => {
  for (const [name, unit, typescript = false] of [
    ['block comments on one line', 'x;/**/'],
    ['closing tags on one line', 'x=<p>{/**/}</p>;'],
    ['Annex B markers inside strings', '"<!-- -->";'],
    ['line-leading regexes without later slashes', 'x =\n/re/;\n'],
    ['TSX classes and arrow bodies', 'class A extends B.C { f = () => { return <X/> } }', true],
  ] as const) {
    it(`should stay linear on repeated ${name} before a late fallback`, { timeout: 10000 }, () => {
      const input = unit.repeat(32000) + '\nx / 2; // end';
      const start = Date.now();
      const ranges = scanComments(input, true, typescript);
      assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
      assert.strictEqual(ranges[ranges.length - 1], input.length);
    });
  }

  it('should stay linear on many generics without a closing tag', { timeout: 10000 }, () => {
    const lines = [];
    for (let k = 0; k < 50000; k++) lines.push(`const f${k} = <T>(x: T) => x; // c`);
    const start = Date.now();
    const ranges = scanComments(lines.join('\n'), true);
    // the old indexOf per generic took several seconds here
    assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
    assert.strictEqual(ranges.length, 50000 * 3);
  });

  it('should stay linear on repeated ambiguous await expressions', { timeout: 10000 }, () => {
    const input = 'await / a + "["; "x";'.repeat(16000) + '"]"; /x/;';
    const start = Date.now();
    assert.deepStrictEqual(scanComments(input), []);
    assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
  });

  it('should stay linear on many comments between runs of spaces', { timeout: 10000 }, () => {
    const start = Date.now();
    assert.ok(strip('a' + '/**/ '.repeat(64000) + '\nb').endsWith(' \nb'));
    assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
  });

  it('should stay linear on repeated // in JSX text on one line', { timeout: 10000 }, () => {
    const start = Date.now();
    assert.deepStrictEqual(scanComments('x = <a>//t</a>; '.repeat(16000), true), []);
    assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
  });

  // Each probe after a tag used to read the same run of apparent comments again.
  for (const [name, unit, tail] of [
    ['JSX text that starts lines with //', '<a>\n//</a>;', ''],
    ['// in JSX text before a line with another //', '<a>(//t</a>;', '\n1 //\n1'],
    ['/* in JSX text before another block comment', '<a>(/*t</a>;', '*/1/**/'],
    ['class after // on one line', '</a>//class ', '\n//'],
  ]) {
    it(`should stay linear on ${name}`, { timeout: 60000 }, () => {
      const input = unit.repeat(64000) + tail;
      const start = Date.now();
      scanComments(input, true, true);
      assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
    });
  }

  it('should keep valid JSX text that starts lines with //', () => {
    const input = '<a>\n//</a>;'.repeat(100);
    assert.strictEqual(strip(input), input);
  });

  it('should stay linear on many commas after an unclosed <', { timeout: 10000 }, () => {
    const start = Date.now();
    scanComments('a<' + ' '.repeat(32000) + 'typeof />/' + ',b'.repeat(32000) + ';', true);
    assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
  });

  it('should stay linear on many unclosed /* in JSX text', { timeout: 10000 }, () => {
    const start = Date.now();
    scanComments('<A>/*</A>;'.repeat(64000), true);
    assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
  });

  it('should stay linear on many unclosed block comment openers after <', { timeout: 10000 }, () => {
    const start = Date.now();
    scanComments('<A></A>;"' + '< /*'.repeat(64000) + '";', true);
    assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
  });

  it('should stay linear on class expressions whose heritage holds a regex with a quote', { timeout: 10000 }, () => {
    const start = Date.now();
    scanComments("x=class extends f(/\\'/) {};\n".repeat(32000), true);
    assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
  });

  it('should stay linear on many closing-tag look-alikes in a string', { timeout: 10000 }, () => {
    const start = Date.now();
    scanComments('<a></a>;"' + '<//'.repeat(64000) + '"; // c', true);
    assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
  });

  it('should stay linear on many object properties named function', { timeout: 10000 }, () => {
    const start = Date.now();
    scanComments('({function:0});'.repeat(50000), true);
    assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
  });

  it('should stay linear when a regex scan keeps failing on one line', { timeout: 10000 }, () => {
    const input = 'obj?.return / "[";x = a; return / "[";'.repeat(20000);
    const start = Date.now();
    scanComments(input, true);
    assert.ok(Date.now() - start < 1000, `took ${Date.now() - start} ms`);
  });
});
