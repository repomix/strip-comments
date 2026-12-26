import { Bracket, Char, isIdPart, Mode } from './chars';
import { jsxTagNameEnd, scanTagEnd } from './jsx';
import { prevToken, skipTrivia } from './lookahead';
import { expectExpression, push, type State } from './state';
import { looksLikeTypeArguments, typeEnd } from './typescript';

export const scanGreaterThan = (s: State) => {
  // `fn<T> / n` and `x as Box<T> / d`: in TypeScript a `>` closing type
  // arguments is a value. In JavaScript `a<b>/re/` is a comparison and a
  // regex, so without the `typescript` flag only `as Box<T>` counts.
  const n = s.input.charCodeAt(s.i + 1);
  const opener = s.typeArgStarts[s.typeArgStarts.length - 1];
  if (opener) typeEnd(s, opener);
  if (s.input.charCodeAt(s.i - 1) === Char.Equals) {
    // the `>` of `=>`: `A<() => B>`
    // Function types do not introduce a runtime scope.
    const typeArrow =
      s.typescript &&
      (s.typeAnnotation >= 0 ||
        s.typeAlias >= 0 ||
        (opener && (opener.end as number) > s.i + 1 && s.input[prevToken(s, s.i - 1)] === ')'));
    if (s.i === s.asyncArrow || !typeArrow) {
      const at = skipTrivia(s, s.i + 1);
      const async = s.i === s.asyncArrow;
      if (s.input.charCodeAt(at) === Char.BraceOpen) s.body = { at, async, generator: false };
      else
        s.scope = {
          parent: s.scope,
          depth: s.stack.length,
          brackets: s.brackets,
          ternary: s.ternaries[s.stack.length],
          concise: true,
          async,
          generator: false,
        };
    }
    s.i++;
    expectExpression(s);
    return;
  }
  // A generic function type can open after '<', ',' or 'new', where
  // there is no name to push. Its '>' must not consume the outer list.
  if (opener && (opener.end as number) > s.i + 1) {
    s.i++;
    expectExpression(s);
    return;
  }
  if (opener && n !== Char.Equals && opener.end === s.i + 1 && looksLikeTypeArguments(s, opener.at + 1, s.i)) {
    s.typeArgStarts.pop();
    // `class A<T> {` is a block; in JavaScript `a<b> {}` is a comparison and an object
    const certain = opener.as || opener.cls || (s.typescript && s.input[skipTrivia(s, s.i + 1)] !== '{');
    if (certain) s.typeArgEnd = s.i;
    s.i++;
    s.regexAllowed = !certain || !(s.typescript || opener.as);
    s.lastWord = '';
    return;
  }
  // A method type parameter can have a default even when its own
  // contents are not valid as standalone type arguments.
  if (opener && opener.end === s.i + 1) s.typeArgStarts.pop();
  else s.typeArgStarts.length = 0;
  s.i++;
  expectExpression(s);
};

export const scanLessThan = (s: State) => {
  // TypeScript accepts type arguments after a member, call or literal,
  // including arr[0]<T> and fn!<T>. A postfix update ends that chain.
  if (
    !s.regexAllowed &&
    (isIdPart(s.input.charCodeAt(s.i - 1)) || (s.typescript && !'+-'.includes(s.input[prevToken(s, s.i)])))
  ) {
    // Keep the outer delimiter even if deeply nested types exceed the cap.
    if (s.typeArgStarts.length >= 16) s.typeArgStarts.splice(1, 1);
    const outer = s.typeArgStarts[s.typeArgStarts.length - 1];
    s.typeArgStarts.push({
      at: s.i,
      as: s.afterAs || (outer !== undefined && outer.as),
      cls: s.afterClass,
      depth: s.stack.length,
      end: undefined,
    });
  }
  if (s.input.charCodeAt(s.i + 1) === Char.LessThan) {
    s.i += 2;
    expectExpression(s);
    return;
  }
  // A generic call or construct signature has no arrow to distinguish
  // it from a tag. At member depth the type context already decides.
  if (s.jsx && s.regexAllowed && s.i !== s.memberAt && s.memberBrackets[s.stack.length] !== -1) {
    if (s.input.charCodeAt(skipTrivia(s, s.i + 1)) === Char.GreaterThan) {
      // fragment `<>`, `< >` or `< /* c */ >`
      push(s, Bracket.JsxElement);
      s.mode = Mode.JsxChildren;
      scanTagEnd(s, true);
      return;
    }
    if (jsxTagNameEnd(s) >= 0) {
      // the tag mode reads the name, and any comment before it: `< /* c */ A>`
      s.mode = Mode.JsxTag;
      s.tagAngles = 0;
      s.i++;
      return;
    }
  }
  s.i++;
  expectExpression(s);
};
