import assert from 'node:assert';
import { describe, it } from 'vitest';
import { certainComments } from '../support/candidates.mts';
import { babelRanges } from '../support/differential.mts';
import { checkCandidates, checkOutput, scan } from '../support/scanner.mts';

describe('async and generator scopes', () => {
  checkCandidates([
    ['async catch', 'a.js', 'async function f(){ try {} catch (e) { await /[//]/.test(s); } } // c'],
    ['async switch', 'a.js', 'async function f(){ switch (x) { case 1: await /[//]/.test(s); } } // c'],
    ['generator catch', 'a.js', 'function* g(){ try {} catch (e) { yield /[//]/; } } // c'],
    ['generator switch', 'a.js', 'function* g(){ switch (x) { default: yield /[//]/; } } // c'],
    ['async catch then JSX', 'a.js', 'async function f(){ try {} catch (e) { return await <p>//t</p>; } } // c'],
    [
      'call then standalone block in async function',
      'a.js',
      'async function f(){ foo()\n{ await /[//]/.test(s); } } // c',
    ],
    ['call named async then standalone block', 'a.js', 'async function f(){ async()\n{ await /[//]/; } }'],
    ['call then standalone block in generator', 'a.js', 'function* g(){ foo() /*\r\n*/ { yield /[//]/; } } // c'],
    [
      'class method with newline inside generator',
      'a.js',
      'function* g(){ class C { m()\n{ return await / 2 /*c*/; } } }',
    ],
    [
      'object method named switch',
      'a.js',
      'async function f(){ return { switch(await){ return await / 2 /*c*/; } }; }',
    ],
    ['await then product of two regexes', 'a.js', 'await /a/*b*/c/;'],
    ['await then regex divisor', 'a.js', 'await / /[//]/.source.length;'],
    ['await comparison without closing tag', 'a.js', 'await < x > y /*c*/;'],
    ['await paired JSX element', 'a.js', 'await <x>//t</x>;'],
    ...['await = 4;', 'await += 4;', 'await;', 'await.x;', ''].map((prefix) => [
      `script await after ${prefix || 'no declaration'}`,
      'a.js',
      `${prefix} const n = await / 2 + 1; const glob = 'src/foo/*'; run(); /* end */`,
    ]),
    ['await regex starting with equals', 'a.js', 'await /=[//]/; run(); // real'],
    ['await regex with embedded semicolon and quote', 'a.js', 'await /a+;[//]"/; run(); // real'],
    ['module await after equals regex', 'a.js', 'await /=x/; await /[//]/; run();'],
    ['await with a compound divisor and comment', 'a.js', 'await / 2 + 1 /*c*/;'],
    ['bare await before a slash in a string', 'a.js', "await / 2; '/*'; run(); /*end*/"],
    ['await division assignment', 'a.js', "await /= 4; await / 2; 'src/foo/*'; run(); /*end*/"],
    ['await assignment and async function', 'a.js', 'await = 4; async function f(){await /[//]/;} await / 2 /*c*/;'],
    ['module await after class field', 'a.js', 'class C {await = 4;} await /[//]/;'],
    // contextual keywords used as names
    ['outer await binding and async function', 'a.js', 'var await; async function f(){await /[//]/}'],
    ['await parameter and separate async function', 'a.js', 'function f(await){} async function g(){await /[//]/}'],
    ['parenthesized yield in generator', 'a.js', 'function* f(){(yield); yield /[//]/;}'],
    ['outer yield binding and generator JSX', 'a.js', 'var yield; function* f(){yield <X>/*text*/</X>}'],
    ['parenthesized yield then JSX', 'a.js', 'function* f(){(yield); yield <p>//ok</p>}'],
    ['unbound await in script', 'a.js', 'await / 2 /*c*/;'],
    ['destructured yield parameter', 'a.js', 'function f({yield}){return yield / /[//]/.source.length}'],
    ['array binding then comparison', 'a.js', 'const [await]=a; await < x > y /*c*/;'],
    ['typed await parameter', 'a.ts', 'function f(await:number){return await / 2 /*c*/}'],
    ['await then function declaration', 'a.js', 'await\nfunction f(){} /[//]/;'],
    ['let and await keys', 'a.js', 'const o={let:0,await:1}; await /[//]/;'],
    ['renamed let and await keys', 'a.js', 'const {let:a, await:b}=o; await /[//]/;'],
    ['var key and yield method', 'a.js', 'const o={var:0, yield(){}}; function* f(){yield /[//]/}'],
    ['let and await in type literal', 'a.ts', 'type T = {let:0,await:1}; await /[//]/;'],
    ['yield as for-of target', 'a.js', 'for (yield of /[//]/) {}'],
    ['await as for-of target', 'a.js', 'for (await of <p>/*x*/</p>) {}'],
    ['namespace named await', 'a.ts', 'namespace await {} /[//]/;'],
    ['enum named yield', 'a.ts', 'enum yield {} /[//]/;'],
    [
      'nested functions restore generator context',
      'a.js',
      'function* g(){function f(yield){return yield / 2 /*c*/} yield /[//]/}',
    ],
    ['async arrow after script binding', 'a.js', 'var await; async x => await /[//]/; await / 2 /*c*/;'],
    ['async arrow in plain function', 'a.js', 'function f(){return async () => await /[//]/}'],
    ['computed generator method', 'a.js', 'var yield; const o={*[key](){yield /[//]/}};'],
    ['async generator method', 'a.js', 'var await, yield; const o={async *g(){await /[//]/; yield /[//]/}};'],
    ['await in a tuple type', 'a.ts', 'type T = [await]; await /[//]/;'],
    ['unbound await before glob', 'a.js', "await / 2; const glob = 'src/foo/*'; keep();"],
    ['class field named await', 'a.js', 'class X {await = 2} await /[//]/;'],
    [
      'plain method nested in async function',
      'a.js',
      'async function f(){const obj={m(await){return await / 2 /*c*/}}}',
    ],
    ['async arrow with return type', 'a.ts', 'function f(){ return async (x: string): Promise<T> => await /[//]/ }'],
    ['await then regex and multiplication', 'a.js', 'await /a/*b; /*real*/'],
    [
      'await declared as a name',
      'a.js',
      "const await = 2; const n = await / 2; const glob = 'src/foo/*'; const keep = 1; // c",
    ],
    [
      'await declared as a name, TypeScript',
      'a.ts',
      "const await = 2; const n = await / 2; const glob = 'src/foo/*'; // c",
    ],
    ['await as a parameter', 'a.js', 'function f(await){ return await / 2 /* c */; }'],
    ['await as a function name', 'a.js', "function await(){} x = await / 2; '//'; // c"],
    ['yield declared as a name', 'a.js', "var yield = 4; x = yield / 2; '/*'; // c"],
    ['top-level await then regex', 'a.js', 'const r = await /[/*]/.exec(s); // c'],
    ['await in an async function then regex', 'a.js', 'async function f(){ return await /[//]/.test(s); } // c'],
    ['yield in a generator then regex', 'a.js', 'function* g(){ yield /[//]/; } // c'],
  ]);
  const division = " / 2; 'x/y//';";

  checkOutput([
    ['js', 'async function f(){x=>x\nawait /[//]/}'],
    ['js', 'async function f(){x?y=>y:await /[//]/}'],
    ['js', 'async function f(){x=>x?y:z\nawait /[//]/}'],
    ['js', 'function* f(){x=>x\nyield /[//]/}'],
    ['ts', 'async function f(){let x:()=>T\nawait /[//]/}'],
    ...['#f', '1', '\\u0061', '1e+5', '0x1F', '1n'].map((name) => ['js', `class C{*${name}(){yield /[//]/}}`]),
    ['js', "const x=()=>await / 'a/g//';"],
    ['js', "const x={f(){return await / 'a/g//';}};"],
    ...['{}', 'function(){}', 'class {}'].map((body) => ['js', 'await\n' + body + division]),
    ['js', 'async function f(){x=>x\n{await /[//]/}}'],
    ['js', 'async function f(){x=>x\n!await /[//]/}'],
    ['ts', 'class C { f(): string {return await / "x/g//";}}'],
    ['js', "await\n{} / 'a/g//';"],
    ['js', 'await\nfunction(){} / /[//]/.source.length;'],
    ['js', 'await\nclass {} / 2; // tail'],
  ]);
});

describe('typed async and generator bodies', () => {
  const signatures = ['', '<T>', '<T,>', '<T extends U>'];
  const returns = [
    '',
    ': T',
    ': (T | U)',
    ': (T) => T',
    ': Promise<T>',
    ': T | U',
    ': (() => T) | U',
    ': () => T',
    ': (x: T) => T',
    ': (x?: T) => T',
    ': (...xs: T[]) => T',
    ': (x: T) => () => T',
    ': <U>(u: U) => T',
    ': ({x}: {x: T}) => T',
  ];
  for (const jsx of [false, true]) {
    const file = jsx ? 'a.tsx' : 'a.ts';
    const options = { jsx, typescript: true };
    it(`should keep an awaited regex in a typed generic arrow in ${file}`, () => {
      const input = 'const f = async <T,>(x: T): T => { await /[//]/.test(s); }; // c';
      assert.strictEqual(scan(input, options), input.slice(0, -4));
    });
    for (const params of signatures) {
      it(`should match Babel across return types for ${params || 'non-generic'} headers in ${file}`, () => {
        for (const result of returns) {
          const head = `${params}(x: T)${result}`;
          const awaited = 'await /[//]/.test(s)';
          const yielded = 'yield /[//]/.test(s)';
          const bodies = [
            `const f = async ${head} => { ${awaited}; };`,
            `const f = async ${head} => ${awaited};`,
            `async function f${head} { ${awaited}; }`,
            `function* f${head} { ${yielded}; }`,
            `async function* f${head} { ${awaited}; ${yielded}; }`,
            `class C { async f${head} { ${awaited}; } }`,
            `class C { *f${head} { ${yielded}; } }`,
            `class C { async *f${head} { ${awaited}; ${yielded}; } }`,
          ];
          for (const body of bodies) {
            const input = body + ' // c';
            const expected = babelRanges(input, file);
            assert.ok(expected, input);
            assert.deepStrictEqual(certainComments(input, jsx, true), expected, input);
            assert.strictEqual(scan(input, options), body + ' ', input);
          }
        }
      });
    }
  }
});

describe('top-level await without a declared binding', () => {
  for (const [name, expression] of [
    ['invalid regex flags in a path', "await / 2; 'src/notFlags/[//]'; keep();"],
    ['a quoted comment marker after a semicolon', "await / 2; '/*'; keep();"],
    ['a regex divisor starting with a character class', 'await / /[//]/.source.length;'],
    ['division assignment and a slash followed by a digit', 'await /= 4; await / 2; await / 2 + /[//]/.source.length;'],
    ['a product of regex literals', 'await /a/*b*/c/;'],
  ]) {
    it(`should recognize ${name}`, () => {
      const input = expression + ' /* real */';
      assert.deepStrictEqual(certainComments(input), babelRanges(input, 'a.js'));
      assert.strictEqual(scan(input), expression + ' ');
    });
  }
});
