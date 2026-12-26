// Recognize block braces, member lists and function headers.
import { Bracket, Char, ID_CODES, isIdPart, isIdStart, KEYWORDS_BEFORE_OBJECT } from './chars';
import { findBody, identifierEnd, prevToken, skipGroup, skipLiteral, skipTrivia } from './lookahead';
import { type State, top } from './state';

// Decides whether a `{` at `at` opens a block or an object literal, from the
// token before it (skipping whitespace and comments). The same test tells a
// statement position from an expression position for `function` and `class`.
export const isBlockBrace = (s: State, at = s.i) => {
  const j = prevToken(s, at);
  if (j < s.codeStart) return true;
  // `x as {}`, `x satisfies {}`: a type literal, a value after its `}`
  if (s.assertion && s.lastWord) return false;
  // After a value: `class A {`, `function f() {`.
  if (!s.regexAllowed) return true;
  const p = s.input.charCodeAt(j);
  if (s.lastWord) {
    // `return\n{}`: a line break ends the return statement
    if ((s.lastWord === 'return' || s.lastWord === 'yield') && s.prevNewline) return true;
    // Top-level await can span a line break. A regex following a block
    // or named declaration also admits the script reading of 'await'.
    if (s.lastWord === 'await' && !s.scope && s.prevNewline) {
      const brace = s.input[at] === '{' ? at : findBody(s, at);
      const end = brace < 0 ? -1 : skipGroup(s, brace);
      if (end >= 0) {
        const slash = skipTrivia(s, end);
        if (s.input[slash] === '/') {
          const close = skipLiteral(s, slash);
          if (close > 0) {
            const pattern = s.input.slice(slash + 1, close - 1).trim();
            if (pattern && !/^['"`]|;[^'"`]*['"`]|;$/.test(pattern)) return true;
          }
        }
      }
    }
    return !KEYWORDS_BEFORE_OBJECT.has(s.lastWord);
  }
  // After => only a literal brace starts a block. A function or class
  // starts the returned expression. Also distinguish class A<T> from a > {}.
  if (p === Char.GreaterThan)
    return s.input.charCodeAt(j - 1) === Char.Equals ? s.input.charCodeAt(at) === Char.BraceOpen : j === s.typeArgEnd;
  if (p === Char.ParenClose || p === Char.Semicolon || p === Char.BraceClose) return true;
  if (p === Char.BraceOpen) return top(s) === Bracket.Brace || top(s) === Bracket.ExpressionBody; // `{ {` is a block only inside a block
  if (p === Char.Colon) {
    // `c ? a : {`, or `a: {` in an object; `case 1: {` and labels are blocks
    return j !== s.ternaryColon && top(s) !== Bracket.ObjectBrace;
  }
  return false;
};

export const inMemberList = (s: State) =>
  top(s) === Bracket.ObjectBrace || s.classDepths[s.classDepths.length - 1] === s.stack.length;

export const header = (s: State, k: number, async: boolean, functionKeyword: boolean) => {
  k = skipTrivia(s, k);
  const generator = s.input.charCodeAt(k) === Char.Asterisk;
  if (generator) k = skipTrivia(s, k + 1);
  const name = k;
  if (s.input[k] === '#') k++;
  if (isIdStart(s.input.charCodeAt(k)) || s.input[k] === '\\') k = skipTrivia(s, identifierEnd(s, k));
  else if (ID_CODES[s.input.charCodeAt(k)] === 2 || s.input[k] === '.') {
    // Numeric property names include radix prefixes, exponents and BigInt.
    while (
      isIdPart(s.input.charCodeAt(k)) ||
      s.input[k] === '.' ||
      ((s.input[k] === '+' || s.input[k] === '-') && /[eE]/.test(s.input[k - 1]))
    )
      k++;
    k = skipTrivia(s, k);
  } else if (
    s.input.charCodeAt(k) === Char.BracketOpen ||
    s.input.charCodeAt(k) === Char.DoubleQuote ||
    s.input.charCodeAt(k) === Char.SingleQuote
  ) {
    k = s.input.charCodeAt(k) === Char.BracketOpen ? skipGroup(s, k) : skipLiteral(s, k);
    if (k < 0) return;
    k = skipTrivia(s, k);
  }
  // Type parameters belong to both named methods and anonymous arrows.
  const arrowOnly = async && !functionKeyword && k === name;
  if (s.typescript && s.input.charCodeAt(k) === Char.LessThan) {
    k = skipGroup(s, k);
    if (k < 0) return;
    k = skipTrivia(s, k);
  }
  if (s.input.charCodeAt(k) === Char.ParenOpen) {
    s.params = { at: k, depth: s.stack.length, async, generator, arrowOnly };
  } else if (async && s.input.startsWith('=>', k)) {
    s.asyncArrow = k + 1;
  }
};

export const endConciseArrow = (s: State, c: number) => {
  // A concise arrow body ends at a separator in the enclosing expression
  // or an ASI boundary before another statement.
  const asi =
    s.scope &&
    s.scope.concise &&
    !s.regexAllowed &&
    (c === Char.BraceOpen || (c === Char.Exclamation && s.input[s.i + 1] !== '=')) &&
    (prevToken(s, s.i), s.prevNewline);
  while (
    s.scope &&
    s.scope.concise &&
    s.scope.depth === s.stack.length &&
    s.scope.brackets === s.brackets &&
    (asi ||
      c === Char.Comma ||
      c === Char.Semicolon ||
      c === Char.ParenClose ||
      c === Char.BracketClose ||
      c === Char.BraceClose ||
      (c === Char.Colon && s.scope.ternary === s.ternaries[s.stack.length]))
  ) {
    s.scope = s.scope.parent;
  }
};
