// Read tokens and balanced groups in either direction without advancing the scan.
import {
  Char,
  isIdPart,
  isIdStart,
  isLineTerminator,
  isSpace,
  isUnicodeSpace,
  KEYWORDS_BEFORE_EXPRESSION,
  REGEX_AFTER,
} from './chars.js';
import { last, type State, type TypeArgument } from './state.js';

// Returns the end of the identifier at `k`, including `\uXXXX` and
// `\u{X}` escapes.
export const identifierEnd = (s: State, k: number) => {
  while (k < s.len) {
    const d = s.input.charCodeAt(k);
    if (isIdPart(d)) {
      k++;
    } else if (d === Char.Backslash && s.input.charCodeAt(k + 1) === Char.LowerU) {
      if (s.input.charCodeAt(k + 2) === Char.BraceOpen) {
        const e = s.input.indexOf('}', k + 3);
        k = e < 0 ? s.len : e + 1;
      } else {
        k += 6;
      }
    } else {
      break;
    }
  }
  return Math.min(k, s.len);
};

// Whether the token before `at` is a `)`.
export const closesParen = (s: State, at: number) => s.input.charCodeAt(prevToken(s, at)) === Char.ParenClose;

// Finds the last character of the token before `at`, skipping whitespace
// and comments. Sets `prevNewline` when a line break lies in between.
export const prevToken = (s: State, at: number) => {
  let j = at - 1;
  let r = s.ranges.length - 1;
  s.prevNewline = false;
  for (;;) {
    for (; j >= s.codeStart; j--) {
      const d = s.input.charCodeAt(j);
      if (isLineTerminator(d)) s.prevNewline = true;
      else if (!isSpace(d) && !isUnicodeSpace(d) && d !== Char.VerticalTab && d !== Char.FormFeed) break;
    }
    if (r < 0 || s.ranges[r] <= j) break;
    if (
      s.input.charCodeAt(s.ranges[r - 1] + 1) === Char.Asterisk &&
      /[\n\r\u2028\u2029]/.test(s.input.slice(s.ranges[r - 1], s.ranges[r]))
    )
      s.prevNewline = true;
    j = s.ranges[r - 1] - 1; // skip back over a comment (it may end in spaces)
    r -= 2;
  }
  return j;
};

// Helpers that look ahead through TypeScript types. They skip strings and
// comments, and stop after LOOKAHEAD tokens (whitespace and comments do not
// count, so LF and CRLF behave the same) to keep the scan linear.
export const LOOKAHEAD = 256;
const CLOSE: Partial<Record<number, number>> = {
  [Char.ParenOpen]: Char.ParenClose,
  [Char.BracketOpen]: Char.BracketClose,
  [Char.LessThan]: Char.GreaterThan,
  [Char.BraceOpen]: Char.BraceClose,
};

// The index after the first `*/` at or after `k`, or `len`. The nearest
// search ahead of the scan is remembered. A comment further on must not
// replace it, or probes that pass both would search the same text again.
const blockEnd = (s: State, k: number) => {
  if (s.blockFrom >= 0 && k >= s.blockFrom && (s.blockFound < 0 || k <= s.blockFound))
    return s.blockFound < 0 ? s.len : s.blockFound + 2;
  const found = s.input.indexOf('*/', k);
  if (s.blockFrom < 0 || k < s.blockFrom || s.blockFound < s.i) {
    s.blockFrom = k;
    s.blockFound = found;
  }
  return found < 0 ? s.len : found + 2;
};

// The end of the line comment at `k`, remembered in the same way.
const lineEnd = (s: State, k: number) => {
  if (k >= s.lineFrom && k < s.lineEnd) return s.lineEnd;
  let end = k + 2;
  while (end < s.len && !isLineTerminator(s.input.charCodeAt(end))) end++;
  if (k < s.lineFrom || s.lineEnd <= s.i) {
    s.lineFrom = k;
    s.lineEnd = end;
  }
  return end;
};

// Bounds the memory for runs of comments. A run this long is read again only
// once per TRIVIA_LIMIT comments.
const TRIVIA_LIMIT = 1 << 16;

// Skips whitespace and comments from `k`. JSX text can look like a run of
// comments to every tag before it, so each comment records where its run ends.
export const skipTrivia = (s: State, k: number) => {
  let starts: number[] | undefined;
  for (;;) {
    const d = s.input.charCodeAt(k);
    if (isSpace(d) || isUnicodeSpace(d)) {
      k++;
      continue;
    }
    const n = d === Char.Slash ? s.input.charCodeAt(k + 1) : 0;
    if (n !== Char.Slash && n !== Char.Asterisk) break;
    const known = s.triviaEnds.get(k);
    if (known !== undefined) {
      k = known;
      break;
    }
    if (!starts) starts = [k];
    else if (starts.length < TRIVIA_LIMIT) starts.push(k);
    k = n === Char.Slash ? lineEnd(s, k) : blockEnd(s, k + 2);
  }
  if (starts) {
    if (s.triviaEnds.size + starts.length > TRIVIA_LIMIT) s.triviaEnds.clear();
    for (const start of starts) s.triviaEnds.set(start, k);
  }
  return k;
};

// Skips the string, template or regex literal at `k` (a quote or `/`) and
// returns the index after it, or -1. Strings and regexes end at a line
// break; a template may span lines but not more than LOOKAHEAD * 8
// characters (CR not counted, so LF and CRLF agree).
export const skipLiteral = (s: State, k: number, through = k): number => {
  const q = s.input.charCodeAt(k);
  let budget = LOOKAHEAD * 8;
  let inClass = false;
  // A backtick in an interpolation starts a nested template. Keep its
  // brace depth separately so it cannot end the enclosing literal.
  let templates: number[] | undefined;
  let braces = 0;
  for (let e = k + 1; e < s.len; e++) {
    const d = s.input.charCodeAt(e);
    if (e > through && d !== Char.CarriageReturn && --budget < 0) return -1;
    if (braces) {
      if (d === Char.Backtick) {
        if (!templates) templates = [];
        templates.push(braces);
        braces = 0;
      } else if (d === Char.BraceOpen) braces++;
      else if (d === Char.BraceClose) braces--;
      else if (d === Char.DoubleQuote || d === Char.SingleQuote) {
        const after = skipLiteral(s, e, through);
        if (after < 0) return -1;
        e = after - 1;
      } else if (d === Char.Slash && (s.input[e + 1] === '/' || s.input[e + 1] === '*')) {
        e = skipTrivia(s, e) - 1;
      }
      continue;
    }
    if (d === Char.Backslash)
      e += s.input.charCodeAt(e + 1) === Char.CarriageReturn && s.input.charCodeAt(e + 2) === Char.LineFeed ? 2 : 1;
    else if (q !== Char.Backtick && isLineTerminator(d)) return -1;
    else if (q === Char.Slash && d === Char.BracketOpen) inClass = true;
    else if (q === Char.Slash && d === Char.BracketClose) inClass = false;
    else if (q === Char.Backtick && d === Char.Dollar && s.input[e + 1] === '{') {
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
export const skipGroup = (s: State, k: number, frame?: TypeArgument) => {
  let steps = 0;
  let prev = Char.ParenOpen; // the last significant character, to tell a regex from a division
  let closers: number[] = [];
  let braces = 0;
  if (frame && frame.resume) ({ k, prev, closers, braces } = frame.resume);
  while (k < s.len && ((frame && k <= s.i) || steps++ < LOOKAHEAD)) {
    k = skipTrivia(s, k);
    const d = s.input.charCodeAt(k);
    if (d === Char.DoubleQuote || d === Char.SingleQuote || d === Char.Backtick) {
      k = skipLiteral(s, k, frame ? s.i : k);
      if (k < 0) return -1;
      prev = Char.DoubleQuote;
      continue;
    }
    if (d === Char.Slash && REGEX_AFTER.indexOf(String.fromCharCode(prev)) >= 0) {
      // a regex literal in an argument: `extends f(/\)/)`
      k = skipLiteral(s, k);
      if (k < 0) return -1;
      prev = Char.DoubleQuote;
      continue;
    }
    if (isIdStart(d)) {
      // a word: after `typeof`, `return` and the like, a `/` starts a regex
      const w = k;
      while (k < s.len && isIdPart(s.input.charCodeAt(k))) k++;
      prev = KEYWORDS_BEFORE_EXPRESSION.has(s.input.slice(w, k)) ? Char.ParenOpen : Char.LowerA;
      continue;
    }
    // The arrow starts an expression even though a standalone '>' can
    // close a type argument list.
    prev = d === Char.GreaterThan && s.input[k - 1] === '=' ? Char.ParenOpen : d;
    if (d === Char.BraceOpen) braces++;
    if (d === Char.BraceClose) braces--;
    // a `<` still open at a closing bracket was a comparison: `f(a < b)`
    if (d === Char.ParenClose || d === Char.BracketClose || d === Char.BraceClose) {
      while (last(closers) === Char.GreaterThan) closers.pop();
    }
    if (CLOSE[d] !== undefined) closers.push(CLOSE[d]);
    else if (d === last(closers) && !(d === Char.GreaterThan && s.input.charCodeAt(k - 1) === Char.Equals)) {
      closers.pop();
      if (closers.length === 0) return k + 1;
    } else if (
      (d === Char.Semicolon && !braces) ||
      ((d === Char.ParenClose || d === Char.BracketClose || d === Char.BraceClose) && d !== last(closers))
    ) {
      return -1; // a statement end (outside `{ a: 1; b: 2 }`) or an unmatched bracket: not a type
    }
    k++;
  }
  // A tracked type may outlive the lookahead budget. Resume from here
  // when the scanner catches up instead of rescanning the same prefix.
  if (frame && k < s.len) {
    frame.resume = { k, prev, closers, braces };
    return Infinity;
  }
  return -1;
};

// Returns the index of the `{` that opens a function or class body, scanning
// from `k` past a TypeScript return type (`: { a: 1 }`, `: Promise<{}>`) or
// a class heritage clause (`extends B<{ a: 1 }>`), or -1.
export const findBody = (s: State, k: number, arrow = false) => {
  let steps = 0;
  let nestedBodies = 0;
  let typeNext = false; // the next `{` would be a type, not the body
  while (k < s.len && steps++ < LOOKAHEAD) {
    k = skipTrivia(s, k);
    const d = s.input.charCodeAt(k);
    if (d === Char.BraceOpen && !typeNext) {
      if (!nestedBodies) return k;
      nestedBodies--;
    }
    if (d === Char.BraceOpen || d === Char.ParenOpen || d === Char.BracketOpen || d === Char.LessThan) {
      const start = k;
      k = skipGroup(s, k);
      if (k < 0) return -1;
      // In ': (x: T) => U => ...' the first arrow belongs to the
      // return type. A parenthesized type such as ': (T | U)' ends here.
      if (arrow && d === Char.ParenOpen && s.input.startsWith('=>', skipTrivia(s, k))) {
        const first = skipTrivia(s, start + 1);
        const end = s.input[first] === '{' || s.input[first] === '[' ? skipGroup(s, first) : identifierEnd(s, first);
        if (
          first === k - 1 ||
          s.input.startsWith('...', first) ||
          (end > first && ':?,)'.includes(s.input[skipTrivia(s, end)]))
        ) {
          k = skipTrivia(s, k) + 2;
          typeNext = true;
          continue;
        }
      }
      typeNext = false;
    } else if (d === Char.Equals && s.input.charCodeAt(k + 1) === Char.GreaterThan) {
      if (arrow) return k;
      k += 2;
      typeNext = true;
    } else if (d === Char.Colon || d === Char.Pipe || d === Char.Ampersand || d === Char.Comma || d === Char.Question) {
      // : | & , ?
      k++;
      typeNext = true;
    } else if (d === Char.Semicolon || d === Char.ParenClose || d === Char.BracketClose || d === Char.BraceClose) {
      return -1;
    } else if (d === Char.DoubleQuote || d === Char.SingleQuote || d === Char.Backtick) {
      // a string literal type
      k = skipLiteral(s, k);
      if (k < 0) return -1;
      typeNext = false;
    } else {
      // a word such as a type name, `extends`, `implements`, `keyof`
      const s0 = k;
      while (k < s.len && isIdPart(s.input.charCodeAt(k))) k++;
      if (k === s0) k++;
      const w = s.input.slice(s0, k);
      if (typeNext && (w === 'class' || w === 'function')) nestedBodies++;
      typeNext =
        w === 'keyof' || w === 'typeof' || w === 'extends' || (!typeNext && (w === 'implements' || w === 'is'));
    }
  }
  return -1;
};
