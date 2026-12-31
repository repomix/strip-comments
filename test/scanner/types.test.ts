import assert from 'node:assert';
import { describe, it } from 'vitest';
import { certainComments } from '../support/candidates.mts';
import { babelRanges } from '../support/differential.mts';
import { checkCandidates, checkOutput, checkSyntax, scan } from '../support/scanner.mts';

describe('type arguments, annotations and generic arrows', () => {
  it('should treat <T> as a type assertion when jsx is false', () => {
    const input = "const x = <Foo>v; // c\nconst u = 'https://example.com';";
    assert.strictEqual(scan(input, { jsx: false }), "const x = <Foo>v; \nconst u = 'https://example.com';");
  });

  it('should find the body of a function or class expression after a TypeScript type', () => {
    const input = "const n = function (): { a: 1 } { return { a: 1 } } / 2; const glob = 'src/foo/*'; // c";
    assert.strictEqual(scan(input, { jsx: false }), input.replace(' // c', ' '));
    assert.strictEqual(scan(input), input.replace(' // c', ' '));
    const forms = [
      'x = function <T>(a: T = {} as T, { b }: { b: 1 }): Promise<{ a: () => void }> | { b: 2 } { {} } / 2 /* c */;',
      'x = class extends B<{ a: 1 }> implements I { m(): { a: 1 } { return { a: 1 }; } } / 2 /* c */;',
    ];
    for (const form of forms) assert.strictEqual(scan(form, { jsx: false }), form, form);
  });

  it('should tell a generic arrow from an element with the same name', () => {
    assert.strictEqual(
      scan('const f = <T extends unknown>(x: T) => x; // c1\nconst e = <T>hello</T>; // c2'),
      'const f = <T extends unknown>(x: T) => x; \nconst e = <T>hello</T>; ',
    );
    assert.strictEqual(
      scan('const f = <T extends unknown>(x: T): { a: T } => ({ a: x }); // c1\nconst e = <T>hi</T>; // c2'),
      'const f = <T extends unknown>(x: T): { a: T } => ({ a: x }); \nconst e = <T>hi</T>; ',
    );
    assert.strictEqual(
      scan('const e = <Foo extends bar>(hello)</Foo>; // c'),
      'const e = <Foo extends bar>(hello)</Foo>; ',
    );
  });

  it('should not match a longer closing tag to a generic type parameter', () => {
    const input =
      'const f = <T extends unknown>(x: T) => x; // c1\nconst g = <T>(x: T) => x; // c2\nconst e = <Table><Text>x</Text></Table>; // c3\n';
    assert.strictEqual(
      scan(input),
      'const f = <T extends unknown>(x: T) => x; \nconst g = <T>(x: T) => x; \nconst e = <Table><Text>x</Text></Table>; \n',
    );
  });

  checkSyntax([
    ['non-null assertion', "const v = a! / b; const w = '/*'; // c", "const v = a! / b; const w = '/*'; "],
    [
      'TSX generic arrow',
      'const f = <T,>(x: T) => x; // c\nconst r = /[/*]/;',
      'const f = <T,>(x: T) => x; \nconst r = /[/*]/;',
    ],
    [
      'TSX extends generic',
      'const f = <T extends object>(x: T) => x; // c\nconst r = /[/*]/;',
      'const f = <T extends object>(x: T) => x; \nconst r = /[/*]/;',
    ],
  ]);

  checkCandidates([
    ['type alias then regex', 'a.ts', 'type T = string\n/[//]/.test(s); // c'],
    ['object type alias then regex', 'a.ts', 'type X = {} \n/[//]/.test(s); // c'],
    ['type alias then division on the next line', 'a.ts', 'type T = string\nconst a = b\n/ 2; /* c */'],
    ['instantiation expression then division', 'a.ts', 'const x = fn<T> / n; log("/api//v1"); // c'],
    ['as with type arguments then division', 'a.ts', 'const x = n as Box<T> / d; log("/api//v1"); // c'],
    ['class with type parameters then regex', 'a.ts', 'class A<T> {}\n/[//]/.test(s); // c'],
    ['comment in a type parameter list', 'a.tsx', 'const f = <T /* x */,>(x:T)=>x; // hi'],
    ['comment after extends', 'a.tsx', 'const f = <T extends /*c*/ U>(x:T)=>x; // tail'],
    ['annotated declaration then regex', 'a.ts', 'let x:T\n/[//]/; // c'],
    ['annotated declaration then division', 'a.ts', 'let x: T, y = a\n/ 2; /* c */ let z: number = a / b; /* d */'],
    ['as with a type literal', 'a.ts', 'x as {} / /[//]/; x as {} / 2 //c'],
    ['as with a string type argument', 'a.ts', 'const a = x as Foo<"a"> / /[//]/.source.length; // c'],
    ['type literal with ; in a generic arrow', 'a.tsx', 'const f=<T extends {a:1;b:2}>(x:T)=>x; //c\n<T></T>; /*d*/'],
    ['definite assignment then regex', 'a.ts', 'let x!: number\n/[/*]/.test(y); // c'],
    ['object type argument after as', 'a.ts', 'x as Foo<{}> / "a///b"; x as Foo<{}> / 2 /* c */'],
    ['nested type arguments in a declaration', 'a.tsx', 'const x = n as Map<K, Box<V>> / d; log("/api//v1"); // c'],
    [
      'type alias then a parenthesized line',
      'a.ts',
      'type T = string\n(x) / "a///b"; type U = string\n(x) / 2 /* c */',
    ],
    [
      'const type parameter after a long gap, LF',
      'a.tsx',
      'const f = <const T' + ' '.repeat(253) + '\n,>(x = a < b) => x; /* c */',
    ],
    [
      'const type parameter after a long gap, CRLF',
      'a.tsx',
      'const f = <const T' + ' '.repeat(253) + '\r\n,>(x = a < b) => x; /* c */',
    ],
    ['TSX type arguments then division', 'a.tsx', 'const v=f<T>/"a///b"; const w=f<T>/2; // c'],
    ['tuple type annotation then regex', 'a.ts', 'let x: [A,B]\n/[//]/; // c'],
    ['generic type annotation then regex', 'a.ts', 'let x: Foo<A,B>\n/[//]/; // c'],
    ['declared function then regex', 'a.ts', 'declare function f(): string\n/[//]/; // c'],
    [
      'return types end at the body',
      'a.ts',
      'function f(): T {} const y = a / b /* c */; const g = (a): number => a / 2 /* d */;',
    ],
    ['type arguments after a space', 'a.ts', "f <T> / 'https://a//b'; f <T> / 2 /*ok*/;"],
    ['comparisons that are not type arguments', 'a.ts', 'if (a < b && c > /[//]/.test(s)) {} x = a < b > c; /* c */'],
    ['comment before a return type', 'a.ts', 'declare function f() /*c*/: T\n/[//]/.test(x); // d'],
    ['comment in a template literal type', 'a.tsx', '<Box<`x${/*ok*/ T}`> />; // c'],
    ['function type in type arguments', 'a.ts', 'x as A<() => B> / /[//]/.test(s); x as A<() => B> / 2 //hi'],
    ['function type annotation then regex', 'a.ts', 'let x: () => T\n/[//]/; // c'],
    ['function type annotation then JSX', 'a.tsx', 'let x: () => T\n<A>https://x</A>; // c'],
    ['negative number type argument', 'a.tsx', 'foo<-1> / "a///b".length; f<-1> / 2 //real'],
    ['type arguments after parentheses', 'a.ts', '(f)<T> / /[//]/; (f)<T> / 2 //real'],
    ['regex after typeof in a generic arrow default', 'a.tsx', 'const f = <T extends {}>(x = typeof /[)]/) => x; //ok'],
    [
      'long template in a generic arrow default, LF',
      'a.tsx',
      'const f = <T extends {}>(x = `' + '\n'.repeat(1100) + '`) => x; //ok',
    ],
    [
      'long template in a generic arrow default, CRLF',
      'a.tsx',
      'const f = <T extends {}>(x = `' + '\r\n'.repeat(1100) + '`) => x; //ok',
    ],
    ...[
      'interface F { <T>(x: T): T }',
      'interface F { <T>():T } const v = { a: 1 / 2 /*c*/ };',
      'interface F<X> extends A<X> { a: X; new <T extends X>(x:T): T }',
      'interface F { m?<T>(x: T): T }',
      'type F = { <T>(): T, new <U>(): U };',
      'type F = { nested: { <const T>(x:T): T } };',
      'let x: A & { <T>():T };',
      'function f(x: X | { new <T>():T }){}',
      'declare class C { new<T>() }',
      'declare class C { x: number\nnew<T>(x:T):T }',
      'class C { foo(){} new<T>(x:T):T; new(x:any){return x} }',
      'let a: X & { x:T\nnew<T>(): T };',
      'class C { x =\n typeof <T>(x); // hi</T>; }',
      'class C { x = typeof <T>(x); // hi</T>; }',
      'const x = a < { v: <T>/*keep*/</T> } > b;',
      'const o = { a: [x, <T>/*keep*/</T>] };',
      'declare const x: Array<{ <T>():T }>;',
      'const y = f<{ <T>():T }>();',
      'const o = { x: { v: <T>/*keep*/</T> } };',
      'let f: { <T> /*c*/ (x: T): T };',
      'function f(g: { <T>() }) {}',
      'function f(): { <T>(): T } { throw 0 }',
      'const f = g as { <T>(x:T): T };',
      'abstract class F { abstract new<T>(x:T): T }',
      'class F { m<T>(x:T): T; m(x:any){ return x } }',
      'class F { field: { <T>(): T } }',
      'function f(){ <T>(x)/* text */</T> }',
      'const obj = { x: ok ? <T>(x)/* text */</T> : null };',
      'class F { field = <T>(x)/* text */</T> }',
    ].map((source) => [source, 'a.tsx', source + "\nconst s = '{/* keep */}'; // bye"]),
    ...['arr[0]', 'obj?.[x]', 'f()', 'o.name', 'obj?.name', 'fn!', '[fn]', '{}', '"x"', '/abc/', '`x`'].map((expr) => [
      `instantiation after ${expr}`,
      'a.ts',
      `const n = ${expr}<T> / 2; const glob = 'src/foo/*'; run(); /* end */`,
    ]),
    ['computed member with trivia', 'a.tsx', 'const n = arr[0] /*a*/ <T> / /[//]/.source.length;'],
    ['postfix update then comparison', 'a.ts', 'a++<T>/[//]/.test(s); // real'],
    ['interface named as', 'a.ts', 'interface as {} /[//]/;'],
    ['interface named satisfies before JSX', 'a.tsx', 'interface satisfies {} <p>/*x*/</p>;'],
    ['void assertion', 'a.ts', 'x as void / 2 /*c*/;'],
    ['await as type name', 'a.ts', 'x satisfies await / 2 /*c*/;'],
    ['regex divisor after void assertion', 'a.ts', 'x as void / /[//]/.source.length;'],
    ['comparison after void assertion', 'a.tsx', 'x as void < y > z /*c*/;'],
    ['return type named is', 'a.ts', 'const f=function():is{} / 2 /*c*/;'],
    ['regex divisor after return type named is', 'a.ts', 'const f=function():is{} / /[//]/.source.length;'],
    ['return type named implements', 'a.ts', 'const f=function():implements{} / 2 /*c*/;'],
  ]);
  const division = " / 2; 'x/y//';";

  checkOutput([
    ...['b()', 'b??c', 'b?c:d', 'b-1'].map((expr) => ['ts', 'a<' + expr + '> /[//]/']),
    ['ts', 'a<b> {}' + division],
    ['ts', 'a << b > (c) > /[//]/.test(s);'],
    ...[
      '{a:1;}',
      '{+readonly [K in U]:K}',
      '{[K in U]+?:K}',
      ' - 1',
      '{m<U=X>():U}',
      '`${`/`}`',
      'A<'.repeat(16) + 'B' + '>'.repeat(16),
      'string | ' + 'a|'.repeat(130) + 'b',
      '`${'.repeat(40) + '"x"' + '}`'.repeat(40),
      '<T extends ' + 'X|'.repeat(140) + 'T>()=>T',
      "'" + 'x'.repeat(3000) + "'",
      'A<'.repeat(90) + 'T' + '>'.repeat(90),
      '1'.repeat(300) + 'e+5',
    ].map((type) => ['ts', 'x as T<' + type + '>' + division]),
    ['tsx', 'const f=<T extends A>(a=()=>/[)]/)=>x; //c', 'const f=<T extends A>(a=()=>/[)]/)=>x; '],
  ]);
});

describe('nested type arguments before division', () => {
  const types = [
    '<T>(x:T)=>T',
    '<T extends Foo<X>>(x:T)=>T',
    '<T = string>(x:T)=>T',
    '<T extends X = X>(x:T)=>T',
    '<const T>(x:T)=>T',
    '<T>()=><U>(x:U)=>T',
    '<T>()=>Box<<U>()=>T>',
    '<T>(x:<U>()=>U)=>T',
    'new <T>() => T',
    'abstract new <T = string>() => T',
    'Box<new <T>()=>T>',
    'X, <T>(x:T)=>T',
    ' /* c */ <T>(x:T)=>T',
    '[<T>() => T, new <U>()=>U]',
    '<T /* c */>(x:T)=>T',
    '{ <T>(): T; x: number }',
    '{ new <T>(): T }',
    '<T extends {a: T; b: T}>() => T',
    '{ [K in keyof T]+?: T[K] }',
    '{ +readonly [K in keyof T]: T[K] }',
    '{ + readonly [K in keyof T]+ ?: T[K] }',
    'T extends /* c */ -1 ? 1 : 2',
    '1e+5',
    '1e-5',
    '1E5',
    '1E+5',
    '1E-5',
    '0x1F',
    '0b101',
    '0o70',
    '1_000',
    '1_000.00e+1_0',
    '.5e-3',
    '-.5e+3',
    '1.e+5',
    '-1e+3',
    '123n',
    '-123n',
    '0x1fn',
    '0b101n',
    '1_000n',
    'T extends 1e+5 ? X : Y',
    'Foo<Bar<Baz<1e+5>>>',
    'A<'.repeat(20) + 'T' + '>'.repeat(20),
  ];
  for (const jsx of [false, true]) {
    const file = jsx ? 'a.tsx' : 'a.ts';
    for (const type of types) {
      it(`should recognize Size<${type}> in ${file}`, () => {
        const input = `const n = value as Size<${type}> / 2; const glob = 'src/foo/*';\nrun(); /* end */`;
        assert.deepStrictEqual(certainComments(input, jsx, true), babelRanges(input, file));
        assert.ok(scan(input, { jsx, typescript: true }).endsWith("'src/foo/*';\nrun(); "));
      });
    }
    for (const expr of [
      'a << b >>',
      'a << b >',
      'a < e+5 >',
      'a < value1e+5 >',
      'a < 0x1E+5 >',
      'a < b - 1 >',
      'a < b-1 >',
      'a < value1e-5 >',
      'a < 0x1E-5 >',
      'a < (x => x) >',
    ]) {
      it(`should preserve a regex after ${expr} in ${file}`, () => {
        const input = `${expr} /[//]/.test(s); // real`;
        assert.deepStrictEqual(certainComments(input, jsx, true), babelRanges(input, file));
      });
    }
    it(`should recognize an async arrow between comparisons in ${file}`, () => {
      const input = 'function f(){ a < (async x => await /[//]/.test(s)) > 1; } // real';
      assert.deepStrictEqual(certainComments(input, jsx, true), babelRanges(input, file));
    });
    for (const [fn, divisor] of [
      ['async function', 'await /[//]/.test(s)'],
      ['function*', '(yield /[//]/)'],
    ]) {
      it(`should preserve the ${fn} scope through a function type in ${file}`, () => {
        const input = `${fn} f(){ const n = value as Size<<T>()=>T> / ${divisor}; } // real`;
        assert.deepStrictEqual(certainComments(input, jsx, true), babelRanges(input, file));
      });
    }
  }
});
