import type { StripOptions } from '../../..';
import {
  ASSIGNMENT_AFTER_NAME,
  Bracket,
  Char,
  CONTROL_KEYWORDS,
  ID_CODES,
  isIdPart,
  isIdStart,
  isLineTerminator,
  isSpace,
  isUnicodeSpace,
  KEYWORDS_BEFORE_EXPRESSION,
  KEYWORDS_BEFORE_OBJECT,
  Mode,
  REGEX_AFTER,
  TYPE_CONTINUATION,
  TYPE_CONTINUATION_CODES,
} from './chars';
import { ambiguousSlash, filterComments } from './filter';
import type { ScanMetadata, Slashes } from './types';

export interface ScanResult extends ScanMetadata {
  ranges: number[];
}

interface GroupResume {
  k: number;
  prev: number;
  closers: number[];
  braces: number;
}

interface TypeArgument {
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

/**
 * Returns the comment ranges in `input` as a flat array:
 * `[start, end, start, end, ...]`, with `end` exclusive.
 *
 * @param {String} input
 * @param {Boolean} jsx Recognize JSX. Turn this off for `.ts` sources, where
 *   `<T>value` is a type assertion.
 * @param {Boolean} typescript Apply TypeScript-only readings, such as `f<T> / x`
 *   being type arguments and a division. Defaults to `!jsx`.
 * @return {Number[]}
 */

export const scanComments = (input: string, jsx = true, typescript = !jsx, metadata?: ScanMetadata) => {
  const ranges: number[] = [];
  const len = input.length;
  const stack: Bracket[] = [];
  const top = () => stack[stack.length - 1];
  // Pending ternary `?` count for each bracket depth, so a `:` that closes a
  // ternary can be told from `case x:`, a label or a property name.
  const ternaries = [0];
  let ternaryColon = -1; // index of the last `:` that closed a ternary
  const push = (kind: Bracket) => {
    stack.push(kind);
    declarations[stack.length] = undefined;
    ternaries[stack.length] = 0;
  };
  let i = 0;
  let regexAllowed = true; // a `/` here starts a regex, and a `<` may start JSX
  let lastWord = ''; // the previous token, if it was a word
  let afterDot = false; // the previous token was a member access `.`
  let mode: Mode = Mode.Js;
  let tagAngles = 0; // depth of `<...>` type arguments inside a JSX tag name
  let declaring = false; // the previous word was `let`, `const` or `var`
  let binding = false; // the previous word was the name a declaration binds
  const declarations: (number | undefined)[] = []; // bracket depth of a declaration in each enclosing frame
  let afterComma = false; // the previous token was a `,`
  let scriptAwait = false; // a binding rules out module-level await
  let assertion = false; // the previous word was a TypeScript assertion operator
  let lastClosingTag = -1;
  let annotationBrackets = 0; // `brackets` when the type annotation started
  let returnType = false; // the annotation is a return type
  let brackets = 0; // open `[` (they are not on the stack)
  let typeAnnotation = -1; // stack depth of a declaration's type annotation (`let x: T`), or -1
  let importing = false; // the previous word was `import` or `from`
  let typeAlias = -1; // stack depth of a TypeScript `type X = ...` being read, or -1
  const typeArgStarts: TypeArgument[] = []; // `<` right after a name (`fn<T>`, `Box<T>`) and whether it follows `as`
  let typeArgEnd = -1; // index of a `>` that closed type arguments
  let afterAs = false; // the previous word is a name right after `as` or `satisfies`
  let afterClass = false; // the previous word is a name right after `class`, `interface`, `extends` or `implements`
  let regexDead: Uint8Array | null = null; // memo of regex scans that failed (see case Char.Slash)

  // A hashbang line is not a comment.
  if (input.charCodeAt(0) === Char.Hash && input.charCodeAt(1) === Char.Exclamation) {
    i = 2;
    while (i < len && !isLineTerminator(input.charCodeAt(i))) i++;
    if (i >= len) return ranges;
  }
  const codeStart = i;
  const slashes: Slashes = [];

  // Scans a template literal body from `i` (after the opening backtick or a `}`
  // closing an expression). Stops after the closing backtick, or after `${`.
  const templateBody = () => {
    while (i < len) {
      const c = input.charCodeAt(i);
      if (c === Char.Backslash) {
        i += 2;
      } else if (c === Char.Backtick) {
        i++;
        regexAllowed = false;
        lastWord = '';
        if (top() === Bracket.JsxTagTemplate) {
          // back to the tag that holds the template type
          stack.pop();
          mode = Mode.JsxTag;
        }
        return;
      } else if (c === Char.Dollar && input.charCodeAt(i + 1) === Char.BraceOpen) {
        i += 2;
        push(Bracket.TemplateExpr);
        regexAllowed = true;
        lastWord = '';
        return;
      } else {
        i++;
      }
    }
  };

  const lineComment = () => {
    let end = i + 2;
    while (end < len && !isLineTerminator(input.charCodeAt(end))) end++;
    ranges.push(i, end);
    i = end;
  };

  const blockComment = () => {
    const close = input.indexOf('*/', i + 2);
    // A stray opener may be part of a misread literal. Keep the entire tail.
    if (close < 0) {
      i = len;
      return;
    }
    if (metadata && mode === Mode.JsxTag && !tagAngles) {
      if (!metadata.tagComments) metadata.tagComments = new Set();
      metadata.tagComments.add(i);
    }
    ranges.push(i, close + 2);
    i = close + 2;
  };

  // Returns the end of the identifier at `k`, including `\uXXXX` and
  // `\u{X}` escapes.
  const identifierEnd = (k: number) => {
    while (k < len) {
      const d = input.charCodeAt(k);
      if (isIdPart(d)) {
        k++;
      } else if (d === Char.Backslash && input.charCodeAt(k + 1) === Char.LowerU) {
        if (input.charCodeAt(k + 2) === Char.BraceOpen) {
          const e = input.indexOf('}', k + 3);
          k = e < 0 ? len : e + 1;
        } else {
          k += 6;
        }
      } else {
        break;
      }
    }
    return Math.min(k, len);
  };

  // Whether the token before `at` is a `)`.
  const closesParen = (at: number) => input.charCodeAt(prevToken(at)) === Char.ParenClose;

  // `type T = string\nfoo()`: a token on a new line that cannot continue a
  // type alias or annotation ends it, unless the line before ends in a way
  // that needs more (`=`, `|`, `extends` and so on).
  const endTypeAtLineBreak = (start: number) => {
    if (typeAlias !== stack.length && typeAnnotation !== stack.length && declarations[stack.length] === undefined)
      return;
    const j = prevToken(start);
    if (prevNewline && !TYPE_CONTINUATION.has(lastWord) && '=|&<,([{:?'.indexOf(input[j]) < 0) {
      // a type cannot go on: a new statement starts (`let x: T\n<A>...</A>`)
      if (typeAlias === stack.length || typeAnnotation === stack.length) regexAllowed = true;
      typeAlias = -1;
      typeAnnotation = -1;
      declarations[stack.length] = undefined;
    }
  };

  // After an element closes: back to its parent's children, to the tag that
  // holds it as an attribute value, or to JavaScript.
  const afterElement = () => {
    if (top() === Bracket.JsxElement) {
      mode = Mode.JsxChildren;
    } else if (top() === Bracket.JsxAttrElement) {
      stack.pop();
      mode = Mode.JsxTag;
      tagAngles = 0;
    } else {
      mode = Mode.Js;
      regexAllowed = false;
      lastWord = '';
    }
  };

  // Decides whether a `{` at `at` opens a block or an object literal, from the
  // token before it (skipping whitespace and comments). The same test tells a
  // statement position from an expression position for `function` and `class`.
  // Finds the last character of the token before `at`, skipping whitespace
  // and comments. Sets `prevNewline` when a line break lies in between.
  let prevNewline = false;
  const prevToken = (at: number) => {
    let j = at - 1;
    let r = ranges.length - 1;
    prevNewline = false;
    for (;;) {
      for (; j >= codeStart; j--) {
        const d = input.charCodeAt(j);
        if (isLineTerminator(d)) prevNewline = true;
        else if (!isSpace(d) && !isUnicodeSpace(d) && d !== Char.VerticalTab && d !== Char.FormFeed) break;
      }
      if (r < 0 || ranges[r] <= j) break;
      if (
        input.charCodeAt(ranges[r - 1] + 1) === Char.Asterisk &&
        /[\n\r\u2028\u2029]/.test(input.slice(ranges[r - 1], ranges[r]))
      )
        prevNewline = true;
      j = ranges[r - 1] - 1; // skip back over a comment (it may end in spaces)
      r -= 2;
    }
    return j;
  };

  const isBlockBrace = (at = i) => {
    const j = prevToken(at);
    if (j < codeStart) return true;
    // `x as {}`, `x satisfies {}`: a type literal, a value after its `}`
    if (assertion && lastWord) return false;
    // After a value: `class A {`, `function f() {`.
    if (!regexAllowed) return true;
    const p = input.charCodeAt(j);
    if (lastWord) {
      // `return\n{}`: a line break ends the return statement
      if ((lastWord === 'return' || lastWord === 'yield') && prevNewline) return true;
      // Top-level await can span a line break. A regex following a block
      // or named declaration also admits the script reading of 'await'.
      if (lastWord === 'await' && !scope && prevNewline) {
        const brace = input[at] === '{' ? at : findBody(at);
        const end = brace < 0 ? -1 : skipGroup(brace);
        if (end >= 0) {
          const slash = skipTrivia(end);
          if (input[slash] === '/') {
            const close = skipLiteral(slash);
            if (close > 0) {
              const pattern = input.slice(slash + 1, close - 1).trim();
              if (pattern && !/^['"`]|;[^'"`]*['"`]|;$/.test(pattern)) return true;
            }
          }
        }
      }
      return !KEYWORDS_BEFORE_OBJECT.has(lastWord);
    }
    // After => only a literal brace starts a block. A function or class
    // starts the returned expression. Also distinguish class A<T> from a > {}.
    if (p === Char.GreaterThan)
      return input.charCodeAt(j - 1) === Char.Equals ? input.charCodeAt(at) === Char.BraceOpen : j === typeArgEnd;
    if (p === Char.ParenClose || p === Char.Semicolon || p === Char.BraceClose) return true;
    if (p === Char.BraceOpen) return top() === Bracket.Brace || top() === Bracket.ExpressionBody; // `{ {` is a block only inside a block
    if (p === Char.Colon) {
      // `c ? a : {`, or `a: {` in an object; `case 1: {` and labels are blocks
      return j !== ternaryColon && top() !== Bracket.ObjectBrace;
    }
    return false;
  };

  // Helpers that look ahead through TypeScript types. They skip strings and
  // comments, and stop after LOOKAHEAD tokens (whitespace and comments do not
  // count, so LF and CRLF behave the same) to keep the scan linear.
  const LOOKAHEAD = 256;
  const CLOSE: Partial<Record<number, number>> = {
    [Char.ParenOpen]: Char.ParenClose,
    [Char.BracketOpen]: Char.BracketClose,
    [Char.LessThan]: Char.GreaterThan,
    [Char.BraceOpen]: Char.BraceClose,
  };
  // The index after the first `*/` at or after `k`, or `len`. The last search
  // is remembered, so look-aheads over the same text stay linear.
  let blockFrom = -1;
  let blockFound = -1;
  const blockEnd = (k: number) => {
    if (blockFrom < 0 || k < blockFrom || (blockFound >= 0 && k > blockFound)) {
      blockFrom = k;
      blockFound = input.indexOf('*/', k);
    }
    return blockFound < 0 ? len : blockFound + 2;
  };

  // A generic-arrow probe after <a> can read // in JSX text as a
  // comment. Reuse the end for later probes on the same line.
  let lineFrom = -1;
  let lineEnd = -1;
  // Skips whitespace and comments from `k`.
  const skipTrivia = (k: number) => {
    for (;;) {
      const d = input.charCodeAt(k);
      if (isSpace(d) || isUnicodeSpace(d)) k++;
      else if (d === Char.Slash && input.charCodeAt(k + 1) === Char.Slash) {
        if (k < lineFrom || k >= lineEnd) {
          lineFrom = k;
          lineEnd = k + 2;
          while (lineEnd < len && !isLineTerminator(input.charCodeAt(lineEnd))) lineEnd++;
        }
        k = lineEnd;
      } else if (d === Char.Slash && input.charCodeAt(k + 1) === Char.Asterisk) {
        k = blockEnd(k + 2);
      } else return k;
    }
  };
  // Skips the string, template or regex literal at `k` (a quote or `/`) and
  // returns the index after it, or -1. Strings and regexes end at a line
  // break; a template may span lines but not more than LOOKAHEAD * 8
  // characters (CR not counted, so LF and CRLF agree).
  const skipLiteral = (k: number, through = k): number => {
    const q = input.charCodeAt(k);
    let budget = LOOKAHEAD * 8;
    let inClass = false;
    // A backtick in an interpolation starts a nested template. Keep its
    // brace depth separately so it cannot end the enclosing literal.
    let templates: number[] | undefined;
    let braces = 0;
    for (let e = k + 1; e < len; e++) {
      const d = input.charCodeAt(e);
      if (e > through && d !== Char.CarriageReturn && --budget < 0) return -1;
      if (braces) {
        if (d === Char.Backtick) {
          if (!templates) templates = [];
          templates.push(braces);
          braces = 0;
        } else if (d === Char.BraceOpen) braces++;
        else if (d === Char.BraceClose) braces--;
        else if (d === Char.DoubleQuote || d === Char.SingleQuote) {
          const after = skipLiteral(e, through);
          if (after < 0) return -1;
          e = after - 1;
        } else if (d === Char.Slash && (input[e + 1] === '/' || input[e + 1] === '*')) {
          e = skipTrivia(e) - 1;
        }
        continue;
      }
      if (d === Char.Backslash)
        e += input.charCodeAt(e + 1) === Char.CarriageReturn && input.charCodeAt(e + 2) === Char.LineFeed ? 2 : 1;
      else if (q !== Char.Backtick && isLineTerminator(d)) return -1;
      else if (q === Char.Slash && d === Char.BracketOpen) inClass = true;
      else if (q === Char.Slash && d === Char.BracketClose) inClass = false;
      else if (q === Char.Backtick && d === Char.Dollar && input[e + 1] === '{') {
        braces = 1;
        e++;
      } else if (d === q && !inClass) {
        if (!templates || !templates.length) return e + 1;
        braces = templates.pop() as number;
      }
    }
    return -1;
  };

  // From an opening `(`, `[`, `<` or `{` at `k`, returns the index after its
  // match, or -1. The `>` of `=>` does not close a `<`.
  // For tracked type arguments, Infinity means the budget ran out.
  // typeEnd resumes at frame.resume.k once the main scan reaches it.
  const skipGroup = (k: number, frame?: TypeArgument) => {
    let steps = 0;
    let prev = Char.ParenOpen; // the last significant character, to tell a regex from a division
    let closers: number[] = [];
    let braces = 0;
    if (frame && frame.resume) ({ k, prev, closers, braces } = frame.resume);
    while (k < len && ((frame && k <= i) || steps++ < LOOKAHEAD)) {
      k = skipTrivia(k);
      const d = input.charCodeAt(k);
      if (d === Char.DoubleQuote || d === Char.SingleQuote || d === Char.Backtick) {
        k = skipLiteral(k, frame ? i : k);
        if (k < 0) return -1;
        prev = Char.DoubleQuote;
        continue;
      }
      if (d === Char.Slash && REGEX_AFTER.indexOf(String.fromCharCode(prev)) >= 0) {
        // a regex literal in an argument: `extends f(/\)/)`
        k = skipLiteral(k);
        if (k < 0) return -1;
        prev = Char.DoubleQuote;
        continue;
      }
      if (isIdStart(d)) {
        // a word: after `typeof`, `return` and the like, a `/` starts a regex
        const w = k;
        while (k < len && isIdPart(input.charCodeAt(k))) k++;
        prev = KEYWORDS_BEFORE_EXPRESSION.has(input.slice(w, k)) ? Char.ParenOpen : Char.LowerA;
        continue;
      }
      // The arrow starts an expression even though a standalone '>' can
      // close a type argument list.
      prev = d === Char.GreaterThan && input[k - 1] === '=' ? Char.ParenOpen : d;
      if (d === Char.BraceOpen) braces++;
      if (d === Char.BraceClose) braces--;
      // a `<` still open at a closing bracket was a comparison: `f(a < b)`
      if (
        (d === Char.ParenClose || d === Char.BracketClose || d === Char.BraceClose) &&
        closers[closers.length - 1] === Char.GreaterThan
      ) {
        while (closers[closers.length - 1] === Char.GreaterThan) closers.pop();
      }
      if (CLOSE[d] !== undefined) closers.push(CLOSE[d]);
      else if (
        d === closers[closers.length - 1] &&
        !(d === Char.GreaterThan && input.charCodeAt(k - 1) === Char.Equals)
      ) {
        closers.pop();
        if (closers.length === 0) return k + 1;
      } else if (
        (d === Char.Semicolon && !braces) ||
        ((d === Char.ParenClose || d === Char.BracketClose || d === Char.BraceClose) &&
          d !== closers[closers.length - 1])
      ) {
        return -1; // a statement end (outside `{ a: 1; b: 2 }`) or an unmatched bracket: not a type
      }
      k++;
    }
    // A tracked type may outlive the lookahead budget. Resume from here
    // when the scanner catches up instead of rescanning the same prefix.
    if (frame && k < len) {
      frame.resume = { k, prev, closers, braces };
      return Infinity;
    }
    return -1;
  };

  const typeEnd = (opener: TypeArgument) => {
    if (opener.end === undefined || (opener.end === Infinity && i >= (opener.resume as GroupResume).k)) {
      opener.end = skipGroup(opener.at, opener);
    }
    return opener.end;
  };

  // Returns the index of the `{` that opens a function or class body, scanning
  // from `k` past a TypeScript return type (`: { a: 1 }`, `: Promise<{}>`) or
  // a class heritage clause (`extends B<{ a: 1 }>`), or -1.
  const findBody = (k: number, arrow = false) => {
    let steps = 0;
    let nestedBodies = 0;
    let typeNext = false; // the next `{` would be a type, not the body
    while (k < len && steps++ < LOOKAHEAD) {
      k = skipTrivia(k);
      const d = input.charCodeAt(k);
      if (d === Char.BraceOpen && !typeNext) {
        if (!nestedBodies) return k;
        nestedBodies--;
      }
      if (d === Char.BraceOpen || d === Char.ParenOpen || d === Char.BracketOpen || d === Char.LessThan) {
        const start = k;
        k = skipGroup(k);
        if (k < 0) return -1;
        // In ': (x: T) => U => ...' the first arrow belongs to the
        // return type. A parenthesized type such as ': (T | U)' ends here.
        if (arrow && d === Char.ParenOpen && input.startsWith('=>', skipTrivia(k))) {
          const first = skipTrivia(start + 1);
          const end = input[first] === '{' || input[first] === '[' ? skipGroup(first) : identifierEnd(first);
          if (
            first === k - 1 ||
            input.startsWith('...', first) ||
            (end > first && ':?,)'.includes(input[skipTrivia(end)]))
          ) {
            k = skipTrivia(k) + 2;
            typeNext = true;
            continue;
          }
        }
        typeNext = false;
      } else if (d === Char.Equals && input.charCodeAt(k + 1) === Char.GreaterThan) {
        if (arrow) return k;
        k += 2;
        typeNext = true;
      } else if (
        d === Char.Colon ||
        d === Char.Pipe ||
        d === Char.Ampersand ||
        d === Char.Comma ||
        d === Char.Question
      ) {
        // : | & , ?
        k++;
        typeNext = true;
      } else if (d === Char.Semicolon || d === Char.ParenClose || d === Char.BracketClose || d === Char.BraceClose) {
        return -1;
      } else if (d === Char.DoubleQuote || d === Char.SingleQuote || d === Char.Backtick) {
        // a string literal type
        k = skipLiteral(k);
        if (k < 0) return -1;
        typeNext = false;
      } else {
        // a word such as a type name, `extends`, `implements`, `keyof`
        const s0 = k;
        while (k < len && isIdPart(input.charCodeAt(k))) k++;
        if (k === s0) k++;
        const w = input.slice(s0, k);
        if (typeNext && (w === 'class' || w === 'function')) nestedBodies++;
        typeNext =
          w === 'keyof' || w === 'typeof' || w === 'extends' || (!typeNext && (w === 'implements' || w === 'is'));
      }
    }
    return -1;
  };

  // Whether the `type` word at `start` begins a TypeScript type alias:
  // `type Name<T> = ...` in statement position.
  const isTypeAlias = (start: number) => {
    if (!isBlockBrace(start)) return false;
    let k = skipTrivia(start + 4);
    if (!isIdStart(input.charCodeAt(k))) return false;
    while (k < len && isIdPart(input.charCodeAt(k))) k++;
    k = skipTrivia(k);
    if (input.charCodeAt(k) === Char.LessThan) {
      k = skipGroup(k);
      if (k < 0) return false;
      k = skipTrivia(k);
    }
    const n = input.charCodeAt(k + 1);
    return input.charCodeAt(k) === Char.Equals && n !== Char.Equals && n !== Char.GreaterThan;
  };

  // A `function` or `class` in expression position (`x = function () {}`):
  // its body `{` is pushed as EXPRESSION_BODY, so a `/` after the `}` is
  // division. `bodyAt` is the index of that `{`, found once the parameter list
  // of a function has closed (`depth` is the stack depth of the keyword).
  const pendingBodies: PendingBody[] = []; // nested: `function (a = function () {}) {}`
  let asyncInExpression = false;

  // Match function headers to bodies by parameter depth. A plain nested
  // function resets both keywords, even inside an async generator.
  let scope: Scope | null = null;
  const classDepths: number[] = [];
  // Bracket depth for object and class heads, or -1 for a known type body.
  const memberBrackets: (number | undefined)[] = [];
  let memberAt = -1; // next token at a member boundary, including after a name
  let interfaceAt = -1;
  const inMemberList = () => top() === Bracket.ObjectBrace || classDepths[classDepths.length - 1] === stack.length;
  const headers: Header[] = [];
  // header() updates params from inside the scan loop.
  let params = null as Header | null;
  let body: Body | null = null;
  let asyncArrow = -1;
  const header = (k: number, async: boolean, functionKeyword: boolean) => {
    k = skipTrivia(k);
    const generator = input.charCodeAt(k) === Char.Asterisk;
    if (generator) k = skipTrivia(k + 1);
    const name = k;
    if (input[k] === '#') k++;
    if (isIdStart(input.charCodeAt(k)) || input[k] === '\\') k = skipTrivia(identifierEnd(k));
    else if (ID_CODES[input.charCodeAt(k)] === 2 || input[k] === '.') {
      // Numeric property names include radix prefixes, exponents and BigInt.
      while (
        isIdPart(input.charCodeAt(k)) ||
        input[k] === '.' ||
        ((input[k] === '+' || input[k] === '-') && /[eE]/.test(input[k - 1]))
      )
        k++;
      k = skipTrivia(k);
    } else if (
      input.charCodeAt(k) === Char.BracketOpen ||
      input.charCodeAt(k) === Char.DoubleQuote ||
      input.charCodeAt(k) === Char.SingleQuote
    ) {
      k = input.charCodeAt(k) === Char.BracketOpen ? skipGroup(k) : skipLiteral(k);
      if (k < 0) return;
      k = skipTrivia(k);
    }
    // Type parameters belong to both named methods and anonymous arrows.
    const arrowOnly = async && !functionKeyword && k === name;
    if (typescript && input.charCodeAt(k) === Char.LessThan) {
      k = skipGroup(k);
      if (k < 0) return;
      k = skipTrivia(k);
    }
    if (input.charCodeAt(k) === Char.ParenOpen) {
      params = { at: k, depth: stack.length, async, generator, arrowOnly };
    } else if (async && input.startsWith('=>', k)) {
      asyncArrow = k + 1;
    }
  };

  // Only a decimal significand can take a signed exponent. In particular,
  // value1e+5 and 0x1E+5 are additions, even between comparison operators.
  const exponentSign = (k: number) => {
    if (input[k - 1] !== 'e' && input[k - 1] !== 'E') return false;
    let p = k - 2;
    while (p >= 0 && (ID_CODES[input.charCodeAt(p)] === 2 || input[p] === '_' || input[p] === '.')) p--;
    return !isIdPart(input.charCodeAt(p)) && /[0-9]/.test(input[p + 1] === '.' ? input[p + 2] : input[p + 1]);
  };

  // Whether the text from `k` to `end` can be type arguments: no operators
  // such as `&&`, `+` or `=` that only expressions have (`a < b && c > d`).
  const looksLikeTypeArguments = (k: number, end: number) => {
    let angles = 0;
    let previous = k - 1;
    const unnamed: number[] = [];
    const functionParams: number[] = [];
    let conditional = false;
    let groups = 0;
    while (k < end) {
      const d = input.charCodeAt(k);
      const n = input.charCodeAt(k + 1);
      if (d === Char.DoubleQuote || d === Char.SingleQuote || d === Char.Backtick) {
        k = skipLiteral(k, end);
        if (k < 0) return false;
        continue;
      }
      if (d === Char.Slash && (n === Char.Slash || n === Char.Asterisk)) {
        k = skipTrivia(k);
        continue;
      }
      if (isSpace(d) || isUnicodeSpace(d)) {
        k++;
        continue;
      }
      const prev = input[previous];
      if (d === Char.ParenOpen || d === Char.BracketOpen || d === Char.BraceOpen) {
        // Calls are expressions. Constructor types and import types can
        // have a word before '(' even at the top of an argument list.
        if (
          d === Char.ParenOpen &&
          !groups &&
          !angles &&
          isIdPart(input.charCodeAt(previous)) &&
          !/\b(?:new|import|keyof|extends|readonly|typeof)$/.test(input.slice(Math.max(0, previous - 8), previous + 1))
        )
          return false;
        groups++;
      } else if (d === Char.ParenClose || d === Char.BracketClose || d === Char.BraceClose) {
        groups--;
        if (functionParams[functionParams.length - 1] === groups) {
          functionParams.pop();
          if (!input.startsWith('=>', skipTrivia(k + 1))) return false;
        }
      }
      if (d === Char.LowerE && input.startsWith('extends', k) && !isIdPart(input.charCodeAt(k - 1))) conditional = true;
      if (d === Char.Question && (n === Char.Question || (!groups && !angles && !conditional))) return false;
      if (d === Char.LessThan) {
        // Size<<T>() => T> starts with two angles, but a << b >> is a shift.
        if (prev === '<') unnamed.push(angles);
        angles++;
      } else if (d === Char.GreaterThan && input[k - 1] !== '=') {
        angles--;
        if (unnamed[unnamed.length - 1] === angles) {
          unnamed.pop();
          if (input[skipTrivia(k + 1)] !== '(') return false;
          functionParams.push(groups);
        }
      }
      if (d === Char.Plus || d === Char.Minus) {
        const exponent = n >= Char.Digit0 && n <= Char.Digit9 && exponentSign(k);
        const mapped =
          (prev === ']' && input[skipTrivia(k + 1)] === '?') ||
          (prev === '{' && input.startsWith('readonly', skipTrivia(k + 1)));
        const negative =
          d === Char.Minus &&
          /[.0-9]/.test(input[skipTrivia(k + 1)]) &&
          ('<,:[(=?|&>'.includes(prev) ||
            /\b(?:extends|keyof)$/.test(input.slice(Math.max(0, previous - 7), previous + 1)));
        if (!exponent && !mapped && !negative) return false;
      }
      if (
        (d === Char.Ampersand && n === Char.Ampersand) ||
        (d === Char.Pipe && n === Char.Pipe) ||
        d === Char.Asterisk ||
        d === Char.Slash ||
        d === Char.Percent ||
        d === Char.Exclamation ||
        (d === Char.Equals && n !== Char.GreaterThan && !angles)
      )
        return false;
      if (d === Char.Equals && n === Char.GreaterThan && prev !== ')') return false;
      previous = k++;
    }
    return true;
  };

  // Whether the `<` at `i` starts the type parameters of an arrow function:
  // `<T extends X>(params): Type =>`.
  const isGenericArrow = () => {
    let k = skipGroup(i);
    if (k < 0) return false;
    k = skipTrivia(k);
    if (input.charCodeAt(k) !== Char.ParenOpen) return false;
    k = skipGroup(k);
    if (k < 0) return false;
    let steps = 0;
    k = skipTrivia(k);
    if (input.charCodeAt(k) === Char.Colon) {
      // a return type
      k++;
      while (k < len && steps++ < LOOKAHEAD) {
        k = skipTrivia(k);
        const d = input.charCodeAt(k);
        if (d === Char.Equals && input.charCodeAt(k + 1) === Char.GreaterThan) break;
        if (d === Char.ParenOpen || d === Char.LessThan || d === Char.BracketOpen || d === Char.BraceOpen) {
          k = skipGroup(k);
          if (k < 0) return false;
        } else if (d === Char.Semicolon || d === Char.Comma || d === Char.ParenClose || d === Char.BraceClose) {
          return false;
        } else {
          k++;
        }
      }
    }
    return input.charCodeAt(k) === Char.Equals && input.charCodeAt(k + 1) === Char.GreaterThan;
  };

  // Decides whether the `<` at `i` opens a JSX element. Returns the index just
  // after the tag name if it does, or -1.
  const jsxTagNameEnd = () => {
    let j = i + 1;
    j = skipTrivia(j); // `< p>`, `< /* c */ p>`
    const nameStart = j;
    if (!isIdStart(input.charCodeAt(j))) return -1;
    while (j < len) {
      const d = input.charCodeAt(j);
      if (isIdPart(d) || d === Char.Dot || d === Char.Minus || d === Char.Colon) j++;
      else break;
    }
    const name = input.slice(nameStart, j);
    const k = skipTrivia(j); // `<T /* c */,>`: comments count as space
    const spaced = k > j;
    const next = input.charCodeAt(k);

    // A tag name is followed by a space, `>`, `/`, `<` (type arguments) or `{` (spread).
    if (
      !spaced &&
      next !== Char.GreaterThan &&
      next !== Char.Slash &&
      next !== Char.LessThan &&
      next !== Char.BraceOpen
    )
      return -1;
    // `<const T,>` and `<const T extends X>(x) =>` are const type parameters,
    // while `<const a>...</const>` is an element.
    if (name === 'const' && spaced && isIdStart(next)) {
      const afterName = skipTrivia(identifierEnd(k));
      if (input.charCodeAt(afterName) === Char.Comma || isGenericArrow()) return -1;
    }
    // `<T,>`: a type parameter list.
    if (next === Char.Comma) return -1;
    // `<T = X>`: a type parameter default.
    if (next === Char.Equals && spaced) return input.charCodeAt(k + 1) === Char.GreaterThan ? j : -1;
    // `<T extends X>` is a type parameter, while `<Foo extends="x">` and
    // `<Foo extends disabled>...</Foo>` are elements with an `extends` attribute.
    if (spaced && input.startsWith('extends', k) && !isIdPart(input.charCodeAt(k + 7))) {
      const m = skipTrivia(k + 7);
      const after = input.charCodeAt(m);
      if (after === Char.Equals || after === Char.Slash || after === Char.GreaterThan) return j; // extends=, extends />, extends>
      // `<T extends X>(x: T) => x` is a generic arrow; anything else is an
      // element, as Babel tries JSX first (`<Foo extends bar>(hi)</Foo>`)
      return isGenericArrow() ? -1 : j;
    }
    // `<T>(x: T) => x`
    if (next === Char.GreaterThan && isGenericArrow()) return -1;
    return j;
  };

  while (i < len) {
    const c = input.charCodeAt(i);

    if (mode === Mode.JsxChildren) {
      // JSX text runs until `{` or `<`. Nothing in it is a comment.
      if (c === Char.BraceOpen) {
        push(Bracket.JsxChildExpr);
        mode = Mode.Js;
        regexAllowed = true;
        lastWord = '';
        i++;
      } else if (c === Char.LessThan) {
        const slash = skipTrivia(i + 1);
        if (
          input.charCodeAt(slash) === Char.Slash &&
          input.charCodeAt(slash + 1) !== Char.Slash &&
          input.charCodeAt(slash + 1) !== Char.Asterisk
        ) {
          // closing tag, which may hold spaces and comments: `< /p /* > */>`
          i++;
          while (i < len && input.charCodeAt(i) !== Char.GreaterThan) {
            const d = input.charCodeAt(i);
            if (d === Char.Slash && input.charCodeAt(i + 1) === Char.Slash) lineComment();
            else if (d === Char.Slash && input.charCodeAt(i + 1) === Char.Asterisk) blockComment();
            else i++;
          }
          i++;
          if (top() === Bracket.JsxElement) stack.pop();
          afterElement();
        } else {
          mode = Mode.JsxTag;
          tagAngles = 0;
          i++;
        }
      } else {
        i++;
        while (i < len) {
          const d = input.charCodeAt(i);
          if (d === Char.BraceOpen || d === Char.LessThan) break;
          i++;
        }
      }
      continue;
    }

    if (mode === Mode.JsxTag) {
      // Inside an opening tag: attributes, strings, `{expressions}`, comments.
      if (c === Char.Backtick && tagAngles > 0) {
        // a template literal type: `<Box<\`x${/* c */ T}\`>`, read by the JS mode
        push(Bracket.JsxTagTemplate);
        mode = Mode.Js;
        i++;
        templateBody();
      } else if ((c === Char.DoubleQuote || c === Char.SingleQuote) && tagAngles > 0) {
        // a string or template type in type arguments, with escapes: `<Box<"a\"">`
        i++;
        while (i < len && input.charCodeAt(i) !== c) i += input.charCodeAt(i) === Char.Backslash ? 2 : 1;
        i++;
      } else if (c === Char.DoubleQuote || c === Char.SingleQuote) {
        // a JSX attribute string has no escapes
        const end = input.indexOf(c === Char.DoubleQuote ? '"' : "'", i + 1);
        i = end < 0 ? len : end + 1;
      } else if (c === Char.BraceOpen) {
        push(Bracket.JsxAttrExpr);
        mode = Mode.Js;
        regexAllowed = true;
        lastWord = '';
        i++;
      } else if (c === Char.Slash) {
        const n = input.charCodeAt(i + 1);
        if (n === Char.Slash) {
          lineComment();
        } else if (n === Char.Asterisk) {
          blockComment();
        } else if (tagAngles === 0 && input.charCodeAt(skipTrivia(i + 1)) === Char.GreaterThan) {
          // self-closing tag, also `<A / >` and `<A / /* c */ >`
          i++;
          while (input.charCodeAt(i) !== Char.GreaterThan) {
            if (input.charCodeAt(i) === Char.Slash && input.charCodeAt(i + 1) === Char.Slash) lineComment();
            else if (input.charCodeAt(i) === Char.Slash) blockComment();
            else i++;
          }
          i++;
          afterElement();
        } else {
          i++;
        }
      } else if (c === Char.LessThan && tagAngles === 0 && input.charCodeAt(prevToken(i)) === Char.Equals) {
        // an element as an attribute value: `<X a=<Y>...</Y> />`
        push(Bracket.JsxAttrElement);
        mode = Mode.Js;
        regexAllowed = true;
        lastWord = '';
      } else if (c === Char.LessThan) {
        tagAngles++;
        i++;
      } else if (c === Char.GreaterThan && tagAngles > 0 && input.charCodeAt(i - 1) === Char.Equals) {
        i++; // the `>` of `=>` in a type argument: `<Box<() => void> />`
      } else if (c === Char.GreaterThan) {
        i++;
        if (tagAngles > 0) {
          tagAngles--;
        } else {
          push(Bracket.JsxElement);
          mode = Mode.JsxChildren;
        }
      } else {
        i++;
      }
      continue;
    }

    // JavaScript / TypeScript
    // Unicode spaces such as U+00A0 are whitespace too
    if (isSpace(c) || c === Char.VerticalTab || c === Char.FormFeed || isUnicodeSpace(c)) {
      i++;
      continue;
    }

    // Annex B line comments are kept verbatim, including any apparent
    // comment markers in their text. '-->' requires a line boundary.
    if (
      (c === Char.LessThan && input.startsWith('<!--', i)) ||
      (c === Char.Minus && input.startsWith('-->', i) && (prevToken(i) < codeStart || prevNewline))
    ) {
      const start = i;
      while (i < len && !isLineTerminator(input.charCodeAt(i))) i++;
      // After a value, modules can read '<!--' as '< ! --'. If the line
      // could open a multiline literal, JSX element or block comment, the
      // two readings may never synchronize again. Keep the remaining text.
      if (c === Char.LessThan && !regexAllowed && i < len) {
        const tail = input.slice(start + 4, i);
        const block = tail.lastIndexOf('/*');
        if (
          tail.includes('`') ||
          tail.endsWith('\\') ||
          (jsx && tail.includes('<')) ||
          (block >= 0 && tail.indexOf('*/', block + 2) < 0)
        )
          break;
      }
      continue;
    }

    // A concise arrow body ends at a separator in the enclosing expression
    // or an ASI boundary before another statement.
    const asi =
      scope &&
      scope.concise &&
      !regexAllowed &&
      (c === Char.BraceOpen || (c === Char.Exclamation && input[i + 1] !== '=')) &&
      (prevToken(i), prevNewline);
    while (
      scope &&
      scope.concise &&
      scope.depth === stack.length &&
      scope.brackets === brackets &&
      (asi ||
        c === Char.Comma ||
        c === Char.Semicolon ||
        c === Char.ParenClose ||
        c === Char.BracketClose ||
        c === Char.BraceClose ||
        (c === Char.Colon && scope.ternary === ternaries[stack.length]))
    ) {
      scope = scope.parent;
    }

    if (isIdStart(c) || (c === Char.Backslash && input.charCodeAt(i + 1) === Char.LowerU)) {
      const start = i;
      if (c === Char.Backslash) i = identifierEnd(i);
      else i++;
      for (; i < len; ) {
        const d = input.charCodeAt(i);
        if (d < 128 && ID_CODES[d] !== 0) i++;
        else if (d === Char.Backslash || d >= 128) {
          i = identifierEnd(i); // non-ASCII, and `\u0061` and `\u{61}` escapes
          break;
        } else break;
      }
      const word = input.slice(start, i);
      // An identifier cannot continue a complete expression across ASI,
      // except for binary operators and TypeScript assertions.
      if (
        scope &&
        scope.concise &&
        !regexAllowed &&
        !afterDot &&
        word !== 'in' &&
        word !== 'instanceof' &&
        word !== 'as' &&
        word !== 'satisfies' &&
        (prevToken(start), prevNewline)
      ) {
        while (scope && scope.concise && scope.depth === stack.length && scope.brackets === brackets)
          scope = scope.parent;
      }
      if (
        (typeAlias === stack.length || typeAnnotation === stack.length || declarations[stack.length] !== undefined) &&
        !afterDot &&
        !TYPE_CONTINUATION.has(word)
      )
        endTypeAtLineBreak(start);
      if (afterDot) {
        // `a.return / 2`: a property name, not a keyword
        regexAllowed = false;
        lastWord = '';
        declaring = false;
        importing = false;
        binding = false;
      } else {
        if (memberBrackets[stack.length] === brackets) {
          // A method body or an implicit semicolon can also start a new
          // member. An initializer after '=' still admits JSX on a new line.
          const prev = prevToken(start);
          if (start === memberAt || input.charCodeAt(prev) === Char.BraceClose || (prevNewline && !regexAllowed)) {
            memberAt = skipTrivia(i); // new <T>, abstract new<T>, m?<T>
          }
        }
        if (word === 'function' || word === 'class') {
          if (word === 'function') header(i, lastWord === 'async', true);
          // `export default function () {}` is a declaration
          const inExpression =
            lastWord === 'async' ? asyncInExpression : lastWord !== 'default' && regexAllowed && !isBlockBrace(start);
          // `{ function: 0 }` and `{ class: 1 }` are property names
          const next = input.charCodeAt(skipTrivia(i));
          // Class declarations inside a function can contain ordinary methods too.
          const isClass = word === 'class' && next !== Char.ParenOpen;
          if (
            (isClass || (word === 'function' && inExpression)) &&
            next !== Char.Colon &&
            next !== Char.Comma &&
            next !== Char.BraceClose &&
            next !== Char.Equals &&
            next !== Char.Semicolon &&
            next !== Char.ParenClose
          ) {
            if (pendingBodies.length >= 32) pendingBodies.shift(); // keep the list short
            pendingBodies.push(
              isClass
                ? { isClass, inExpression, bodyAt: findBody(i) }
                : { isClass, inExpression, depth: stack.length, bodyAt: -2 },
            );
          }
        } else if (word === 'async') {
          if (!params || i > params.at) header(i, true, false);
          asyncInExpression = regexAllowed && lastWord !== 'default' && !isBlockBrace(start);
        } else if (word === 'interface' && jsx && typescript && isIdStart(input.charCodeAt(skipTrivia(i)))) {
          interfaceAt = findBody(i);
        } else if (word === 'type' && isTypeAlias(start)) {
          typeAlias = stack.length;
        }
        // `of` is a keyword only in `for (... of ...)`; elsewhere `of / 2` is division
        const label = lastWord === 'break' || lastWord === 'continue';
        afterAs = assertion && !!lastWord;
        assertion =
          typescript &&
          (word === 'as' || word === 'satisfies') &&
          !regexAllowed &&
          !declaring &&
          lastWord !== 'class' &&
          lastWord !== 'interface' &&
          lastWord !== 'enum' &&
          lastWord !== 'namespace' &&
          (prevToken(start), !prevNewline);
        afterClass =
          lastWord === 'class' || lastWord === 'interface' || lastWord === 'extends' || lastWord === 'implements';
        const prevBinding = binding;
        // `let a, b`: a name after a comma of the declaration itself, not one
        // inside `[a, b]` or `Map<K, V>`
        binding = declaring || (afterComma && brackets === declarations[stack.length] && typeArgStarts.length === 0);
        afterComma = false;
        let keyword = KEYWORDS_BEFORE_EXPRESSION.has(word);
        if (word === 'await' || word === 'yield') {
          const next = skipTrivia(i);
          const d = input.charCodeAt(next);
          // In scripts an unbound name can also be used as a divisor.
          // A binding, shorthand or assignment excludes module-level await.
          if (
            word === 'await' &&
            !scope &&
            !afterAs &&
            typeAlias < 0 &&
            typeAnnotation < 0 &&
            (binding ||
              lastWord === 'function' ||
              lastWord === 'class' ||
              d === Char.ParenClose ||
              d === Char.BracketClose ||
              (d === Char.BraceClose && top() === Bracket.ObjectBrace) ||
              d === Char.Comma ||
              (!inMemberList() &&
                (d === Char.Semicolon ||
                  d === Char.Equals ||
                  (d === Char.Dot && ID_CODES[input.charCodeAt(next + 1)] !== 2) ||
                  ASSIGNMENT_AFTER_NAME.test(input.slice(next, next + 4)))))
          )
            scriptAwait = true;
          keyword = word === 'yield' ? !!scope && scope.generator : scope ? scope.async : !scriptAwait;
          if (
            afterClass ||
            lastWord === 'enum' ||
            lastWord === 'namespace' ||
            (top() === Bracket.ForParen && input.startsWith('of', next) && !isIdPart(input.charCodeAt(next + 2)))
          )
            keyword = false;
          if (keyword && !scope && jsx && d === Char.LessThan) {
            // A paired JSX element needs a closing tag somewhere ahead.
            if (lastClosingTag < 0) lastClosingTag = input.lastIndexOf('</') + 1;
            const name = skipTrivia(next + 1);
            if (
              lastClosingTag <= next &&
              isIdStart(input.charCodeAt(name)) &&
              input.charCodeAt(skipTrivia(identifierEnd(name))) === Char.GreaterThan
            )
              keyword = false;
          }
        }
        regexAllowed =
          (keyword &&
            !afterAs &&
            // `of` is a keyword only after a binding in `for (const x of`, not in `for (of / 2;;)`
            // (and after a destructuring pattern: `for (const {x} of`)
            (word !== 'of' ||
              (top() === Bracket.ForParen &&
                (!regexAllowed || prevBinding || input.charCodeAt(prevToken(start)) === Char.BraceClose)))) ||
          // nothing can follow these but a new statement: `break\n/re/`, `break L\n/re/`, `let x\n/re/`
          word === 'debugger' ||
          word === 'break' ||
          word === 'continue' ||
          binding ||
          label;
        declaring = word === 'let' || word === 'const' || word === 'var';
        if (declaring) {
          // A property key like { let: 0, x: 1 } must not turn x into a binding.
          const next = input.charCodeAt(skipTrivia(i));
          declaring =
            isIdStart(next) || next === Char.BracketOpen || next === Char.BraceOpen || next === Char.Backslash;
        }
        if (declaring) declarations[stack.length] = brackets;
        importing = word === 'import' || word === 'from';
        // `for await (` is a `for (`
        lastWord = word === 'await' && lastWord === 'for' ? 'for' : word;
      }
      afterDot = false;
      continue;
    }

    if (c >= Char.Digit0 && c <= Char.Digit9) {
      i++;
      while (i < len) {
        const d = input.charCodeAt(i);
        if (isIdPart(d) || d === Char.Dot) i++;
        else break;
      }
      regexAllowed = false;
      lastWord = '';
      afterDot = false;
      declaring = false;
      importing = false;
      binding = false;
      afterComma = false;
      continue;
    }

    // `type T = string\n(x) / 2`: the alias ended at the line break
    if (
      (typeAlias === stack.length ||
        typeAnnotation === stack.length ||
        (declarations[stack.length] !== undefined && c !== Char.LessThan)) &&
      c !== Char.Slash &&
      !TYPE_CONTINUATION_CODES[c]
    )
      endTypeAtLineBreak(i);

    const wasDot: boolean = afterDot;
    afterDot = false;
    const wasDeclaring = declaring;
    const wasImporting = importing;
    const wasBinding = binding;
    const wasComma: boolean = afterComma;
    declaring = false;
    importing = false;
    binding = false;
    afterComma = false;

    switch (c) {
      case Char.Slash: {
        const n = input.charCodeAt(i + 1);
        if (n === Char.Slash || n === Char.Asterisk) {
          if (n === Char.Slash) lineComment();
          else blockComment();
          // `a. /* c */ default`: a comment changes nothing
          afterDot = wasDot;
          declaring = wasDeclaring;
          importing = wasImporting;
          binding = wasBinding;
          afterComma = wasComma;
          continue;
        }
        // a type alias cannot continue with `/`: `type T = string\n/re/` is a new statement
        if (typeAlias === stack.length || typeAnnotation === stack.length) {
          typeAlias = -1;
          typeAnnotation = -1;
          regexAllowed = true;
        }
        if (regexAllowed) {
          // A regex literal must close on the same line. If it does not, treat
          // the `/` as division.
          // Positions (and class state) from which a scan already failed are
          // remembered, so repeated failures on one line stay linear.
          const scanRegex = (mark: boolean) => {
            let j = i + 1;
            let inClass = false;
            while (j < len) {
              const d = input.charCodeAt(j);
              if (d === Char.LineFeed || d === Char.CarriageReturn) return -1;
              const bit = inClass ? 2 : 1;
              if (regexDead !== null && regexDead[j] & bit) return -1;
              if (mark) (regexDead as Uint8Array)[j] |= bit;
              // Skip the escaped character, treating CRLF as one, as in strings.
              if (d === Char.Backslash)
                j +=
                  input.charCodeAt(j + 1) === Char.CarriageReturn && input.charCodeAt(j + 2) === Char.LineFeed ? 2 : 1;
              else if (d === Char.BracketOpen) inClass = true;
              else if (d === Char.BracketClose) inClass = false;
              else if (d === Char.Slash && !inClass) return j;
              j++;
            }
            return -1;
          };
          let j = scanRegex(false);
          const closed = j >= 0;
          if (!closed) {
            // mark the failed path, so a later scan that joins it stops at once
            if (regexDead === null) regexDead = new Uint8Array(len);
            scanRegex(true);
          }
          // Probe only at top level without a known await binding. Check
          // what follows the apparent regex before using clues inside it,
          // since even /a+;[//]"/ is a valid regex.
          if (lastWord === 'await' && !scope && !scriptAwait) {
            if (closed) {
              const next = input.charCodeAt(j + 1);
              let first = i + 1;
              while (first < j && isSpace(input.charCodeAt(first))) first++;
              // The apparent closing slash can be inside 'src/foo/*', or
              // start a regex operand or a trailing block comment.
              const flagsEnd = identifierEnd(j + 1);
              const marker = input.startsWith('/*', flagsEnd) || next === Char.Asterisk || next === Char.Slash;
              if (
                /[^dgimsuvy]/.test(input.slice(j + 1, flagsEnd)) ||
                (marker && /^[^;[\\]*;[^'"`]*['"`]/.test(input.slice(first, j))) ||
                (first === j && next === Char.BracketOpen) ||
                (n === Char.Equals && ID_CODES[input.charCodeAt(skipTrivia(j + 1))] === 2)
              ) {
                j = -1;
              } else if (next === Char.Asterisk) {
                const slash = input.indexOf('/', j + 2);
                if (slash > j + 2 && input.charCodeAt(slash - 1) === Char.Asterisk) {
                  // In a module /a/*b*/c/ is a product of two regexes and b.
                  const after = skipTrivia(slash + 1);
                  if (after === len || ';,)]}'.includes(input[after])) j = -1;
                }
              }
            }
            // Remember the script reading so rejected regex probes cannot
            // repeatedly scan the same suffix. A leading /= may be a regex.
            if (j < 0) scriptAwait = true;
          }
          if (j >= 0) {
            if (ambiguousSlash(input, i, true)) slashes.push(i, true);
            i = j + 1;
            while (i < len && isIdPart(input.charCodeAt(i))) i++; // flags
            regexAllowed = false;
            lastWord = '';
            continue;
          }
        }
        if (ambiguousSlash(input, i, false)) slashes.push(i, false);
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;
      }

      case Char.DoubleQuote:
      case Char.SingleQuote: {
        let j = i + 1;
        while (j < len) {
          const d = input.charCodeAt(j);
          if (d === c) {
            j++;
            break;
          }
          if (d === Char.Backslash) {
            j += input.charCodeAt(j + 1) === Char.CarriageReturn && input.charCodeAt(j + 2) === Char.LineFeed ? 3 : 2;
            continue;
          }
          if (d === Char.LineFeed || d === Char.CarriageReturn) break; // unterminated: recover at the end of the line
          j++;
        }
        i = j;
        // `import "x"` and `from "x"` end a declaration: `import "x"\n/re/`
        regexAllowed = wasImporting;
        lastWord = '';
        continue;
      }

      case Char.Backtick:
        i++;
        templateBody();
        continue;

      case Char.Asterisk: // generator method: *name()
        if (
          (!params || i > params.at) &&
          (top() === Bracket.Brace || top() === Bracket.ObjectBrace || top() === Bracket.ExpressionBody)
        ) {
          header(i, false, false);
        }
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;

      case Char.BraceOpen: {
        let typeBody = false;
        if (jsx && typescript) {
          const prev = prevToken(i);
          typeBody =
            i === interfaceAt ||
            typeAlias === stack.length ||
            (input.charCodeAt(prev) === Char.Colon &&
              prev !== ternaryColon &&
              (typeAnnotation === stack.length ||
                top() === Bracket.Paren ||
                memberBrackets[stack.length] === -1 ||
                classDepths[classDepths.length - 1] === stack.length));
        }
        if (body && i === body.at) {
          scope = { parent: scope, depth: stack.length, async: body.async, generator: body.generator };
          body = null;
        }
        for (let b = pendingBodies.length - 1; b >= 0; b--) {
          const at = pendingBodies[b].bodyAt;
          if (at === -1 || (at >= 0 && at < i)) pendingBodies.splice(b, 1);
        }
        const bodyIndex = pendingBodies.findIndex((b) => b.bodyAt === i);
        if (bodyIndex >= 0) {
          const pending = pendingBodies[bodyIndex];
          pendingBodies.splice(bodyIndex, 1);
          if (pending.isClass) classDepths.push(stack.length + 1);
          if (typeAnnotation === stack.length) typeAnnotation = -1; // the return type ended
          push(pending.inExpression ? Bracket.ExpressionBody : Bracket.Brace);
        } else {
          const block = isBlockBrace();
          if (block && typeAnnotation === stack.length) typeAnnotation = -1; // `function f(): T {`
          push(block ? Bracket.Brace : Bracket.ObjectBrace);
        }
        if (typeBody) {
          memberBrackets[stack.length] = -1;
        } else if (jsx && typescript && inMemberList()) {
          // Object literals and type literals share member syntax. Track
          // only the head, since a value after ':' or '=' can contain JSX.
          memberBrackets[stack.length] = brackets;
          memberAt = skipTrivia(i + 1);
        }
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;
      }

      case Char.BraceClose: {
        i++;
        const kind = top();
        if (kind === Bracket.TemplateExpr) {
          stack.pop();
          templateBody();
          continue;
        }
        if (kind === Bracket.JsxChildExpr) {
          stack.pop();
          mode = Mode.JsxChildren;
          continue;
        }
        if (kind === Bracket.JsxAttrExpr) {
          stack.pop();
          mode = Mode.JsxTag;
          continue;
        }
        // A signature's return annotation may end at the closing brace,
        // without a semicolon. Do not reuse it in a later sibling object.
        if (typeAnnotation === stack.length) typeAnnotation = -1;
        if (memberBrackets[stack.length] !== undefined) memberBrackets[stack.length] = undefined;
        if (classDepths[classDepths.length - 1] === stack.length) classDepths.pop();
        if (kind === Bracket.Brace || kind === Bracket.ObjectBrace || kind === Bracket.ExpressionBody) stack.pop();
        if (scope && !scope.concise && scope.depth === stack.length) scope = scope.parent;
        // `{} / 2` and `function () {} / 2` are division, while
        // `if (a) {} /re/.test(s)` and `function f() {} /re/` are regexes
        regexAllowed = kind === Bracket.Brace;
        lastWord = '';
        continue;
      }

      case Char.ParenOpen:
        if (params && i === params.at) {
          headers.push(params);
          params = null;
        }
        if (CONTROL_KEYWORDS.has(lastWord) && !inMemberList())
          push(lastWord === 'for' ? Bracket.ForParen : Bracket.ControlParen);
        else push(Bracket.Paren);
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;

      case Char.ParenClose: {
        i++;
        const kind = top();
        if (kind === Bracket.Paren || kind === Bracket.ControlParen || kind === Bracket.ForParen) {
          stack.pop();
          regexAllowed = kind !== Bracket.Paren;
          const h = headers[headers.length - 1];
          if (h && h.depth === stack.length) {
            headers.pop();
            let k = skipTrivia(i);
            if (typescript && input.charCodeAt(k) === Char.Colon) k = findBody(k, h.arrowOnly);
            if (input.startsWith('=>', k)) asyncArrow = k + 1;
            else if (input.charCodeAt(k) === Char.BraceOpen && (!h.arrowOnly || inMemberList())) {
              body = { at: k, async: h.async && !h.arrowOnly, generator: h.generator };
            }
          } else if (kind === Bracket.Paren && inMemberList()) {
            // Only a member list can contain a method. A call followed by
            // a standalone block across a line break keeps the outer scope.
            let at = skipTrivia(i);
            if (typescript && input[at] === ':') at = findBody(at);
            // A parenthesized return type may end immediately before the
            // body already matched by an async or generator header.
            if (input.charCodeAt(at) === Char.BraceOpen && (!body || body.at !== at)) {
              body = { at, async: false, generator: false };
            }
          }
          // the parameter list of a function expression has closed
          for (const b of pendingBodies) {
            if (b.bodyAt === -2 && b.depth === stack.length) b.bodyAt = findBody(i);
          }
          // drop bodies that were not found or already passed
          for (let b = pendingBodies.length - 1; b >= 0; b--) {
            const at = pendingBodies[b].bodyAt;
            if (at === -1 || (at >= 0 && at < i) || (at === -2 && (pendingBodies[b].depth as number) > stack.length))
              pendingBodies.splice(b, 1);
          }
        } else {
          regexAllowed = false;
        }
        lastWord = '';
        continue;
      }

      case Char.BracketOpen:
        brackets++;
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;

      case Char.BracketClose:
        if (brackets > 0) brackets--;
        i++;
        regexAllowed = false;
        lastWord = '';
        continue;

      case Char.Dot:
        if (input.charCodeAt(i + 1) === Char.Dot && input.charCodeAt(i + 2) === Char.Dot) {
          // `...typeof /re/`: spread
          i += 3;
        } else {
          i++;
          afterDot = true;
        }
        regexAllowed = true;
        lastWord = '';
        continue;

      case Char.Plus:
      case Char.Minus:
        // `x++ / 2`: postfix `++` and `--` keep the previous state
        if (input.charCodeAt(i + 1) === c) {
          i += 2;
          lastWord = '';
          continue;
        }
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;

      case Char.Exclamation:
        i++;
        // `a! / b`: a TypeScript non-null assertion keeps the previous state;
        // after a line break, `x\n!/re/` is a new statement
        if ((!regexAllowed || wasBinding) && input.charCodeAt(i) !== Char.Equals && (prevToken(i - 1), !prevNewline)) {
          lastWord = '';
          binding = wasBinding; // `let x!: number`
          continue;
        }
        regexAllowed = true;
        lastWord = '';
        continue;

      case Char.Hash:
        if (isIdStart(input.charCodeAt(i + 1))) {
          // `this.#return / 2`: a private name
          i++;
          while (i < len && isIdPart(input.charCodeAt(i))) i++;
          regexAllowed = false;
          lastWord = '';
          continue;
        }
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;

      case Char.GreaterThan: {
        // `fn<T> / n` and `x as Box<T> / d`: in TypeScript a `>` closing type
        // arguments is a value. In JavaScript `a<b>/re/` is a comparison and a
        // regex, so without the `typescript` flag only `as Box<T>` counts.
        const n = input.charCodeAt(i + 1);
        const opener = typeArgStarts[typeArgStarts.length - 1];
        if (opener) typeEnd(opener);
        if (input.charCodeAt(i - 1) === Char.Equals) {
          // the `>` of `=>`: `A<() => B>`
          // Function types do not introduce a runtime scope.
          const typeArrow =
            typescript &&
            (typeAnnotation >= 0 ||
              typeAlias >= 0 ||
              (opener && (opener.end as number) > i + 1 && input[prevToken(i - 1)] === ')'));
          if (i === asyncArrow || !typeArrow) {
            const at = skipTrivia(i + 1);
            const async = i === asyncArrow;
            if (input.charCodeAt(at) === Char.BraceOpen) body = { at, async, generator: false };
            else
              scope = {
                parent: scope,
                depth: stack.length,
                brackets,
                ternary: ternaries[stack.length],
                concise: true,
                async,
                generator: false,
              };
          }
          i++;
          regexAllowed = true;
          lastWord = '';
          continue;
        }
        // A generic function type can open after '<', ',' or 'new', where
        // there is no name to push. Its '>' must not consume the outer list.
        if (opener && (opener.end as number) > i + 1) {
          i++;
          regexAllowed = true;
          lastWord = '';
          continue;
        }
        if (opener && n !== Char.Equals && opener.end === i + 1 && looksLikeTypeArguments(opener.at + 1, i)) {
          typeArgStarts.pop();
          // `class A<T> {` is a block; in JavaScript `a<b> {}` is a comparison and an object
          const certain = opener.as || opener.cls || (typescript && input[skipTrivia(i + 1)] !== '{');
          if (certain) typeArgEnd = i;
          i++;
          regexAllowed = !certain || !(typescript || opener.as);
          lastWord = '';
          continue;
        }
        // A method type parameter can have a default even when its own
        // contents are not valid as standalone type arguments.
        if (opener && opener.end === i + 1) typeArgStarts.pop();
        else typeArgStarts.length = 0;
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;
      }

      case Char.LessThan: {
        // TypeScript accepts type arguments after a member, call or literal,
        // including arr[0]<T> and fn!<T>. A postfix update ends that chain.
        if (
          !regexAllowed &&
          (isIdPart(input.charCodeAt(i - 1)) || (typescript && !'+-'.includes(input[prevToken(i)])))
        ) {
          // Keep the outer delimiter even if deeply nested types exceed the cap.
          if (typeArgStarts.length >= 16) typeArgStarts.splice(1, 1);
          const outer = typeArgStarts[typeArgStarts.length - 1];
          typeArgStarts.push({
            at: i,
            as: afterAs || (outer !== undefined && outer.as),
            cls: afterClass,
            depth: stack.length,
            end: undefined,
          });
        }
        if (input.charCodeAt(i + 1) === Char.LessThan) {
          i += 2;
          regexAllowed = true;
          lastWord = '';
          continue;
        }
        // A generic call or construct signature has no arrow to distinguish
        // it from a tag. At member depth the type context already decides.
        if (jsx && regexAllowed && i !== memberAt && memberBrackets[stack.length] !== -1) {
          if (input.charCodeAt(skipTrivia(i + 1)) === Char.GreaterThan) {
            // fragment `<>`, `< >` or `< /* c */ >`
            push(Bracket.JsxElement);
            mode = Mode.JsxChildren;
            i++;
            while (input.charCodeAt(i) !== Char.GreaterThan) {
              if (input.charCodeAt(i) === Char.Slash && input.charCodeAt(i + 1) === Char.Slash) lineComment();
              else if (input.charCodeAt(i) === Char.Slash) blockComment();
              else i++;
            }
            i++;
            continue;
          } else {
            if (jsxTagNameEnd() >= 0) {
              // the tag mode reads the name, and any comment before it: `< /* c */ A>`
              mode = Mode.JsxTag;
              tagAngles = 0;
              i++;
              continue;
            }
          }
        }
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;
      }

      case Char.Question: {
        if (i === memberAt) memberAt = skipTrivia(i + 1);
        i++;
        const n = input.charCodeAt(i);
        if (n === Char.Question) {
          // `??`, `??=`
          i++;
        } else if (
          n === Char.Dot &&
          !(input.charCodeAt(i + 1) >= Char.Digit0 && input.charCodeAt(i + 1) <= Char.Digit9)
        ) {
          i++;
          afterDot = true; // `a?.default / 2`: a property name follows
        } else {
          // A ternary, unless a TypeScript optional marker: `x?: T`, `(x?)`, `(x?, y)`, `x? = 1`
          let k = i;
          while (k < len && isSpace(input.charCodeAt(k))) k++;
          const d = input.charCodeAt(k);
          if (d !== Char.Colon && d !== Char.ParenClose && d !== Char.Comma && d !== Char.Equals)
            ternaries[stack.length]++;
        }
        regexAllowed = true;
        lastWord = '';
        continue;
      }

      case Char.Colon:
        if (wasBinding || (typescript && ternaries[stack.length] === 0 && closesParen(i))) {
          // `let x: T`, and a return type `function f(): T` (`declare function f(): T\n/re/`)
          typeAnnotation = stack.length;
          annotationBrackets = brackets;
          returnType = !wasBinding; // `=>` ends a return type, not `let x: () => T`
        }
        if (ternaries[stack.length] > 0) {
          ternaries[stack.length]--;
          ternaryColon = i;
        }
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;

      case Char.Semicolon:
        if (memberBrackets[stack.length] === brackets) memberAt = skipTrivia(i + 1);
        ternaries[stack.length] = 0; // a ternary never spans a statement end
        if (typeAlias === stack.length) typeAlias = -1;
        if (typeAnnotation === stack.length) typeAnnotation = -1;
        declarations[stack.length] = undefined;
        // Semicolons inside object types separate members.
        while (typeArgStarts.length && typeArgStarts[typeArgStarts.length - 1].depth >= stack.length)
          typeArgStarts.pop();
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;

      case Char.Comma:
      case Char.Equals:
        // `let x: T = a / b` and `let x: T, y`: the annotation ends
        // (a comma inside `[A, B]` or `Foo<A, B>` belongs to the type; `=>` ends a return type)
        if (
          typeAnnotation === stack.length &&
          input.charCodeAt(i + 1) !== Char.Equals &&
          (c === Char.Equals
            ? input.charCodeAt(i + 1) !== Char.GreaterThan || (returnType && i + 1 >= asyncArrow)
            : brackets === annotationBrackets && typeArgStarts.length === 0)
        ) {
          typeAnnotation = -1;
        }
        afterComma = c === Char.Comma;
        if (afterComma && memberBrackets[stack.length] === brackets) memberAt = skipTrivia(i + 1);
        // `let x = a<b, y`: an opener that never closes was a comparison
        if (c === Char.Comma && typeArgStarts.length > 0) {
          const opener = typeArgStarts[typeArgStarts.length - 1];
          if (typeEnd(opener) < 0) typeArgStarts.length = 0;
        }
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;

      default:
        i++;
        regexAllowed = true;
        lastWord = '';
    }
  }

  return filterComments(input, ranges, slashes, jsx, metadata);
};

export const scannerRanges = (input: string, options: StripOptions) => {
  const jsx = options.jsx !== false;
  const result = {} as ScanResult;
  result.ranges = scanComments(
    input,
    jsx,
    options.typescript === undefined ? !jsx : options.typescript === true,
    result,
  );
  return result;
};
