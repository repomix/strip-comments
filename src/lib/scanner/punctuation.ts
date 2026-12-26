import { Bracket, Char, isSpace } from './chars';
import { header } from './functions';
import { closesParen, prevToken, skipTrivia } from './lookahead';
import { expectExpression, type State, top } from './state';
import { typeEnd } from './typescript';

export const scanAsterisk = (s: State) => {
  if (
    (!s.params || s.i > s.params.at) &&
    (top(s) === Bracket.Brace || top(s) === Bracket.ObjectBrace || top(s) === Bracket.ExpressionBody)
  ) {
    header(s, s.i, false, false);
  }
  s.i++;
  expectExpression(s);
};

export const scanDot = (s: State) => {
  if (s.input.charCodeAt(s.i + 1) === Char.Dot && s.input.charCodeAt(s.i + 2) === Char.Dot) {
    // `...typeof /re/`: spread
    s.i += 3;
  } else {
    s.i++;
    s.afterDot = true;
  }
  expectExpression(s);
};

export const scanPlusOrMinus = (s: State, c: number) => {
  // `x++ / 2`: postfix `++` and `--` keep the previous state
  if (s.input.charCodeAt(s.i + 1) === c) {
    s.i += 2;
    s.lastWord = '';
    return;
  }
  s.i++;
  expectExpression(s);
};

export const scanExclamation = (s: State, wasBinding: boolean) => {
  s.i++;
  // `a! / b`: a TypeScript non-null assertion keeps the previous state;
  // after a line break, `x\n!/re/` is a new statement
  if (
    (!s.regexAllowed || wasBinding) &&
    s.input.charCodeAt(s.i) !== Char.Equals &&
    (prevToken(s, s.i - 1), !s.prevNewline)
  ) {
    s.lastWord = '';
    s.binding = wasBinding; // `let x!: number`
    return;
  }
  expectExpression(s);
};

export const scanQuestion = (s: State) => {
  if (s.i === s.memberAt) s.memberAt = skipTrivia(s, s.i + 1);
  s.i++;
  const n = s.input.charCodeAt(s.i);
  if (n === Char.Question) {
    // `??`, `??=`
    s.i++;
  } else if (
    n === Char.Dot &&
    !(s.input.charCodeAt(s.i + 1) >= Char.Digit0 && s.input.charCodeAt(s.i + 1) <= Char.Digit9)
  ) {
    s.i++;
    s.afterDot = true; // `a?.default / 2`: a property name follows
  } else {
    // A ternary, unless a TypeScript optional marker: `x?: T`, `(x?)`, `(x?, y)`, `x? = 1`
    let k = s.i;
    while (k < s.len && isSpace(s.input.charCodeAt(k))) k++;
    const d = s.input.charCodeAt(k);
    if (d !== Char.Colon && d !== Char.ParenClose && d !== Char.Comma && d !== Char.Equals)
      s.ternaries[s.stack.length]++;
  }
  expectExpression(s);
};

export const scanColon = (s: State, wasBinding: boolean) => {
  if (wasBinding || (s.typescript && s.ternaries[s.stack.length] === 0 && closesParen(s, s.i))) {
    // `let x: T`, and a return type `function f(): T` (`declare function f(): T\n/re/`)
    s.typeAnnotation = s.stack.length;
    s.annotationBrackets = s.brackets;
    s.returnType = !wasBinding; // `=>` ends a return type, not `let x: () => T`
  }
  if (s.ternaries[s.stack.length] > 0) {
    s.ternaries[s.stack.length]--;
    s.ternaryColon = s.i;
  }
  s.i++;
  expectExpression(s);
};

export const scanSemicolon = (s: State) => {
  if (s.memberBrackets[s.stack.length] === s.brackets) s.memberAt = skipTrivia(s, s.i + 1);
  s.ternaries[s.stack.length] = 0; // a ternary never spans a statement end
  if (s.typeAlias === s.stack.length) s.typeAlias = -1;
  if (s.typeAnnotation === s.stack.length) s.typeAnnotation = -1;
  s.declarations[s.stack.length] = undefined;
  // Semicolons inside object types separate members.
  while (s.typeArgStarts.length && s.typeArgStarts[s.typeArgStarts.length - 1].depth >= s.stack.length)
    s.typeArgStarts.pop();
  s.i++;
  expectExpression(s);
};

export const scanCommaOrEquals = (s: State, c: number) => {
  // `let x: T = a / b` and `let x: T, y`: the annotation ends
  // (a comma inside `[A, B]` or `Foo<A, B>` belongs to the type; `=>` ends a return type)
  if (
    s.typeAnnotation === s.stack.length &&
    s.input.charCodeAt(s.i + 1) !== Char.Equals &&
    (c === Char.Equals
      ? s.input.charCodeAt(s.i + 1) !== Char.GreaterThan || (s.returnType && s.i + 1 >= s.asyncArrow)
      : s.brackets === s.annotationBrackets && s.typeArgStarts.length === 0)
  ) {
    s.typeAnnotation = -1;
  }
  s.afterComma = c === Char.Comma;
  if (s.afterComma && s.memberBrackets[s.stack.length] === s.brackets) s.memberAt = skipTrivia(s, s.i + 1);
  // `let x = a<b, y`: an opener that never closes was a comparison
  if (c === Char.Comma && s.typeArgStarts.length > 0) {
    const opener = s.typeArgStarts[s.typeArgStarts.length - 1];
    if (typeEnd(s, opener) < 0) s.typeArgStarts.length = 0;
  }
  s.i++;
  expectExpression(s);
};

export const scanOperator = (s: State) => {
  s.i++;
  expectExpression(s);
};
