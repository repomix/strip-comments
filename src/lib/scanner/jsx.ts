// Recognize JSX tags and restore the enclosing mode after an element.
import { Bracket, Char, isIdPart, isIdStart, Mode } from './chars.js';
import { blockComment, lineComment, scanTemplate } from './literals.js';
import { identifierEnd, prevToken, skipTrivia } from './lookahead.js';
import { expectExpression, pop, push, type State } from './state.js';
import { isGenericArrow } from './typescript.js';

// After an element closes: back to its parent's children, to the tag that
// holds it as an attribute value, or to JavaScript.
const afterElement = (s: State) => {
  if (s.frame.kind === Bracket.JsxElement) {
    s.mode = Mode.JsxChildren;
  } else if (s.frame.kind === Bracket.JsxAttrElement) {
    pop(s);
    s.mode = Mode.JsxTag;
    s.tagAngles = 0;
  } else {
    s.mode = Mode.Js;
    s.regexAllowed = false;
    s.lastWord = '';
  }
};

// Decides whether the `<` at `i` opens a JSX element. Returns the index just
// after the tag name if it does, or -1.
export const jsxTagNameEnd = (s: State) => {
  let j = s.i + 1;
  j = skipTrivia(s, j); // `< p>`, `< /* c */ p>`
  const nameStart = j;
  if (!isIdStart(s.input.charCodeAt(j))) return -1;
  while (j < s.len) {
    const d = s.input.charCodeAt(j);
    if (isIdPart(d) || d === Char.Dot || d === Char.Minus || d === Char.Colon) j++;
    else break;
  }
  const name = s.input.slice(nameStart, j);
  const k = skipTrivia(s, j); // `<T /* c */,>`: comments count as space
  const spaced = k > j;
  const next = s.input.charCodeAt(k);

  // A tag name is followed by a space, `>`, `/`, `<` (type arguments) or `{` (spread).
  if (!spaced && next !== Char.GreaterThan && next !== Char.Slash && next !== Char.LessThan && next !== Char.BraceOpen)
    return -1;
  // `<const T,>` and `<const T extends X>(x) =>` are const type parameters,
  // while `<const a>...</const>` is an element.
  if (name === 'const' && spaced && isIdStart(next)) {
    const afterName = skipTrivia(s, identifierEnd(s, k));
    if (s.input.charCodeAt(afterName) === Char.Comma || isGenericArrow(s)) return -1;
  }
  // `<T,>`: a type parameter list.
  if (next === Char.Comma) return -1;
  // `<T = X>`: a type parameter default.
  if (next === Char.Equals && spaced) return s.input.charCodeAt(k + 1) === Char.GreaterThan ? j : -1;
  // `<T extends X>` is a type parameter, while `<Foo extends="x">` and
  // `<Foo extends disabled>...</Foo>` are elements with an `extends` attribute.
  if (spaced && s.input.startsWith('extends', k) && !isIdPart(s.input.charCodeAt(k + 7))) {
    const m = skipTrivia(s, k + 7);
    const after = s.input.charCodeAt(m);
    if (after === Char.Equals || after === Char.Slash || after === Char.GreaterThan) return j; // extends=, extends />, extends>
    // `<T extends X>(x: T) => x` is a generic arrow; anything else is an
    // element, as Babel tries JSX first (`<Foo extends bar>(hi)</Foo>`)
    return isGenericArrow(s) ? -1 : j;
  }
  // `<T>(x: T) => x`
  if (next === Char.GreaterThan && isGenericArrow(s)) return -1;
  return j;
};

// Self-closing tags and fragments have already passed the skipTrivia check.
// A closing tag can also contain a bare slash or run to the end of the input.
export const scanTagEnd = (s: State, triviaOnly: boolean) => {
  s.i++;
  while (s.i < s.len && s.input.charCodeAt(s.i) !== Char.GreaterThan) {
    const d = s.input.charCodeAt(s.i);
    if (d === Char.Slash && s.input.charCodeAt(s.i + 1) === Char.Slash) lineComment(s);
    else if (d === Char.Slash && (triviaOnly || s.input.charCodeAt(s.i + 1) === Char.Asterisk)) blockComment(s);
    else s.i++;
  }
  s.i++;
};

export const scanJsxChildren = (s: State, c: number) => {
  // JSX text runs until `{` or `<`. Nothing in it is a comment.
  if (c === Char.BraceOpen) {
    push(s, Bracket.JsxChildExpr);
    s.mode = Mode.Js;
    expectExpression(s);
    s.i++;
  } else if (c === Char.LessThan) {
    const slash = skipTrivia(s, s.i + 1);
    if (
      s.input.charCodeAt(slash) === Char.Slash &&
      s.input.charCodeAt(slash + 1) !== Char.Slash &&
      s.input.charCodeAt(slash + 1) !== Char.Asterisk
    ) {
      // closing tag, which may hold spaces and comments: `< /p /* > */>`
      scanTagEnd(s, false);
      if (s.frame.kind === Bracket.JsxElement) pop(s);
      afterElement(s);
    } else {
      s.mode = Mode.JsxTag;
      s.tagAngles = 0;
      s.i++;
    }
  } else {
    s.i++;
    while (s.i < s.len) {
      const d = s.input.charCodeAt(s.i);
      if (d === Char.BraceOpen || d === Char.LessThan) break;
      s.i++;
    }
  }
};

export const scanJsxTag = (s: State, c: number) => {
  // Inside an opening tag: attributes, strings, `{expressions}`, comments.
  if (c === Char.Backtick && s.tagAngles > 0) {
    // a template literal type: `<Box<\`x${/* c */ T}\`>`, read by the JS mode
    push(s, Bracket.JsxTagTemplate);
    s.mode = Mode.Js;
    scanTemplate(s);
  } else if ((c === Char.DoubleQuote || c === Char.SingleQuote) && s.tagAngles > 0) {
    // a string or template type in type arguments, with escapes: `<Box<"a\"">`
    s.i++;
    while (s.i < s.len && s.input.charCodeAt(s.i) !== c) s.i += s.input.charCodeAt(s.i) === Char.Backslash ? 2 : 1;
    s.i++;
  } else if (c === Char.DoubleQuote || c === Char.SingleQuote) {
    // a JSX attribute string has no escapes
    const end = s.input.indexOf(c === Char.DoubleQuote ? '"' : "'", s.i + 1);
    s.i = end < 0 ? s.len : end + 1;
  } else if (c === Char.BraceOpen) {
    push(s, Bracket.JsxAttrExpr);
    s.mode = Mode.Js;
    expectExpression(s);
    s.i++;
  } else if (c === Char.Slash) {
    const n = s.input.charCodeAt(s.i + 1);
    if (n === Char.Slash) {
      lineComment(s);
    } else if (n === Char.Asterisk) {
      blockComment(s);
    } else if (s.tagAngles === 0 && s.input.charCodeAt(skipTrivia(s, s.i + 1)) === Char.GreaterThan) {
      // self-closing tag, also `<A / >` and `<A / /* c */ >`
      scanTagEnd(s, true);
      afterElement(s);
    } else {
      s.i++;
    }
  } else if (c === Char.LessThan && s.tagAngles === 0 && s.input.charCodeAt(prevToken(s, s.i)) === Char.Equals) {
    // an element as an attribute value: `<X a=<Y>...</Y> />`
    push(s, Bracket.JsxAttrElement);
    s.mode = Mode.Js;
    expectExpression(s);
  } else if (c === Char.LessThan) {
    s.tagAngles++;
    s.i++;
  } else if (c === Char.GreaterThan && s.tagAngles > 0 && s.input.charCodeAt(s.i - 1) === Char.Equals) {
    s.i++; // the `>` of `=>` in a type argument: `<Box<() => void> />`
  } else if (c === Char.GreaterThan) {
    s.i++;
    if (s.tagAngles > 0) {
      s.tagAngles--;
    } else {
      push(s, Bracket.JsxElement);
      s.mode = Mode.JsxChildren;
    }
  } else {
    s.i++;
  }
};
