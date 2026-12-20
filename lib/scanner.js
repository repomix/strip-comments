'use strict';

const { Node, Block } = require('./Node');

/**
 * A small scanner that finds the comments in JavaScript, TypeScript and JSX
 * source. Unlike the shared regex parser, it knows enough of the grammar to
 * skip over strings, template literals (including nested `${}`), regular
 * expression literals and JSX text, so `//` or `/*` inside those is not
 * mistaken for a comment.
 *
 * It is not a full parser. Where the grammar is ambiguous without one (for
 * example `/` as division or as the start of a regex), it uses the previous
 * token to decide, and prefers keeping a comment over cutting code.
 */

// Same as the javascript profile in `lib/languages.js`.
const BLOCK_OPEN_REGEX = /^\/\*(?:\*(?!\/))?(!?)/;
const LINE_PROTECTED_REGEX = /^\/\/(!?)/;

// Words after which a `/` starts a regex and a `<` may start JSX.
const KEYWORDS_BEFORE_EXPRESSION = new Set([
  'return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw',
  'case', 'do', 'else', 'yield', 'await', 'extends', 'default'
]);

// Keywords whose `(...)` is followed by a statement, so `if (a) /re/` is a regex.
const CONTROL_KEYWORDS = new Set(['if', 'while', 'for', 'with']);

// Keywords after which `{` starts an object literal, not a block.
const KEYWORDS_BEFORE_OBJECT = new Set([...KEYWORDS_BEFORE_EXPRESSION].filter(w => w !== 'do' && w !== 'else'));

// Kinds of open brackets on the stack.
const BRACE = 0; // a block: a `/` after its `}` starts a regex
const OBJECT_BRACE = 7; // an object literal or other expression: a `/` after its `}` is division
const EXPRESSION_BODY = 8; // the body of a function or class expression: a block inside, a value after
const TEMPLATE_EXPR = 1;
const JSX_CHILD_EXPR = 2;
const JSX_ATTR_EXPR = 3;
const JSX_ELEMENT = 4;
const PAREN = 5;
const CONTROL_PAREN = 6;

// Scanner modes.
const MODE_JS = 0;
const MODE_JSX_TAG = 1;
const MODE_JSX_CHILDREN = 2;

const isUnicodeSpace = c => c === 0xa0 || c === 0x1680 || (c >= 0x2000 && c <= 0x200a) ||
  c === 0x2028 || c === 0x2029 || c === 0x202f || c === 0x205f || c === 0x3000 || c === 0xfeff;
const isIdStart = c => (c >= 97 && c <= 122) || (c >= 65 && c <= 90) || c === 95 || c === 36 ||
  (c >= 0x80 && !isUnicodeSpace(c));
const isIdPart = c => isIdStart(c) || (c >= 48 && c <= 57);
const isLineTerminator = c => c === 10 || c === 13 || c === 0x2028 || c === 0x2029;
const isSpace = c => c === 32 || c === 9 || c === 10 || c === 13;

/**
 * Returns the comment ranges in `input` as a flat array:
 * `[start, end, start, end, ...]`, with `end` exclusive.
 *
 * @param {String} input
 * @param {Boolean} jsx Recognize JSX. Turn this off for `.ts` sources, where
 *   `<T>value` is a type assertion.
 * @return {Number[]}
 */

const scanComments = (input, jsx = true) => {
  const ranges = [];
  const len = input.length;
  const stack = [];
  const top = () => stack[stack.length - 1];
  // Pending ternary `?` count for each bracket depth, so a `:` that closes a
  // ternary can be told from `case x:`, a label or a property name.
  const ternaries = [0];
  let ternaryColon = -1; // index of the last `:` that closed a ternary
  const push = kind => {
    stack.push(kind);
    ternaries[stack.length] = 0;
  };
  let i = 0;
  let regexAllowed = true; // a `/` here starts a regex, and a `<` may start JSX
  let lastWord = ''; // the previous token, if it was a word
  let afterDot = false; // the previous token was a member access `.`
  let mode = MODE_JS;
  let tagAngles = 0; // depth of `<...>` type arguments inside a JSX tag name

  // A hashbang line is not a comment.
  if (input.charCodeAt(0) === 35 && input.charCodeAt(1) === 33) {
    i = input.indexOf('\n');
    if (i < 0) return ranges;
  }
  const codeStart = i;

  // Scans a template literal body from `i` (after the opening backtick or a `}`
  // closing an expression). Stops after the closing backtick, or after `${`.
  const templateBody = () => {
    while (i < len) {
      const c = input.charCodeAt(i);
      if (c === 92) {
        i += 2;
      } else if (c === 96) {
        i++;
        regexAllowed = false;
        lastWord = '';
        return;
      } else if (c === 36 && input.charCodeAt(i + 1) === 123) {
        i += 2;
        push(TEMPLATE_EXPR);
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
    const end = close < 0 ? len : close + 2;
    ranges.push(i, end);
    i = end;
  };

  // Last index of each closing tag name (`</name`, or `</>` as ''), built on
  // first use so that checking for a closing tag stays linear.
  let closingTags = null;
  const hasClosingTag = (name, from) => {
    if (closingTags === null) {
      closingTags = new Map();
      let p = input.indexOf('</');
      while (p >= 0) {
        let q = p + 2;
        while (q < len) {
          const d = input.charCodeAt(q);
          if (isIdPart(d) || d === 46 || d === 45 || d === 58) q++;
          else break;
        }
        closingTags.set(input.slice(p + 2, q), p);
        p = input.indexOf('</', p + 2);
      }
    }
    const last = closingTags.get(name);
    return last !== undefined && last >= from;
  };

  // Decides whether a `{` at `at` opens a block or an object literal, from the
  // token before it (skipping whitespace and comments). The same test tells a
  // statement position from an expression position for `function` and `class`.
  const isBlockBrace = (at = i) => {
    let j = at - 1;
    let r = ranges.length - 1;
    for (;;) {
      while (j >= codeStart && (isSpace(input.charCodeAt(j)) || isUnicodeSpace(input.charCodeAt(j)))) j--;
      if (r < 0 || ranges[r] <= j) break;
      j = ranges[r - 1] - 1; // skip back over a comment (it may end in spaces)
      r -= 2;
    }
    if (j < codeStart) return true;
    // After a value: `class A {`, `function f() {`.
    if (!regexAllowed) return true;
    const p = input.charCodeAt(j);
    if (lastWord) return !KEYWORDS_BEFORE_OBJECT.has(lastWord);
    if (p === 41 || p === 59 || p === 125 || p === 62) return true; // ) ; } > (also =>)
    if (p === 123) return top() === BRACE || top() === EXPRESSION_BODY; // `{ {` is a block only inside a block
    if (p === 58) {
      // `c ? a : {`, or `a: {` in an object; `case 1: {` and labels are blocks
      return j !== ternaryColon && top() !== OBJECT_BRACE;
    }
    return false;
  };

  // Helpers that look ahead through TypeScript types. They skip strings and
  // comments, and stop after LOOKAHEAD characters so the scan stays linear.
  const LOOKAHEAD = 1024;
  const CLOSE = { 40: 41, 91: 93, 60: 62, 123: 125 }; // ( [ < {
  // Skips whitespace and comments from `k`.
  const skipTrivia = k => {
    for (;;) {
      const d = input.charCodeAt(k);
      if (isSpace(d) || isUnicodeSpace(d)) k++;
      else if (d === 47 && input.charCodeAt(k + 1) === 47) {
        while (k < len && !isLineTerminator(input.charCodeAt(k))) k++;
      } else if (d === 47 && input.charCodeAt(k + 1) === 42) {
        const e = input.indexOf('*/', k + 2);
        k = e < 0 ? len : e + 2;
      } else return k;
    }
  };
  // From an opening `(`, `[`, `<` or `{` at `k`, returns the index after its
  // match, or -1. The `>` of `=>` does not close a `<`.
  const skipGroup = k => {
    const limit = Math.min(len, k + LOOKAHEAD);
    const closers = [];
    while (k < limit) {
      k = skipTrivia(k);
      const d = input.charCodeAt(k);
      if (d === 34 || d === 39 || d === 96) {
        let e = k + 1;
        while (e < len && input.charCodeAt(e) !== d) e += input.charCodeAt(e) === 92 ? 2 : 1;
        k = e + 1;
        continue;
      }
      if (CLOSE[d] !== undefined) closers.push(CLOSE[d]);
      else if (d === closers[closers.length - 1] && !(d === 62 && input.charCodeAt(k - 1) === 61)) {
        closers.pop();
        if (closers.length === 0) return k + 1;
      } else if (d === 59 || ((d === 41 || d === 93 || d === 125) && d !== closers[closers.length - 1])) {
        return -1; // a statement end or an unmatched bracket: not a type
      }
      k++;
    }
    return -1;
  };
  // Returns the index of the `{` that opens a function or class body, scanning
  // from `k` past a TypeScript return type (`: { a: 1 }`, `: Promise<{}>`) or
  // a class heritage clause (`extends B<{ a: 1 }>`), or -1.
  const findBody = k => {
    const limit = Math.min(len, k + LOOKAHEAD);
    let typeNext = false; // the next `{` would be a type, not the body
    while (k < limit) {
      k = skipTrivia(k);
      const d = input.charCodeAt(k);
      if (d === 123 && !typeNext) return k;
      if (d === 123 || d === 40 || d === 91 || d === 60) {
        k = skipGroup(k);
        if (k < 0) return -1;
        typeNext = false;
      } else if (d === 61 && input.charCodeAt(k + 1) === 62) { // =>
        k += 2;
        typeNext = true;
      } else if (d === 58 || d === 124 || d === 38 || d === 44 || d === 63) { // : | & , ?
        k++;
        typeNext = true;
      } else if (d === 59 || d === 41 || d === 93 || d === 125) {
        return -1;
      } else if (d === 34 || d === 39 || d === 96) { // a string literal type
        let e = k + 1;
        while (e < len && input.charCodeAt(e) !== d) e += input.charCodeAt(e) === 92 ? 2 : 1;
        k = e + 1;
        typeNext = false;
      } else {
        // a word such as a type name, `extends`, `implements`, `keyof`
        const s0 = k;
        while (k < len && isIdPart(input.charCodeAt(k))) k++;
        if (k === s0) k++;
        const w = input.slice(s0, k);
        typeNext = w === 'keyof' || w === 'typeof' || w === 'extends' || w === 'implements' || w === 'is';
      }
    }
    return -1;
  };

  // A `function` or `class` in expression position (`x = function () {}`):
  // its body `{` is pushed as EXPRESSION_BODY, so a `/` after the `}` is
  // division. `bodyAt` is the index of that `{`, found once the parameter list
  // of a function has closed (`depth` is the stack depth of the keyword).
  let pendingBody = null;
  let asyncInExpression = false;

  let nextGt = -1; // cached index of the next `>`, so the search stays linear

  // Whether the `<` at `i` starts the type parameters of an arrow function:
  // `<T extends X>(params): Type =>`.
  const isGenericArrow = () => {
    let k = skipGroup(i);
    if (k < 0) return false;
    k = skipTrivia(k);
    if (input.charCodeAt(k) !== 40) return false;
    k = skipGroup(k);
    if (k < 0) return false;
    const limit = Math.min(len, k + LOOKAHEAD);
    k = skipTrivia(k);
    if (input.charCodeAt(k) === 58) { // a return type
      k++;
      while (k < limit) {
        k = skipTrivia(k);
        const d = input.charCodeAt(k);
        if (d === 61 && input.charCodeAt(k + 1) === 62) break;
        if (d === 40 || d === 60 || d === 91 || d === 123) {
          k = skipGroup(k);
          if (k < 0) return false;
        } else if (d === 59 || d === 44 || d === 41 || d === 125) {
          return false;
        } else {
          k++;
        }
      }
    }
    return input.charCodeAt(k) === 61 && input.charCodeAt(k + 1) === 62;
  };

  // Decides whether the `<` at `i` opens a JSX element. Returns the index just
  // after the tag name if it does, or -1.
  const jsxTagNameEnd = () => {
    let j = i + 1;
    if (!isIdStart(input.charCodeAt(j))) return -1;
    while (j < len) {
      const d = input.charCodeAt(j);
      if (isIdPart(d) || d === 46 || d === 45 || d === 58) j++;
      else break;
    }
    const name = input.slice(i + 1, j);
    let k = j;
    while (k < len && isSpace(input.charCodeAt(k))) k++;
    const spaced = k > j;
    const next = input.charCodeAt(k);

    // A tag name is followed by a space, `>`, `/` or `<` (type arguments).
    if (!spaced && next !== 62 && next !== 47 && next !== 60) return -1;
    // `<const T,>`: a const type parameter.
    if (name === 'const' && spaced) return -1;
    // `<T,>`: a type parameter list.
    if (next === 44) return -1;
    // `<T = X>`: a type parameter default.
    if (next === 61 && spaced) return input.charCodeAt(k + 1) === 62 ? j : -1;
    // `<T extends X>` is a type parameter, while `<Foo extends="x">` and
    // `<Foo extends disabled>...</Foo>` are elements with an `extends` attribute.
    if (spaced && input.startsWith('extends', k) && !isIdPart(input.charCodeAt(k + 7))) {
      let m = k + 7;
      while (input.charCodeAt(m) === 32) m++;
      const after = input.charCodeAt(m);
      if (after === 61 || after === 47 || after === 62) return j; // extends=, extends />, extends>
      // `<Foo extends disabled />`: the tag ends with `/>`
      if (nextGt < m) {
        nextGt = input.indexOf('>', m);
        if (nextGt < 0) nextGt = len; // none left: never search again
      }
      if (nextGt < len && input.charCodeAt(nextGt - 1) === 47) return j;
      // `<T extends X>(x: T) => x` is a generic arrow, even when a `<T>` element follows
      if (isGenericArrow()) return -1;
      return hasClosingTag(name, k) ? j : -1;
    }
    // `<T>(x: T) => ...`: no closing tag means a type parameter.
    if (next === 62 && !hasClosingTag(name, k)) return -1;
    return j;
  };

  while (i < len) {
    const c = input.charCodeAt(i);

    if (mode === MODE_JSX_CHILDREN) {
      // JSX text runs until `{` or `<`. Nothing in it is a comment.
      if (c === 123) {
        push(JSX_CHILD_EXPR);
        mode = MODE_JS;
        regexAllowed = true;
        lastWord = '';
        i++;
      } else if (c === 60) {
        if (input.charCodeAt(i + 1) === 47) {
          // closing tag
          const end = input.indexOf('>', i);
          i = end < 0 ? len : end + 1;
          if (top() === JSX_ELEMENT) stack.pop();
          if (top() !== JSX_ELEMENT) {
            mode = MODE_JS;
            regexAllowed = false;
            lastWord = '';
          }
        } else {
          mode = MODE_JSX_TAG;
          tagAngles = 0;
          i++;
        }
      } else {
        i++;
        while (i < len) {
          const d = input.charCodeAt(i);
          if (d === 123 || d === 60) break;
          i++;
        }
      }
      continue;
    }

    if (mode === MODE_JSX_TAG) {
      // Inside an opening tag: attributes, strings, `{expressions}`, comments.
      if (c === 34 || c === 39) {
        const end = input.indexOf(c === 34 ? '"' : "'", i + 1);
        i = end < 0 ? len : end + 1;
      } else if (c === 123) {
        push(JSX_ATTR_EXPR);
        mode = MODE_JS;
        regexAllowed = true;
        lastWord = '';
        i++;
      } else if (c === 47) {
        const n = input.charCodeAt(i + 1);
        if (n === 47) {
          lineComment();
        } else if (n === 42) {
          blockComment();
        } else if (n === 62 && tagAngles === 0) {
          // self-closing tag
          i += 2;
          if (top() === JSX_ELEMENT) {
            mode = MODE_JSX_CHILDREN;
          } else {
            mode = MODE_JS;
            regexAllowed = false;
            lastWord = '';
          }
        } else {
          i++;
        }
      } else if (c === 60) {
        tagAngles++;
        i++;
      } else if (c === 62 && tagAngles > 0 && input.charCodeAt(i - 1) === 61) {
        i++; // the `>` of `=>` in a type argument: `<Box<() => void> />`
      } else if (c === 62) {
        i++;
        if (tagAngles > 0) {
          tagAngles--;
        } else {
          push(JSX_ELEMENT);
          mode = MODE_JSX_CHILDREN;
        }
      } else {
        i++;
      }
      continue;
    }

    // JavaScript / TypeScript
    // Unicode spaces such as U+00A0 are whitespace too
    if (isSpace(c) || c === 11 || c === 12 || isUnicodeSpace(c)) {
      i++;
      continue;
    }

    if (isIdStart(c)) {
      const start = i++;
      while (i < len && isIdPart(input.charCodeAt(i))) i++;
      const word = input.slice(start, i);
      if (afterDot) {
        // `a.return / 2`: a property name, not a keyword
        regexAllowed = false;
        lastWord = '';
      } else {
        if (word === 'function' || word === 'class') {
          // `export default function () {}` is a declaration
          const inExpression = lastWord === 'async' ? asyncInExpression
            : lastWord !== 'default' && regexAllowed && !isBlockBrace(start);
          if (inExpression) {
            pendingBody = word === 'function' ? { depth: stack.length, bodyAt: -2 } : { bodyAt: findBody(i) };
          }
        } else if (word === 'async') {
          asyncInExpression = regexAllowed && lastWord !== 'default' && !isBlockBrace(start);
        }
        // `of` is a keyword only in `for (... of ...)`; elsewhere `of / 2` is division
        regexAllowed = KEYWORDS_BEFORE_EXPRESSION.has(word) && (word !== 'of' || top() === CONTROL_PAREN);
        lastWord = word;
      }
      afterDot = false;
      continue;
    }

    if (c >= 48 && c <= 57) {
      i++;
      while (i < len) {
        const d = input.charCodeAt(i);
        if (isIdPart(d) || d === 46) i++;
        else break;
      }
      regexAllowed = false;
      lastWord = '';
      afterDot = false;
      continue;
    }

    const wasDot = afterDot;
    afterDot = false;

    switch (c) {
      case 47: { // /
        const n = input.charCodeAt(i + 1);
        if (n === 47) {
          lineComment();
          continue;
        }
        if (n === 42) {
          blockComment();
          continue;
        }
        if (regexAllowed) {
          // A regex literal must close on the same line. If it does not, treat
          // the `/` as division.
          let j = i + 1;
          let inClass = false;
          let closed = false;
          while (j < len) {
            const d = input.charCodeAt(j);
            if (d === 10 || d === 13) break;
            // Skip the escaped character, treating CRLF as one, as in strings.
            if (d === 92) j += input.charCodeAt(j + 1) === 13 && input.charCodeAt(j + 2) === 10 ? 2 : 1;
            else if (d === 91) inClass = true;
            else if (d === 93) inClass = false;
            else if (d === 47 && !inClass) {
              closed = true;
              break;
            }
            j++;
          }
          if (closed) {
            i = j + 1;
            while (i < len && isIdPart(input.charCodeAt(i))) i++; // flags
            regexAllowed = false;
            lastWord = '';
            continue;
          }
        }
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;
      }

      case 34: // "
      case 39: { // '
        let j = i + 1;
        while (j < len) {
          const d = input.charCodeAt(j);
          if (d === c) {
            j++;
            break;
          }
          if (d === 92) {
            j += input.charCodeAt(j + 1) === 13 && input.charCodeAt(j + 2) === 10 ? 3 : 2;
            continue;
          }
          if (d === 10 || d === 13) break; // unterminated: recover at the end of the line
          j++;
        }
        i = j;
        regexAllowed = false;
        lastWord = '';
        continue;
      }

      case 96: // `
        i++;
        templateBody();
        continue;

      case 123: // {
        if (pendingBody !== null && i === pendingBody.bodyAt) {
          pendingBody = null;
          push(EXPRESSION_BODY);
        } else {
          push(isBlockBrace() ? BRACE : OBJECT_BRACE);
        }
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;

      case 125: { // }
        i++;
        const kind = top();
        if (kind === TEMPLATE_EXPR) {
          stack.pop();
          templateBody();
          continue;
        }
        if (kind === JSX_CHILD_EXPR) {
          stack.pop();
          mode = MODE_JSX_CHILDREN;
          continue;
        }
        if (kind === JSX_ATTR_EXPR) {
          stack.pop();
          mode = MODE_JSX_TAG;
          continue;
        }
        if (kind === BRACE || kind === OBJECT_BRACE || kind === EXPRESSION_BODY) stack.pop();
        // `{} / 2` and `function () {} / 2` are division, while
        // `if (a) {} /re/.test(s)` and `function f() {} /re/` are regexes
        regexAllowed = kind === BRACE;
        lastWord = '';
        continue;
      }

      case 40: // (
        push(CONTROL_KEYWORDS.has(lastWord) ? CONTROL_PAREN : PAREN);
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;

      case 41: { // )
        i++;
        const kind = top();
        if (kind === PAREN || kind === CONTROL_PAREN) {
          stack.pop();
          regexAllowed = kind === CONTROL_PAREN;
          // the parameter list of a function expression has closed
          if (pendingBody !== null && pendingBody.bodyAt === -2 && stack.length === pendingBody.depth) {
            pendingBody.bodyAt = findBody(i);
          }
        } else {
          regexAllowed = false;
        }
        lastWord = '';
        continue;
      }

      case 93: // ]
        i++;
        regexAllowed = false;
        lastWord = '';
        continue;

      case 46: // .
        i++;
        afterDot = input.charCodeAt(i) !== 46 && !wasDot; // not part of `...`
        regexAllowed = true;
        lastWord = '';
        continue;

      case 43: // +
      case 45: // -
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

      case 33: // !
        i++;
        // `a! / b`: a TypeScript non-null assertion keeps the previous state
        if (!regexAllowed && input.charCodeAt(i) !== 61) {
          lastWord = '';
          continue;
        }
        regexAllowed = true;
        lastWord = '';
        continue;

      case 60: { // <
        if (input.charCodeAt(i + 1) === 60) { // <<
          i += 2;
          regexAllowed = true;
          lastWord = '';
          continue;
        }
        if (jsx && regexAllowed) {
          if (input.charCodeAt(i + 1) === 62) {
            // fragment `<>`
            if (hasClosingTag('', i + 1)) {
              push(JSX_ELEMENT);
              mode = MODE_JSX_CHILDREN;
              i += 2;
              continue;
            }
          } else {
            const end = jsxTagNameEnd();
            if (end >= 0) {
              mode = MODE_JSX_TAG;
              tagAngles = 0;
              i = end;
              continue;
            }
          }
        }
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;
      }

      case 63: { // ?
        i++;
        const n = input.charCodeAt(i);
        if (n === 63) { // `??`, `??=`
          i++;
        } else if (n === 46 && !(input.charCodeAt(i + 1) >= 48 && input.charCodeAt(i + 1) <= 57)) { // `?.`
          i++;
        } else {
          // A ternary, unless a TypeScript optional marker: `x?: T`, `(x?)`, `(x?, y)`, `x? = 1`
          let k = i;
          while (k < len && isSpace(input.charCodeAt(k))) k++;
          const d = input.charCodeAt(k);
          if (d !== 58 && d !== 41 && d !== 44 && d !== 61) ternaries[stack.length]++;
        }
        regexAllowed = true;
        lastWord = '';
        continue;
      }

      case 58: // :
        if (ternaries[stack.length] > 0) {
          ternaries[stack.length]--;
          ternaryColon = i;
        }
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;

      case 59: // ;
        ternaries[stack.length] = 0; // a ternary never spans a statement end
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

  return ranges;
};

/**
 * Parses `input` into the same CST shape as `lib/parse.js`, using
 * `scanComments` to find the comments, so `lib/compile.js` handles every
 * option (`line`, `block`, `keepProtected`, `first`, `preserveNewlines`) the
 * same way it does for the regex languages.
 */

const parseScanner = (input, options = {}) => {
  const ranges = scanComments(input, options.jsx !== false);
  const cst = new Block({ type: 'root', nodes: [] });
  let last = 0;

  const text = value => {
    if (value) cst.push(new Node({ type: 'text', value }));
  };

  for (let k = 0; k < ranges.length; k += 2) {
    const start = ranges[k];
    const end = ranges[k + 1];
    const isBlock = input.charCodeAt(start + 1) === 42;

    if (isBlock ? !options.block : !options.line) continue;

    text(input.slice(last, start));
    const value = input.slice(start, end);

    if (isBlock) {
      // Same tokens as the javascript regexes: `/*`, `/**` or `/*!` opens, and
      // `*/` closes together with one newline right after it.
      const open = BLOCK_OPEN_REGEX.exec(value);
      const closed = end - start >= open[0].length + 2 && value.endsWith('*/');
      const block = new Block({ type: 'block' });
      block.push(new Node({ type: 'open', value: open[0], match: open }));
      const inner = value.slice(open[0].length, closed ? -2 : value.length);
      if (inner) block.push(new Node({ type: 'text', value: inner }));
      last = end;
      if (closed) {
        const newline = input.charCodeAt(end) === 10 ? '\n' : '';
        block.push(new Node({ type: 'close', value: '*/' + newline, newline }));
        last += newline.length;
      }
      cst.push(block);
    } else {
      cst.push(new Node({ type: 'line', value, match: LINE_PROTECTED_REGEX.exec(value) }));
      last = end;
    }
  }

  text(input.slice(last));
  return cst;
};

module.exports = { scanComments, parseScanner };
