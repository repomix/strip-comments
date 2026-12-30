import {
  ASSIGNMENT_AFTER_NAME,
  Bracket,
  Char,
  ID_CODES,
  isIdPart,
  isIdStart,
  KEYWORDS_BEFORE_EXPRESSION,
  OTHER_WORD,
  TYPE_CONTINUATION,
  WORD_LENGTHS,
  WORDS,
  type Word,
} from './chars.js';
import { header, inMemberList, isBlockBrace } from './functions.js';
import { findBody, identifierEnd, prevToken, skipTrivia } from './lookahead.js';
import { expectExpression, type State } from './state.js';
import { endTypeAtLineBreak, isTypeAlias } from './typescript.js';

const readWord = (s: State, c: number, start: number): Word => {
  const { input, len } = s;
  let i = c === Char.Backslash ? identifierEnd(s, start) : start + 1;
  while (i < len) {
    const d = input.charCodeAt(i);
    if (d < 128 && ID_CODES[d] !== 0) i++;
    else if (d === Char.Backslash || d >= 128) {
      i = identifierEnd(s, i); // non-ASCII, and `\u0061` and `\u{61}` escapes
      break;
    } else break;
  }
  s.i = i;
  // Most identifiers only need to leave a non-empty lastWord.
  const length = i - start;
  if (c >= 128 || length >= 32 || !(WORD_LENGTHS[c] & (1 << length))) return OTHER_WORD;
  return WORDS.get(input.slice(start, i)) ?? OTHER_WORD;
};

const endArrowBeforeWord = (s: State, word: Word, start: number) => {
  // An identifier cannot continue a complete expression across ASI,
  // except for binary operators and TypeScript assertions.
  if (
    s.scope &&
    s.scope.concise &&
    !s.regexAllowed &&
    word !== 'in' &&
    word !== 'instanceof' &&
    word !== 'as' &&
    word !== 'satisfies' &&
    (prevToken(s, start), s.prevNewline)
  ) {
    while (s.scope && s.scope.concise && s.scope.depth === s.depth && s.scope.brackets === s.brackets)
      s.scope = s.scope.parent;
  }
};

const endTypeBeforeWord = (s: State, word: Word, start: number) => {
  if (
    (s.typeAlias === s.depth || s.typeAnnotation === s.depth || s.frame.declarationBrackets !== undefined) &&
    !TYPE_CONTINUATION.has(word)
  )
    endTypeAtLineBreak(s, start);
};

const scanPropertyName = (s: State) => {
  // `a.return / 2`: a property name, not a keyword
  s.regexAllowed = false;
  s.lastWord = '';
  s.declaring = false;
  s.importing = false;
  s.binding = false;
  s.afterDot = false;
};

const advanceMemberHead = (s: State, start: number) => {
  if (s.frame.memberBrackets === s.brackets) {
    // A method body or an implicit semicolon can also start a new
    // member. An initializer after '=' still admits JSX on a new line.
    const prev = prevToken(s, start);
    if (start === s.memberAt || s.input.charCodeAt(prev) === Char.BraceClose || (s.prevNewline && !s.regexAllowed)) {
      s.memberAt = skipTrivia(s, s.i); // new <T>, abstract new<T>, m?<T>
    }
  }
};

const trackFunctionOrClass = (s: State, word: Word, start: number) => {
  if (word === 'function') header(s, s.i, s.lastWord === 'async', true);
  // `export default function () {}` is a declaration
  const inExpression =
    s.lastWord === 'async'
      ? s.asyncInExpression
      : s.lastWord !== 'default' && s.regexAllowed && !isBlockBrace(s, start);
  // `{ function: 0 }` and `{ class: 1 }` are property names
  const next = s.input.charCodeAt(skipTrivia(s, s.i));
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
    if (s.pendingBodies.length >= 32) s.pendingBodies.shift(); // keep the list short
    s.pendingBodies.push(
      isClass
        ? { isClass, inExpression, bodyAt: findBody(s, s.i) }
        : { isClass, inExpression, depth: s.depth, bodyAt: -2 },
    );
  }
};

const trackHeader = (s: State, word: Word, start: number) => {
  if (word === 'function' || word === 'class') {
    trackFunctionOrClass(s, word, start);
  } else if (word === 'async') {
    if (!s.params || s.i > s.params.at) header(s, s.i, true, false);
    s.asyncInExpression = s.regexAllowed && s.lastWord !== 'default' && !isBlockBrace(s, start);
  } else if (word === 'interface' && s.jsx && s.typescript && isIdStart(s.input.charCodeAt(skipTrivia(s, s.i)))) {
    s.interfaceAt = findBody(s, s.i);
  } else if (word === 'type' && isTypeAlias(s, start)) {
    s.typeAlias = s.depth;
  }
};

const updateTypeContext = (s: State, word: Word, start: number) => {
  s.afterAs = s.assertion && !!s.lastWord;
  s.assertion =
    s.typescript &&
    (word === 'as' || word === 'satisfies') &&
    !s.regexAllowed &&
    !s.declaring &&
    s.lastWord !== 'class' &&
    s.lastWord !== 'interface' &&
    s.lastWord !== 'enum' &&
    s.lastWord !== 'namespace' &&
    (prevToken(s, start), !s.prevNewline);
  s.afterClass =
    s.lastWord === 'class' || s.lastWord === 'interface' || s.lastWord === 'extends' || s.lastWord === 'implements';
};

const updateBinding = (s: State) => {
  // `let a, b`: a name after a comma of the declaration itself, not one
  // inside `[a, b]` or `Map<K, V>`
  s.binding =
    s.declaring || (s.afterComma && s.brackets === s.frame.declarationBrackets && s.typeArgStarts.length === 0);
  s.afterComma = false;
};

const isAwaitOrYieldKeyword = (s: State, word: Word) => {
  const next = skipTrivia(s, s.i);
  const d = s.input.charCodeAt(next);
  // In scripts an unbound name can also be used as a divisor.
  // A binding, shorthand or assignment excludes module-level await.
  if (
    word === 'await' &&
    !s.scope &&
    !s.afterAs &&
    s.typeAlias < 0 &&
    s.typeAnnotation < 0 &&
    (s.binding ||
      s.lastWord === 'function' ||
      s.lastWord === 'class' ||
      d === Char.ParenClose ||
      d === Char.BracketClose ||
      (d === Char.BraceClose && s.frame.kind === Bracket.ObjectBrace) ||
      d === Char.Comma ||
      (!inMemberList(s) &&
        (d === Char.Semicolon ||
          d === Char.Equals ||
          (d === Char.Dot && ID_CODES[s.input.charCodeAt(next + 1)] !== 2) ||
          ASSIGNMENT_AFTER_NAME.test(s.input.slice(next, next + 4)))))
  )
    s.scriptAwait = true;
  let keyword = word === 'yield' ? !!s.scope && s.scope.generator : s.scope ? s.scope.async : !s.scriptAwait;
  if (
    s.afterClass ||
    s.lastWord === 'enum' ||
    s.lastWord === 'namespace' ||
    (s.frame.kind === Bracket.ForParen && s.input.startsWith('of', next) && !isIdPart(s.input.charCodeAt(next + 2)))
  )
    keyword = false;
  if (keyword && !s.scope && s.jsx && d === Char.LessThan) {
    // A paired JSX element needs a closing tag somewhere ahead.
    if (s.lastClosingTag < 0) s.lastClosingTag = s.input.lastIndexOf('</') + 1;
    const name = skipTrivia(s, next + 1);
    if (
      s.lastClosingTag <= next &&
      isIdStart(s.input.charCodeAt(name)) &&
      s.input.charCodeAt(skipTrivia(s, identifierEnd(s, name))) === Char.GreaterThan
    )
      keyword = false;
  }
  return keyword;
};

const allowsRegexAfterWord = (s: State, word: Word, start: number, prevBinding: boolean) => {
  const label = s.lastWord === 'break' || s.lastWord === 'continue';
  if (word === OTHER_WORD) return s.binding || label;
  const keyword =
    word === 'await' || word === 'yield' ? isAwaitOrYieldKeyword(s, word) : KEYWORDS_BEFORE_EXPRESSION.has(word);
  return (
    (keyword &&
      !s.afterAs &&
      // `of` is a keyword only after a binding in `for (const x of`, not in `for (of / 2;;)`
      // (and after a destructuring pattern: `for (const {x} of`)
      (word !== 'of' ||
        (s.frame.kind === Bracket.ForParen &&
          (!s.regexAllowed || prevBinding || s.input.charCodeAt(prevToken(s, start)) === Char.BraceClose)))) ||
    // nothing can follow these but a new statement: `break\n/re/`, `break L\n/re/`, `let x\n/re/`
    word === 'debugger' ||
    word === 'break' ||
    word === 'continue' ||
    s.binding ||
    label
  );
};

const trackDeclaration = (s: State, word: Word) => {
  if (word === OTHER_WORD) {
    s.declaring = false;
    s.importing = false;
    return;
  }
  s.declaring = word === 'let' || word === 'const' || word === 'var';
  if (s.declaring) {
    // A property key like { let: 0, x: 1 } must not turn x into a binding.
    const next = s.input.charCodeAt(skipTrivia(s, s.i));
    s.declaring = isIdStart(next) || next === Char.BracketOpen || next === Char.BraceOpen || next === Char.Backslash;
  }
  if (s.declaring) s.frame.declarationBrackets = s.brackets;
  s.importing = word === 'import' || word === 'from';
};

export const scanWord = (s: State, c: number) => {
  const start = s.i;
  const word = readWord(s, c, start);
  if (s.afterDot) return scanPropertyName(s);
  endArrowBeforeWord(s, word, start);
  endTypeBeforeWord(s, word, start);
  advanceMemberHead(s, start);
  if (word !== OTHER_WORD) trackHeader(s, word, start);
  updateTypeContext(s, word, start);
  const prevBinding = s.binding;
  updateBinding(s);
  s.regexAllowed = allowsRegexAfterWord(s, word, start, prevBinding);
  trackDeclaration(s, word);
  // `for await (` is a `for (`
  s.lastWord = word === 'await' && s.lastWord === 'for' ? 'for' : word;
};

export const scanNumber = (s: State) => {
  s.i++;
  while (s.i < s.len) {
    const d = s.input.charCodeAt(s.i);
    if (isIdPart(d) || d === Char.Dot) s.i++;
    else break;
  }
  s.regexAllowed = false;
  s.lastWord = '';
  s.afterDot = false;
  s.declaring = false;
  s.importing = false;
  s.binding = false;
  s.afterComma = false;
};

export const scanPrivateName = (s: State) => {
  if (isIdStart(s.input.charCodeAt(s.i + 1))) {
    // `this.#return / 2`: a private name
    s.i++;
    while (s.i < s.len && isIdPart(s.input.charCodeAt(s.i))) s.i++;
    s.regexAllowed = false;
    s.lastWord = '';
    return;
  }
  s.i++;
  expectExpression(s);
};
