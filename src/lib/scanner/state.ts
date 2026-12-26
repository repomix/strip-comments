// Holds the state of one scan and tracks bracket depth.
import { type Bracket, Mode } from './chars';
import type { ScanMetadata, Slashes } from './types';

export interface GroupResume {
  k: number;
  prev: number;
  closers: number[];
  braces: number;
}

export interface TypeArgument {
  at: number;
  as: boolean;
  cls: boolean;
  depth: number;
  end: number | undefined;
  resume?: GroupResume;
}

interface PendingBody {
  isClass: boolean;
  inExpression: boolean;
  bodyAt: number;
  depth?: number;
}

interface Body {
  at: number;
  async: boolean;
  generator: boolean;
}

interface Header extends Body {
  depth: number;
  arrowOnly: boolean;
}

interface Scope {
  parent: Scope | null;
  depth: number;
  async: boolean;
  generator: boolean;
  concise?: true;
  brackets?: number;
  ternary?: number;
}

export class State {
  // Input and position
  i: number;
  constructor(
    readonly input: string,
    readonly len: number,
    readonly jsx: boolean,
    readonly typescript: boolean,
    readonly codeStart: number,
    readonly metadata: ScanMetadata | undefined,
  ) {
    this.i = codeStart;
  }

  // Previous token
  regexAllowed: boolean = true; // a `/` here starts a regex, and a `<` may start JSX
  lastWord: string = ''; // the previous token, if it was a word
  afterDot: boolean = false; // the previous token was a member access `.`
  declaring: boolean = false; // the previous word was `let`, `const` or `var`
  binding: boolean = false; // the previous word was the name a declaration binds
  afterComma: boolean = false; // the previous token was a `,`
  assertion: boolean = false; // the previous word was a TypeScript assertion operator
  importing: boolean = false; // the previous word was `import` or `from`
  afterAs: boolean = false; // the previous word is a name right after `as` or `satisfies`
  afterClass: boolean = false; // the previous word is a name right after `class`, `interface`, `extends` or `implements`
  ternaryColon: number = -1; // index of the last `:` that closed a ternary

  // JavaScript and JSX modes
  mode: Mode = Mode.Js;
  tagAngles: number = 0; // depth of `<...>` type arguments inside a JSX tag name
  lastClosingTag: number = -1;

  // Brackets and declarations
  readonly stack: Bracket[] = [];
  brackets: number = 0; // open `[` (they are not on the stack)
  // Pending ternary `?` count for each bracket depth, so a `:` that closes a
  // ternary can be told from `case x:`, a label or a property name.
  readonly ternaries: number[] = [0];
  readonly declarations: (number | undefined)[] = []; // bracket depth of a declaration in each enclosing frame

  // TypeScript types
  typeAnnotation: number = -1; // stack depth of a declaration's type annotation (`let x: T`), or -1
  annotationBrackets: number = 0; // `brackets` when the type annotation started
  returnType: boolean = false; // the annotation is a return type
  typeAlias: number = -1; // stack depth of a TypeScript `type X = ...` being read, or -1
  readonly typeArgStarts: TypeArgument[] = []; // `<` right after a name (`fn<T>`, `Box<T>`) and whether it follows `as`
  typeArgEnd: number = -1; // index of a `>` that closed type arguments

  // Functions, classes and scopes
  // A `function` or `class` in expression position (`x = function () {}`):
  // its body `{` is pushed as Bracket.ExpressionBody, so a `/` after the `}` is
  // division. `bodyAt` is the index of that `{`, found once the parameter list
  // of a function has closed (`depth` is the stack depth of the keyword).
  readonly pendingBodies: PendingBody[] = []; // nested: `function (a = function () {}) {}`
  asyncInExpression: boolean = false;
  // Match function headers to bodies by parameter depth. A plain nested
  // function resets both keywords, even inside an async generator.
  scope: Scope | null = null;
  scriptAwait: boolean = false; // a binding rules out module-level await
  readonly classDepths: number[] = [];
  // Bracket depth for object and class heads, or -1 for a known type body.
  readonly memberBrackets: (number | undefined)[] = [];
  memberAt: number = -1; // next token at a member boundary, including after a name
  interfaceAt: number = -1;
  readonly headers: Header[] = [];
  // header() updates params from inside the scan loop.
  params: Header | null = null;
  body: Body | null = null;
  asyncArrow: number = -1;

  // Look-ahead and backward scan caches
  prevNewline: boolean = false;
  blockFrom: number = -1;
  blockFound: number = -1;
  // A generic-arrow probe after <a> can read // in JSX text as a
  // comment. Reuse the end for later probes on the same line.
  lineFrom: number = -1;
  lineEnd: number = -1;
  regexDead: Uint8Array | null = null; // memo of regex scans that failed (see slash.ts)

  // Results
  readonly ranges: number[] = [];
  readonly slashes: Slashes = [];
}

export const top = (s: State) => s.stack[s.stack.length - 1];

export const push = (s: State, kind: Bracket) => {
  s.stack.push(kind);
  s.declarations[s.stack.length] = undefined;
  s.ternaries[s.stack.length] = 0;
};

export const expectExpression = (s: State) => {
  s.regexAllowed = true;
  s.lastWord = '';
};
