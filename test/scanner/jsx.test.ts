import assert from 'node:assert';
import { describe, it } from 'vitest';
import strip from '../../index.js';
import { checkCandidates, checkOutput, checkSyntax, scan } from '../support/scanner.mts';

describe('JSX tags, attributes and text', () => {
  describe('yamadashy/repomix#2044', () => {
    it('should not start a comment inside JSX text', () => {
      const input = 'const e = <p>Docs at https://example.com</p>; // c\n';
      assert.strictEqual(scan(input), 'const e = <p>Docs at https://example.com</p>; \n');
    });
  });
  it('should not close JSX type arguments at the > of =>', () => {
    assert.strictEqual(
      scan("const e = <Box<() => void> />; // c\nconst u = 'https://x.io'; // d"),
      "const e = <Box<() => void> />; \nconst u = 'https://x.io'; ",
    );
  });

  it('should treat <br extends /> and <br extends disabled /> as JSX elements', () => {
    assert.strictEqual(
      scan("const e = <br extends />; const u = 'https://x.io'; // c"),
      "const e = <br extends />; const u = 'https://x.io'; ",
    );
    assert.strictEqual(
      scan("const f = <br extends disabled />; const u = 'https://x.io'; // c"),
      "const f = <br extends disabled />; const u = 'https://x.io'; ",
    );
  });

  checkSyntax([
    [
      'JSX attribute and text',
      'const e = <a href="//x">see // this /* and */ that</a>; // c\n',
      'const e = <a href="//x">see // this /* and */ that</a>; \n',
    ],
    [
      'JSX expression comment',
      "const e = <div>{/* c */}it's // ok{x /* y */}</div>; // z",
      "const e = <div>{}it's // ok{x }</div>; ",
    ],
    [
      'less-than and JSX',
      "const ok = a < b; const u = 'x'; // c\nconst e = i < n ? <i>//</i> : null; // d",
      "const ok = a < b; const u = 'x'; \nconst e = i < n ? <i>//</i> : null; ",
    ],
  ]);

  checkCandidates([
    ['spread right after the tag name', 'a.jsx', 'const s = <p{...props}>https://example.com</p>;'],
    ['space in a closing tag', 'a.jsx', 'const s = <p>/*hello*/</ p>; // c'],
    ['space after <', 'a.jsx', 'const x = < p>//ok</p>; // c'],
    ['element named const', 'a.jsx', 'const x = <const a>//ok</const>; // c'],
    ['comments in a closing tag', 'a.jsx', 'const s = <p>//ok</p /* > */>; const u="/api//v1"; // c'],
    ['fragment with a space', 'a.jsx', '< >//hi</>; // c'],
    ['closing tag with spaces and comments', 'a.jsx', '<X>//hi< /X>; <X>//hi</ /*c*/ X>; // c'],
    ['element as an attribute value', 'a.tsx', '<X a=<Y>//hi</Y> b="//" />; // c'],
    ['for let of then JSX', 'a.jsx', 'for (let x of <p>/* text */</p>) {} // c'],
    ['closing member tag with spaces', 'a.jsx', '<A.B>/* text */</A . B>; // c'],
    ['comment before a tag name', 'a.jsx', '< /*c*/ A>/* text */</A>; // c'],
    ['self-closing tag with a space', 'a.jsx', '<A / >; /* c */'],
    ['<// inside a comment before JSX', 'a.jsx', '/* <// */ <A>//text</A>; // c'],
    ['fragment with a comment', 'a.jsx', '< /*c*/ >//text</>; // c'],
    ['template type in JSX type arguments', 'a.tsx', 'const x = <Box<`/*abc*/`> />; // c'],
    ['escaped quote in JSX type arguments', 'a.tsx', 'const x = <Box<"a\\"//"> />; // c'],
    ['comments after / in a self-closing tag', 'a.jsx', '<A / /*c*/ >; <B / //d\n>; // e'],
    ['Unicode space in a closing tag', 'a.jsx', '<A>/*x*/</\u00a0A>; // c'],
    ['line comment in a closing tag', 'a.jsx', '<A>/*x*/</ //c\nA>; // d'],
    ['long comment in a closing tag, LF', 'a.jsx', '<A>/*x*/</ /*\n' + 'a'.repeat(253) + '*/ A>; // c'],
    ['long comment in a closing tag, CRLF', 'a.jsx', '<A>/*x*/</ /*\r\n' + 'a'.repeat(253) + '*/ A>; // c'],
    ['for const destructuring of JSX', 'a.jsx', 'for (const {x} of <A>/*text*/</A>) {} // c'],
    ['comparison then a declared name then JSX', 'a.jsx', 'let x=a<b,y\n<A>/*text*/</A>; // c'],
    ['type annotation then JSX', 'a.tsx', 'let x: T\n<A>/*text*/</A>; type B = string\n<B>/*t*/</B>; // c'],
    ['form feed and vertical tab in tags', 'a.jsx', '<A\f>/*text*/</A>; <\u000bB>//txt</B>; // c'],
  ]);

  checkOutput([['tsx', 'a<b()> <X>//</X>']]);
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
