// Distinguish TypeScript types and generic arrows from expressions.
import {
  Char,
  ID_CODES,
  isIdPart,
  isIdStart,
  isSpace,
  isUnicodeSpace,
  TYPE_CONTINUATION,
  TYPE_CONTINUATION_CODES,
} from './chars';
import { isBlockBrace } from './functions';
import { LOOKAHEAD, prevToken, skipGroup, skipLiteral, skipTrivia } from './lookahead';
import type { GroupResume, State, TypeArgument } from './state';

// `type T = string\nfoo()`: a token on a new line that cannot continue a
// type alias or annotation ends it, unless the line before ends in a way
// that needs more (`=`, `|`, `extends` and so on).
export const endTypeAtLineBreak = (s: State, start: number) => {
  if (
    s.typeAlias !== s.stack.length &&
    s.typeAnnotation !== s.stack.length &&
    s.declarations[s.stack.length] === undefined
  )
    return;
  const j = prevToken(s, start);
  if (s.prevNewline && !TYPE_CONTINUATION.has(s.lastWord) && '=|&<,([{:?'.indexOf(s.input[j]) < 0) {
    // a type cannot go on: a new statement starts (`let x: T\n<A>...</A>`)
    if (s.typeAlias === s.stack.length || s.typeAnnotation === s.stack.length) s.regexAllowed = true;
    s.typeAlias = -1;
    s.typeAnnotation = -1;
    s.declarations[s.stack.length] = undefined;
  }
};

export const typeEnd = (s: State, opener: TypeArgument) => {
  if (opener.end === undefined || (opener.end === Infinity && s.i >= (opener.resume as GroupResume).k)) {
    opener.end = skipGroup(s, opener.at, opener);
  }
  return opener.end;
};

// Whether the `type` word at `start` begins a TypeScript type alias:
// `type Name<T> = ...` in statement position.
export const isTypeAlias = (s: State, start: number) => {
  if (!isBlockBrace(s, start)) return false;
  let k = skipTrivia(s, start + 4);
  if (!isIdStart(s.input.charCodeAt(k))) return false;
  while (k < s.len && isIdPart(s.input.charCodeAt(k))) k++;
  k = skipTrivia(s, k);
  if (s.input.charCodeAt(k) === Char.LessThan) {
    k = skipGroup(s, k);
    if (k < 0) return false;
    k = skipTrivia(s, k);
  }
  const n = s.input.charCodeAt(k + 1);
  return s.input.charCodeAt(k) === Char.Equals && n !== Char.Equals && n !== Char.GreaterThan;
};

// Only a decimal significand can take a signed exponent. In particular,
// value1e+5 and 0x1E+5 are additions, even between comparison operators.
const exponentSign = (s: State, k: number) => {
  if (s.input[k - 1] !== 'e' && s.input[k - 1] !== 'E') return false;
  let p = k - 2;
  while (p >= 0 && (ID_CODES[s.input.charCodeAt(p)] === 2 || s.input[p] === '_' || s.input[p] === '.')) p--;
  return !isIdPart(s.input.charCodeAt(p)) && /[0-9]/.test(s.input[p + 1] === '.' ? s.input[p + 2] : s.input[p + 1]);
};

// Whether the text from `k` to `end` can be type arguments: no operators
// such as `&&`, `+` or `=` that only expressions have (`a < b && c > d`).
export const looksLikeTypeArguments = (s: State, k: number, end: number) => {
  let angles = 0;
  let previous = k - 1;
  const unnamed: number[] = [];
  const functionParams: number[] = [];
  let conditional = false;
  let groups = 0;
  while (k < end) {
    const d = s.input.charCodeAt(k);
    const n = s.input.charCodeAt(k + 1);
    if (d === Char.DoubleQuote || d === Char.SingleQuote || d === Char.Backtick) {
      k = skipLiteral(s, k, end);
      if (k < 0) return false;
      continue;
    }
    if (d === Char.Slash && (n === Char.Slash || n === Char.Asterisk)) {
      k = skipTrivia(s, k);
      continue;
    }
    if (isSpace(d) || isUnicodeSpace(d)) {
      k++;
      continue;
    }
    const prev = s.input[previous];
    if (d === Char.ParenOpen || d === Char.BracketOpen || d === Char.BraceOpen) {
      // Calls are expressions. Constructor types and import types can
      // have a word before '(' even at the top of an argument list.
      if (
        d === Char.ParenOpen &&
        !groups &&
        !angles &&
        isIdPart(s.input.charCodeAt(previous)) &&
        !/\b(?:new|import|keyof|extends|readonly|typeof)$/.test(s.input.slice(Math.max(0, previous - 8), previous + 1))
      )
        return false;
      groups++;
    } else if (d === Char.ParenClose || d === Char.BracketClose || d === Char.BraceClose) {
      groups--;
      if (functionParams[functionParams.length - 1] === groups) {
        functionParams.pop();
        if (!s.input.startsWith('=>', skipTrivia(s, k + 1))) return false;
      }
    }
    if (d === Char.LowerE && s.input.startsWith('extends', k) && !isIdPart(s.input.charCodeAt(k - 1)))
      conditional = true;
    if (d === Char.Question && (n === Char.Question || (!groups && !angles && !conditional))) return false;
    if (d === Char.LessThan) {
      // Size<<T>() => T> starts with two angles, but a << b >> is a shift.
      if (prev === '<') unnamed.push(angles);
      angles++;
    } else if (d === Char.GreaterThan && s.input[k - 1] !== '=') {
      angles--;
      if (unnamed[unnamed.length - 1] === angles) {
        unnamed.pop();
        if (s.input[skipTrivia(s, k + 1)] !== '(') return false;
        functionParams.push(groups);
      }
    }
    if (d === Char.Plus || d === Char.Minus) {
      const exponent = n >= Char.Digit0 && n <= Char.Digit9 && exponentSign(s, k);
      const mapped =
        (prev === ']' && s.input[skipTrivia(s, k + 1)] === '?') ||
        (prev === '{' && s.input.startsWith('readonly', skipTrivia(s, k + 1)));
      const negative =
        d === Char.Minus &&
        /[.0-9]/.test(s.input[skipTrivia(s, k + 1)]) &&
        ('<,:[(=?|&>'.includes(prev) ||
          /\b(?:extends|keyof)$/.test(s.input.slice(Math.max(0, previous - 7), previous + 1)));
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
export const isGenericArrow = (s: State) => {
  let k = skipGroup(s, s.i);
  if (k < 0) return false;
  k = skipTrivia(s, k);
  if (s.input.charCodeAt(k) !== Char.ParenOpen) return false;
  k = skipGroup(s, k);
  if (k < 0) return false;
  let steps = 0;
  k = skipTrivia(s, k);
  if (s.input.charCodeAt(k) === Char.Colon) {
    // a return type
    k++;
    while (k < s.len && steps++ < LOOKAHEAD) {
      k = skipTrivia(s, k);
      const d = s.input.charCodeAt(k);
      if (d === Char.Equals && s.input.charCodeAt(k + 1) === Char.GreaterThan) break;
      if (d === Char.ParenOpen || d === Char.LessThan || d === Char.BracketOpen || d === Char.BraceOpen) {
        k = skipGroup(s, k);
        if (k < 0) return false;
      } else if (d === Char.Semicolon || d === Char.Comma || d === Char.ParenClose || d === Char.BraceClose) {
        return false;
      } else {
        k++;
      }
    }
  }
  return s.input.charCodeAt(k) === Char.Equals && s.input.charCodeAt(k + 1) === Char.GreaterThan;
};

export const endTypeBeforePunctuation = (s: State, c: number) => {
  // `type T = string\n(x) / 2`: the alias ended at the line break
  if (
    (s.typeAlias === s.stack.length ||
      s.typeAnnotation === s.stack.length ||
      (s.declarations[s.stack.length] !== undefined && c !== Char.LessThan)) &&
    c !== Char.Slash &&
    !TYPE_CONTINUATION_CODES[c]
  )
    endTypeAtLineBreak(s, s.i);
};
