import { Bracket, Char, CONTROL_KEYWORDS, Mode } from './chars';
import { inMemberList, isBlockBrace } from './functions';
import { templateBody } from './literals';
import { findBody, prevToken, skipTrivia } from './lookahead';
import { expectExpression, push, type State, top } from './state';

export const openBrace = (s: State) => {
  let typeBody = false;
  if (s.jsx && s.typescript) {
    const prev = prevToken(s, s.i);
    typeBody =
      s.i === s.interfaceAt ||
      s.typeAlias === s.stack.length ||
      (s.input.charCodeAt(prev) === Char.Colon &&
        prev !== s.ternaryColon &&
        (s.typeAnnotation === s.stack.length ||
          top(s) === Bracket.Paren ||
          s.memberBrackets[s.stack.length] === -1 ||
          s.classDepths[s.classDepths.length - 1] === s.stack.length));
  }
  if (s.body && s.i === s.body.at) {
    s.scope = { parent: s.scope, depth: s.stack.length, async: s.body.async, generator: s.body.generator };
    s.body = null;
  }
  for (let b = s.pendingBodies.length - 1; b >= 0; b--) {
    const at = s.pendingBodies[b].bodyAt;
    if (at === -1 || (at >= 0 && at < s.i)) s.pendingBodies.splice(b, 1);
  }
  let bodyIndex = 0;
  while (bodyIndex < s.pendingBodies.length && s.pendingBodies[bodyIndex].bodyAt !== s.i) bodyIndex++;
  if (bodyIndex < s.pendingBodies.length) {
    const pending = s.pendingBodies[bodyIndex];
    s.pendingBodies.splice(bodyIndex, 1);
    if (pending.isClass) s.classDepths.push(s.stack.length + 1);
    if (s.typeAnnotation === s.stack.length) s.typeAnnotation = -1; // the return type ended
    push(s, pending.inExpression ? Bracket.ExpressionBody : Bracket.Brace);
  } else {
    const block = isBlockBrace(s);
    if (block && s.typeAnnotation === s.stack.length) s.typeAnnotation = -1; // `function f(): T {`
    push(s, block ? Bracket.Brace : Bracket.ObjectBrace);
  }
  if (typeBody) {
    s.memberBrackets[s.stack.length] = -1;
  } else if (s.jsx && s.typescript && inMemberList(s)) {
    // Object literals and type literals share member syntax. Track
    // only the head, since a value after ':' or '=' can contain JSX.
    s.memberBrackets[s.stack.length] = s.brackets;
    s.memberAt = skipTrivia(s, s.i + 1);
  }
  s.i++;
  expectExpression(s);
};

export const closeBrace = (s: State) => {
  s.i++;
  const kind = top(s);
  if (kind === Bracket.TemplateExpr) {
    s.stack.pop();
    templateBody(s);
    return;
  }
  if (kind === Bracket.JsxChildExpr) {
    s.stack.pop();
    s.mode = Mode.JsxChildren;
    return;
  }
  if (kind === Bracket.JsxAttrExpr) {
    s.stack.pop();
    s.mode = Mode.JsxTag;
    return;
  }
  // A signature's return annotation may end at the closing brace,
  // without a semicolon. Do not reuse it in a later sibling object.
  if (s.typeAnnotation === s.stack.length) s.typeAnnotation = -1;
  if (s.memberBrackets[s.stack.length] !== undefined) s.memberBrackets[s.stack.length] = undefined;
  if (s.classDepths[s.classDepths.length - 1] === s.stack.length) s.classDepths.pop();
  if (kind === Bracket.Brace || kind === Bracket.ObjectBrace || kind === Bracket.ExpressionBody) s.stack.pop();
  if (s.scope && !s.scope.concise && s.scope.depth === s.stack.length) s.scope = s.scope.parent;
  // `{} / 2` and `function () {} / 2` are division, while
  // `if (a) {} /re/.test(s)` and `function f() {} /re/` are regexes
  s.regexAllowed = kind === Bracket.Brace;
  s.lastWord = '';
};

export const openParen = (s: State) => {
  if (s.params && s.i === s.params.at) {
    s.headers.push(s.params);
    s.params = null;
  }
  if (CONTROL_KEYWORDS.has(s.lastWord) && !inMemberList(s))
    push(s, s.lastWord === 'for' ? Bracket.ForParen : Bracket.ControlParen);
  else push(s, Bracket.Paren);
  s.i++;
  expectExpression(s);
};

export const closeParen = (s: State) => {
  s.i++;
  const kind = top(s);
  if (kind === Bracket.Paren || kind === Bracket.ControlParen || kind === Bracket.ForParen) {
    s.stack.pop();
    s.regexAllowed = kind !== Bracket.Paren;
    const h = s.headers[s.headers.length - 1];
    if (h && h.depth === s.stack.length) {
      s.headers.pop();
      let k = skipTrivia(s, s.i);
      if (s.typescript && s.input.charCodeAt(k) === Char.Colon) k = findBody(s, k, h.arrowOnly);
      if (s.input.startsWith('=>', k)) s.asyncArrow = k + 1;
      else if (s.input.charCodeAt(k) === Char.BraceOpen && (!h.arrowOnly || inMemberList(s))) {
        s.body = { at: k, async: h.async && !h.arrowOnly, generator: h.generator };
      }
    } else if (kind === Bracket.Paren && inMemberList(s)) {
      // Only a member list can contain a method. A call followed by
      // a standalone block across a line break keeps the outer scope.
      let at = skipTrivia(s, s.i);
      if (s.typescript && s.input[at] === ':') at = findBody(s, at);
      // A parenthesized return type may end immediately before the
      // body already matched by an async or generator header.
      if (s.input.charCodeAt(at) === Char.BraceOpen && (!s.body || s.body.at !== at)) {
        s.body = { at, async: false, generator: false };
      }
    }
    // the parameter list of a function expression has closed
    for (const b of s.pendingBodies) {
      if (b.bodyAt === -2 && b.depth === s.stack.length) b.bodyAt = findBody(s, s.i);
    }
    // drop bodies that were not found or already passed
    for (let b = s.pendingBodies.length - 1; b >= 0; b--) {
      const at = s.pendingBodies[b].bodyAt;
      if (at === -1 || (at >= 0 && at < s.i) || (at === -2 && (s.pendingBodies[b].depth as number) > s.stack.length))
        s.pendingBodies.splice(b, 1);
    }
  } else {
    s.regexAllowed = false;
  }
  s.lastWord = '';
};

export const openBracket = (s: State) => {
  s.brackets++;
  s.i++;
  expectExpression(s);
};

export const closeBracket = (s: State) => {
  if (s.brackets > 0) s.brackets--;
  s.i++;
  s.regexAllowed = false;
  s.lastWord = '';
};
