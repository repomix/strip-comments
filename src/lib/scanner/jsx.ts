// Recognize JSX tags and restore the enclosing mode after an element.
import { Bracket, Char, isIdPart, isIdStart, Mode } from './chars';
import { identifierEnd, skipTrivia } from './lookahead';
import { type State, top } from './state';
import { isGenericArrow } from './typescript';

// After an element closes: back to its parent's children, to the tag that
// holds it as an attribute value, or to JavaScript.
export const afterElement = (s: State) => {
  if (top(s) === Bracket.JsxElement) {
    s.mode = Mode.JsxChildren;
  } else if (top(s) === Bracket.JsxAttrElement) {
    s.stack.pop();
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
