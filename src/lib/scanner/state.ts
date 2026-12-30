// Holds the state of one scan and tracks bracket depth.
import { type Bracket, Mode, type Word } from './chars.js';
import type { ScanMetadata, Slashes } from './types.js';

// Avoid looking up the "-1" property on empty stacks.
export const last = <T>(stack: readonly T[]): T | undefined => (stack.length ? stack[stack.length - 1] : undefined);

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

class Frame {
  kind: Bracket | undefined = undefined; // opening delimiter or JSX context, undefined at depth zero
  ternaries = 0; // pending `?` tokens whose `:` is not a label or property separator
  declarationBrackets: number | undefined = undefined; // open `[` count at the declaration keyword
  memberBrackets: number | undefined = undefined; // open `[` count at a member list, -1 for a type body, undefined elsewhere
  isClassBody = false; // the brace opens a class, including a class expression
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
  lastWord: Word | '' = ''; // the previous token, if it was a word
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

  // One reusable frame per depth, including the root.
  frame = new Frame();
  depth = 0;
  readonly frames = [this.frame];

  // Keep these scan-wide. Type slots can outlive a pop, brackets saturates at zero,
  // scopes can share a depth, and typeArgStarts and pendingBodies have their own
  // limits (16, dropping the second entry, and 32 respectively).
  brackets: number = 0; // open `[` (they are not on the stack)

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
  memberAt: number = -1; // next token at a member boundary, including after a name
  interfaceAt: number = -1;
  // Lookahead can skip a group differently from the scan. A header's recorded
  // depth can differ from the depth at its `(`, so match it separately at `)`.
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
  readonly triviaEnds = new Map<number, number>(); // comment start to the end of the whitespace and comments from there
  regexDead: Uint8Array | null = null; // memo of regex scans that failed (see slash.ts)

  // Results
  readonly ranges: number[] = [];
  readonly slashes: Slashes = [];
}

export const push = (s: State, kind: Bracket) => {
  s.depth++;
  if (s.depth === s.frames.length) s.frames.push(new Frame());
  const frame = s.frames[s.depth];
  frame.kind = kind;
  frame.ternaries = 0;
  frame.declarationBrackets = undefined;
  frame.memberBrackets = undefined;
  frame.isClassBody = false;
  s.frame = frame;
};

export const pop = (s: State) => {
  s.depth--;
  s.frame = s.frames[s.depth];
};

export const expectExpression = (s: State) => {
  s.regexAllowed = true;
  s.lastWord = '';
};
