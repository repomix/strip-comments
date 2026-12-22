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
const CONTROL_KEYWORDS = new Set(['if', 'while', 'for', 'with', 'catch', 'switch']);

// Keywords after which `{` starts an object literal, not a block.
const KEYWORDS_BEFORE_OBJECT = new Set([...KEYWORDS_BEFORE_EXPRESSION].filter(w => w !== 'do' && w !== 'else'));

// A leading /= can also start a regex, so handle it at the slash.
const ASSIGNMENT_AFTER_NAME = /^(?:[+*%&|^-]|\*\*|&&|\|\||\?\?|<<|>>>?)=/;

// Characters after which a `/` starts a regex inside a look-ahead.
const REGEX_AFTER = '(,=:[!&|?{};';

// Characters that can continue a type at the start of a line.
const TYPE_CONTINUATION_CODES = new Uint8Array(128);
for (const ch of '|&.?[>=,)]}') TYPE_CONTINUATION_CODES[ch.charCodeAt(0)] = 1;

// These types cannot take type arguments, even without a space before '<'.
const CLOSED_TYPES = new Set(['any', 'unknown', 'never', 'void', 'object', 'string', 'number', 'boolean',
  'bigint', 'symbol', 'undefined', 'null', 'this', 'true', 'false']);

// Words after which a type continues on the next line.
const TYPE_CONTINUATION = new Set(['extends', 'keyof', 'typeof', 'infer', 'is', 'as', 'readonly', 'unique', 'asserts', 'new']);

// Kinds of open brackets on the stack.
const BRACE = 0; // a block: a `/` after its `}` starts a regex
const OBJECT_BRACE = 7; // an object literal or other expression: a `/` after its `}` is division
const EXPRESSION_BODY = 8; // the body of a function or class expression: a block inside, a value after
const TEMPLATE_EXPR = 1;
const JSX_CHILD_EXPR = 2;
const JSX_ATTR_EXPR = 3;
const JSX_ELEMENT = 4;
const JSX_TAG_TEMPLATE = 11; // a template literal type in a tag's type arguments
const JSX_ATTR_ELEMENT = 10; // an element as an attribute value: `<X a=<Y /> />`
const PAREN = 5;
const CONTROL_PAREN = 6;
const FOR_PAREN = 9; // `for (...)`: like CONTROL_PAREN, and the only place where `of` is a keyword

// Scanner modes.
const MODE_JS = 0;
const MODE_JSX_TAG = 1;
const MODE_JSX_CHILDREN = 2;

const isUnicodeSpace = c => c === 0xa0 || c === 0x1680 || (c >= 0x2000 && c <= 0x200a) ||
  c === 0x2028 || c === 0x2029 || c === 0x202f || c === 0x205f || c === 0x3000 || c === 0xfeff;
// ASCII identifier characters: 1 = start, 2 = part only (digits)
const ID_CODES = new Uint8Array(128);
for (let c = 0; c < 128; c++) {
  if ((c >= 97 && c <= 122) || (c >= 65 && c <= 90) || c === 95 || c === 36) ID_CODES[c] = 1;
  else if (c >= 48 && c <= 57) ID_CODES[c] = 2;
}
const isIdStart = c => (c < 128 ? ID_CODES[c] === 1 : c === c && !isUnicodeSpace(c));
const isIdPart = c => (c < 128 ? ID_CODES[c] !== 0 : c === c && !isUnicodeSpace(c));
const isLineTerminator = c => c === 10 || c === 13 || c === 0x2028 || c === 0x2029;
const isSpace = c => c === 32 || c === 9 || c === 10 || c === 13 || c === 11 || c === 12;

/**
 * Returns the comment ranges in `input` as a flat array:
 * `[start, end, start, end, ...]`, with `end` exclusive.
 *
 * @param {String} input
 * @param {Boolean} jsx Recognize JSX. Turn this off for `.ts` sources, where
 *   `<T>value` is a type assertion.
 * @param {Boolean} typescript Apply TypeScript-only readings, such as `f<T> / x`
 *   being type arguments and a division. Defaults to `!jsx`.
 * @return {Number[]}
 */

const scanComments = (input, jsx = true, typescript = !jsx, metadata, replay) => {
  let moduleSyntax = false;
  const scriptAt = replay ? replay.at : -1;
  let lastLineStart = -1;
  const onLastLine = at => {
    if (lastLineStart < 0) {
      lastLineStart = input.length;
      while (lastLineStart && !isLineTerminator(input.charCodeAt(lastLineStart - 1))) lastLineStart--;
    }
    return at >= lastLineStart;
  };
  const evidence = replay || { at: -1 };
  let alternative;
  // A top-level await can introduce a module regex or JSX, or be a
  // script identifier before division or comparison. Replay at most once.
  const compareScript = at => {
    if (replay || alternative) return;
    evidence.at = at;
    alternative = scanComments(input, jsx, typescript, undefined, evidence);
  };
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
    declarations[stack.length] = undefined;
    ternaries[stack.length] = 0;
  };
  let i = 0;
  let regexAllowed = true; // a `/` here starts a regex, and a `<` may start JSX
  let lastWord = ''; // the previous token, if it was a word
  let afterDot = false; // the previous token was a member access `.`
  let mode = MODE_JS;
  let tagAngles = 0; // depth of `<...>` type arguments inside a JSX tag name
  let declaring = false; // the previous word was `let`, `const` or `var`
  let binding = false; // the previous word was the name a declaration binds
  const declarations = []; // bracket depth of a declaration in each enclosing frame
  let afterComma = false; // the previous token was a `,`
  let ambientNameAt = -1; // name after a top-level TS declare modifier
  let scriptAwait = false; // a binding rules out module-level await
  let signatureColon = -1; // return annotation of a declared function
  let completeType = false;
  let assertionEnd = -1; // assertions end a value, unlike declaration annotations
  let typeSpanEnd = -1; // first token after an assertion or declaration type
  let assertion = false; // the previous word was a TypeScript assertion operator
  let closingTags;
  let annotationBrackets = 0; // `brackets` when the type annotation started
  let returnType = false; // the annotation is a return type
  let brackets = 0; // open `[` (they are not on the stack)
  let typeAnnotation = -1; // stack depth of a declaration's type annotation (`let x: T`), or -1
  let importing = false; // the previous word was `import` or `from`
  let typeAlias = -1; // stack depth of a TypeScript `type X = ...` being read, or -1
  const typeArgStarts = []; // `<` right after a name (`fn<T>`, `Box<T>`) and whether it follows `as`
  let typeArgEnd = -1; // index of a `>` that closed type arguments
  let afterAs = false; // the previous word is a name right after `as` or `satisfies`
  let afterClass = false; // the previous word is a name right after `class`, `interface`, `extends` or `implements`
  let regexDead = null; // memo of regex scans that failed (see case 47)

  // A hashbang line is not a comment.
  if (input.charCodeAt(0) === 35 && input.charCodeAt(1) === 33) {
    i = 2;
    while (i < len && !isLineTerminator(input.charCodeAt(i))) i++;
    if (i >= len) return ranges;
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
        if (top() === JSX_TAG_TEMPLATE) { // back to the tag that holds the template type
          stack.pop();
          mode = MODE_JSX_TAG;
        }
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
    // A stray opener may be part of a misread literal. Keep the entire tail.
    if (close < 0) {
      i = len;
      return;
    }
    if (metadata && mode === MODE_JSX_TAG && !tagAngles) {
      if (!metadata.tagComments) metadata.tagComments = new Set();
      metadata.tagComments.add(i);
    }
    ranges.push(i, close + 2);
    i = close + 2;
  };

  // Returns the end of the identifier at `k`, including `\uXXXX` and
  // `\u{X}` escapes.
  const identifierEnd = k => {
    while (k < len) {
      const d = input.charCodeAt(k);
      if (isIdPart(d)) {
        k++;
      } else if (d === 92 && input.charCodeAt(k + 1) === 117) {
        if (input.charCodeAt(k + 2) === 123) {
          // A malformed escape in a speculative closing tag must not
          // scan the rest of the file looking for a closing brace.
          let e = k + 3;
          while (e < len && /[0-9a-fA-F]/.test(input[e])) e++;
          if (e === k + 3 || input[e] !== '}' || parseInt(input.slice(k + 3, e), 16) > 0x10ffff) return k + 2;
          k = e + 1;
        } else {
          if (!/^[0-9a-fA-F]{4}$/.test(input.slice(k + 2, k + 6))) return k + 2;
          k += 6;
        }
      } else {
        break;
      }
    }
    return Math.min(k, len);
  };

  // Whether the token before `at` is a `)`.
  const closesParen = at => input.charCodeAt(prevToken(at)) === 41;

  // `type T = string\nfoo()`: a token on a new line that cannot continue a
  // type alias or annotation ends it, unless the line before ends in a way
  // that needs more (`=`, `|`, `extends` and so on).
  const endTypeAtLineBreak = start => {
    if (typeAlias !== stack.length && typeAnnotation !== stack.length && declarations[stack.length] === undefined) return;
    const j = prevToken(start);
    if (prevNewline && !TYPE_CONTINUATION.has(lastWord) && '=|&<,([{:?'.indexOf(input[j]) < 0) {
      // a type cannot go on: a new statement starts (`let x: T\n<A>...</A>`)
      if (typeAlias === stack.length || typeAnnotation === stack.length) regexAllowed = true;
      typeAlias = -1;
      typeAnnotation = -1;
      declarations[stack.length] = undefined;
    }
  };

  // After an element closes: back to its parent's children, to the tag that
  // holds it as an attribute value, or to JavaScript.
  const afterElement = () => {
    if (top() === JSX_ELEMENT) {
      mode = MODE_JSX_CHILDREN;
    } else if (top() === JSX_ATTR_ELEMENT) {
      stack.pop();
      mode = MODE_JSX_TAG;
      tagAngles = 0;
    } else {
      mode = MODE_JS;
      regexAllowed = false;
      lastWord = '';
    }
  };

  // Decides whether a `{` at `at` opens a block or an object literal, from the
  // token before it (skipping whitespace and comments). The same test tells a
  // statement position from an expression position for `function` and `class`.
  // Finds the last character of the token before `at`, skipping whitespace
  // and comments. Sets `prevNewline` when a line break lies in between.
  let prevNewline = false;
  const prevToken = at => {
    let j = at - 1;
    let r = ranges.length - 1;
    prevNewline = false;
    for (;;) {
      for (; j >= codeStart; j--) {
        const d = input.charCodeAt(j);
        if (isLineTerminator(d)) prevNewline = true;
        else if (!isSpace(d) && !isUnicodeSpace(d) && d !== 11 && d !== 12) break;
      }
      if (r < 0 || ranges[r] <= j) break;
      if (input.charCodeAt(ranges[r - 1] + 1) === 42 && /[\n\r\u2028\u2029]/.test(input.slice(ranges[r - 1], ranges[r]))) prevNewline = true;
      j = ranges[r - 1] - 1; // skip back over a comment (it may end in spaces)
      r -= 2;
    }
    return j;
  };

  const isBlockBrace = (at = i) => {
    const j = prevToken(at);
    if (j < codeStart) return true;
    // `x as {}`, `x satisfies {}`: a type literal, a value after its `}`
    if (assertion && lastWord) return false;
    // After a value: `class A {`, `function f() {`.
    if (!regexAllowed) return true;
    const p = input.charCodeAt(j);
    if (lastWord) {
      // `return\n{}`: a line break ends the return statement
      if ((lastWord === 'return' || lastWord === 'yield') && prevNewline) return true;
      // Top-level await can span a line break. A regex following a block
      // or named declaration also admits the script reading of 'await'.
      if (lastWord === 'await' && !scope && prevNewline) {
        const brace = input[at] === '{' ? at : findBody(at);
        const end = brace < 0 ? -1 : skipGroup(brace);
        if (end >= 0) {
          const slash = skipTrivia(end);
          if (input[slash] === '/') {
            const close = skipLiteral(slash);
            if (close > 0) {
              const pattern = input.slice(slash + 1, close - 1).trim();
              if (pattern && !/^['"`]|;[^'"`]*['"`]|;$/.test(pattern)) return true;
            }
          }
        }
      }
      return !KEYWORDS_BEFORE_OBJECT.has(lastWord);
    }
    // After => only a literal brace starts a block. A function or class
    // starts the returned expression. Also distinguish class A<T> from a > {}.
    if (p === 62) return input.charCodeAt(j - 1) === 61 ? input.charCodeAt(at) === 123 : j === typeArgEnd;
    if (p === 41 || p === 59 || p === 125) return true; // ) ; }
    if (p === 123) return top() === BRACE || top() === EXPRESSION_BODY; // `{ {` is a block only inside a block
    if (p === 58) {
      // `c ? a : {`, or `a: {` in an object; `case 1: {` and labels are blocks
      return j !== ternaryColon && top() !== OBJECT_BRACE;
    }
    return false;
  };

  // Helpers that look ahead through TypeScript types. They skip strings and
  // comments, and stop after LOOKAHEAD tokens (whitespace and comments do not
  // count, so LF and CRLF behave the same) to keep the scan linear.
  const LOOKAHEAD = 256;
  const CLOSE = { 40: 41, 91: 93, 60: 62, 123: 125 }; // ( [ < {
  // The index after the first `*/` at or after `k`, or `len`. The last search
  // is remembered, so look-aheads over the same text stay linear.
  let blockFrom = -1;
  let blockFound = -1;
  const blockEnd = k => {
    if (blockFrom < 0 || k < blockFrom || (blockFound >= 0 && k > blockFound)) {
      blockFrom = k;
      blockFound = input.indexOf('*/', k);
    }
    return blockFound < 0 ? len : blockFound + 2;
  };

  // A generic-arrow probe after <a> can read // in JSX text as a
  // comment. Reuse the end for later probes on the same line.
  let lineFrom = -1;
  let lineEnd = -1;
  // Skips whitespace and comments from `k`.
  const skipTrivia = (k, cache) => {
    let ends;
    for (;;) {
      const d = input.charCodeAt(k);
      if (isSpace(d) || isUnicodeSpace(d)) {
        k++;
        continue;
      }
      if (d === 47 && input.charCodeAt(k + 1) === 47) {
        if (k < lineFrom || k >= lineEnd) {
          lineFrom = k;
          lineEnd = k + 2;
          while (lineEnd < len && !isLineTerminator(input.charCodeAt(lineEnd))) lineEnd++;
        }
        k = lineEnd;
      } else if (d === 47 && input.charCodeAt(k + 1) === 42) {
        k = blockEnd(k + 2);
      } else break;
      // While indexing JSX tags, many probes can reach the same comment
      // end. Reuse the entire suffix of trivia, including further lines.
      if (cache) {
        if (cache.has(k)) {
          k = cache.get(k);
          break;
        }
        if (!ends) ends = [];
        ends.push(k);
      }
    }
    if (ends) for (const end of ends) cache.set(end, k);
    return k;
  };
  // Skips the string, template or regex literal at `k` (a quote or `/`) and
  // returns the index after it, or -1. Strings and regexes end at a line
  // break; a template may span lines but not more than LOOKAHEAD * 8
  // characters (CR not counted, so LF and CRLF agree).
  const skipLiteral = (k, through = k) => {
    const q = input.charCodeAt(k);
    let budget = LOOKAHEAD * 8;
    let inClass = false;
    // A backtick in an interpolation starts a nested template. Keep its
    // brace depth separately so it cannot end the enclosing literal.
    let templates;
    let braces = 0;
    for (let e = k + 1; e < len; e++) {
      const d = input.charCodeAt(e);
      if (e > through && d !== 13 && --budget < 0) return -1;
      if (braces) {
        if (d === 96) {
          if (!templates) templates = [];
          templates.push(braces);
          braces = 0;
        } else if (d === 123) braces++;
        else if (d === 125) braces--;
        else if (d === 34 || d === 39) {
          const after = skipLiteral(e, through);
          if (after < 0) return -1;
          e = after - 1;
        } else if (d === 47 && (input[e + 1] === '/' || input[e + 1] === '*')) {
          e = skipTrivia(e) - 1;
        }
        continue;
      }
      if (d === 92) e += input.charCodeAt(e + 1) === 13 && input.charCodeAt(e + 2) === 10 ? 2 : 1;
      // U+2028 and U+2029 are legal in strings, but not regex literals.
      else if (q !== 96 && (d === 10 || d === 13 || (q === 47 && isLineTerminator(d)))) return -1;
      else if (q === 47 && d === 91) inClass = true;
      else if (q === 47 && d === 93) inClass = false;
      else if (q === 96 && d === 36 && input[e + 1] === '{') {
        braces = 1;
        e++;
      } else if (d === q && !inClass) {
        if (!templates || !templates.length) return e + 1;
        braces = templates.pop();
      }
    }
    return -1;
  };

  // From an opening `(`, `[`, `<` or `{` at `k`, returns the index after its
  // match, or -1. The `>` of `=>` does not close a `<`.
  // For tracked type arguments, Infinity means the budget ran out.
  // typeEnd resumes at frame.resume.k once the main scan reaches it.
  const skipGroup = (k, frame, committed = false) => {
    let steps = 0;
    let prev = 40; // the last significant character, to tell a regex from a division
    let closers = [];
    let braces = 0;
    if (frame && frame.resume) ({ k, prev, closers, braces } = frame.resume);
    while (k < len && (committed || (frame && k <= i) || steps++ < LOOKAHEAD)) {
      k = skipTrivia(k);
      const d = input.charCodeAt(k);
      if (d === 34 || d === 39 || d === 96) {
        k = skipLiteral(k, frame ? i : k);
        if (k < 0) return -1;
        prev = 34;
        continue;
      }
      if (d === 47 && REGEX_AFTER.indexOf(String.fromCharCode(prev)) >= 0) {
        // a regex literal in an argument: `extends f(/\)/)`
        k = skipLiteral(k);
        if (k < 0) return -1;
        prev = 34;
        continue;
      }
      if (isIdStart(d)) {
        // a word: after `typeof`, `return` and the like, a `/` starts a regex
        const w = k;
        while (k < len && isIdPart(input.charCodeAt(k))) k++;
        prev = KEYWORDS_BEFORE_EXPRESSION.has(input.slice(w, k)) ? 40 : 97;
        continue;
      }
      // The arrow starts an expression even though a standalone '>' can
      // close a type argument list.
      prev = d === 62 && input[k - 1] === '=' ? 40 : d;
      if (d === 123) braces++;
      if (d === 125) braces--;
      // a `<` still open at a closing bracket was a comparison: `f(a < b)`
      if ((d === 41 || d === 93 || d === 125) && closers[closers.length - 1] === 62) {
        while (closers[closers.length - 1] === 62) closers.pop();
      }
      if (CLOSE[d] !== undefined) closers.push(CLOSE[d]);
      else if (d === closers[closers.length - 1] && !(d === 62 && input.charCodeAt(k - 1) === 61)) {
        closers.pop();
        if (closers.length === 0) return k + 1;
      } else if ((d === 59 && !braces) || ((d === 41 || d === 93 || d === 125) && d !== closers[closers.length - 1])) {
        return -1; // a statement end (outside `{ a: 1; b: 2 }`) or an unmatched bracket: not a type
      }
      k++;
    }
    // A tracked type may outlive the lookahead budget. Resume from here
    // when the scanner catches up instead of rescanning the same prefix.
    if (frame && k < len) {
      frame.resume = { k, prev, closers, braces };
      return Infinity;
    }
    return -1;
  };

  // Follow a type up to the first expression token. Groups
  // contain their own separators. At the outer level only an extends
  // clause admits a conditional, and only a parameter list admits =>.
  const endOfType = (k, annotation = false) => {
    completeType = false;
    let angleGoal = EXPR;
    let bindingName = false, qualified = false;
    let operand = true, parameters = false, constraints = 0, branches = 0;
    const finish = at => {
      completeType = !operand && !constraints && !branches;
      return at;
    };
    for (let steps = 0; steps < LOOKAHEAD; steps++) {
      const prev = k;
      k = skipTrivia(k);
      if (k >= len) return len;
      const c = input[k];
      if (c === '[' || c === '<' || (operand && (c === '(' || c === '{'))) {
        // Type arguments and indexed access cannot cross a line break.
        if (!operand && /[\n\r\u2028\u2029]/.test(input.slice(prev, k))) return finish(k);
        // A required group is scanned just once: typeSpanEnd prevents
        // nested probes, and a failed match stops the scan. Keep the
        // normal budget for '<' that might instead be a comparison.
        const speculative = c === '<' && !operand;
        // A balanced comparison can contain executable code. Do not extend
        // the type span into it or suppress runtime keywords in callbacks.
        if (speculative && (angleGoal === EXPR || input[k + 1] === '=')) return finish(k);
        const end = speculative ? skipGroup(k, {}) : skipGroup(k, undefined, true);
        if (end === Infinity || end < 0) return -1;
        if (speculative) {
          const kind = verdict({ at: k, end, certain: annotation || angleGoal === TYPE, as: true });
          if (kind === UNKNOWN) return -1;
          if (kind === EXPR) return finish(k);
        }
        angleGoal = EXPR;
        bindingName = false;
        parameters = c === '(';
        operand = operand && c === '<';
        k = end;
        continue;
      }
      if (parameters && input.startsWith('=>', k)) {
        k += 2;
      } else if (c === '?' && constraints) {
        constraints--;
        branches++;
        k++;
      } else if (c === ':' && branches) {
        branches--;
        k++;
      } else if (((c === '|' || c === '&') && input[k + 1] !== c) || c === '.') {
        k++;
      } else if (isIdPart(input.charCodeAt(k)) || c === '\\') {
        const end = identifierEnd(k);
        if (end <= k) return finish(k);
        const name = input.slice(k, end);
        if (!operand && name !== 'extends' && name !== 'is') return finish(k);
        if (!qualified && !operand && name === 'extends') constraints++;
        // A name bound by infer or referenced by asserts is complete,
        // as are primitive and literal types. Only a type reference can
        // take arguments. Leave separated or escaped names uncertain.
        if (bindingName || (!qualified && CLOSED_TYPES.has(name)) || ID_CODES[input.charCodeAt(k)] === 2) angleGoal = EXPR;
        else angleGoal = input[end] === '<' && !name.includes('\\') ? TYPE : UNKNOWN;
        bindingName = !qualified && (name === 'infer' || name === 'asserts');
        // "asserts" can be a standalone type name across ASI.
        operand = !qualified && ((TYPE_CONTINUATION.has(name) && name !== 'as' && !(operand && name === 'is')) ||
          name === 'abstract' || name === 'import');
        qualified = false;
        if (name === 'asserts' || name === 'abstract') {
          const next = skipTrivia(end);
          if (/[\n\r\u2028\u2029]/.test(input.slice(end, next))) return next;
        }
        parameters = false;
        k = end;
        continue;
      } else if (operand && (c === '"' || c === "'" || c === '`')) {
        k = skipLiteral(k);
        if (k < 0) return -1;
        angleGoal = EXPR;
        parameters = operand = false;
        continue;
      } else if ((operand && c === '-') || ((c === '+' || c === '-') && exponentSign(k))) {
        k++;
      } else {
        return finish(k);
      }
      bindingName = false;
      qualified = c === '.';
      parameters = false;
      operand = true;
    }
    return -1;
  };

  // Only a complete declaration followed by a line break proves a new
  // statement. Across ASI an assertion can still be part of an expression.
  // Preserve the legacy goal for insensitive tokens. At a sensitive one,
  // stop on uncertainty unless a test explicitly requests either reading.
  const typeBoundary = at => {
    if (!completeType) return UNKNOWN;
    prevToken(at);
    if (at !== assertionEnd) return prevNewline ? TYPE : UNKNOWN;
    if (prevNewline) {
      if (input[at] !== '<') return UNKNOWN;
      // A completed value followed by '<' continues the comparison
      // unless a JSX element could also start here.
      if (jsx) {
        const name = jsxTagNameEnd();
        if (name < 0) return input[skipTrivia(at + 1)] === '>' ? UNKNOWN : EXPR;
        const next = skipTrivia(name);
        if (input[next] !== '?' && (input[next] !== '/' || input[skipTrivia(next + 1)] === '>')) return UNKNOWN;
      }
    }
    return EXPR;
  };

  const typeEnd = opener => {
    if (opener.end === undefined || (opener.end === Infinity && i >= opener.resume.k)) {
      opener.end = skipGroup(opener.at, opener);
    }
    return opener.end;
  };

  // Returns the index of the `{` that opens a function or class body, scanning
  // from `k` past a TypeScript return type (`: { a: 1 }`, `: Promise<{}>`) or
  // a class heritage clause (`extends B<{ a: 1 }>`), or -1.
  const findBody = (k, arrow = false) => {
    let steps = 0;
    let nestedBodies = 0;
    let typeNext = false; // the next `{` would be a type, not the body
    while (k < len && steps++ < LOOKAHEAD) {
      k = skipTrivia(k);
      const d = input.charCodeAt(k);
      if (d === 123 && !typeNext) {
        if (!nestedBodies) return k;
        nestedBodies--;
      }
      if (d === 123 || d === 40 || d === 91 || d === 60) {
        const start = k;
        k = skipGroup(k);
        if (k < 0) return -1;
        // In ': (x: T) => U => ...' the first arrow belongs to the
        // return type. A parenthesized type such as ': (T | U)' ends here.
        if (arrow && d === 40 && input.startsWith('=>', skipTrivia(k))) {
          const first = skipTrivia(start + 1);
          const end = input[first] === '{' || input[first] === '[' ? skipGroup(first) : identifierEnd(first);
          if (first === k - 1 || input.startsWith('...', first) ||
              (end > first && ':?,)'.includes(input[skipTrivia(end)]))) {
            k = skipTrivia(k) + 2;
            typeNext = true;
            continue;
          }
        }
        typeNext = false;
      } else if (d === 61 && input.charCodeAt(k + 1) === 62) { // =>
        if (arrow) return k;
        k += 2;
        typeNext = true;
      } else if (d === 58 || d === 124 || d === 38 || d === 44 || d === 63) { // : | & , ?
        k++;
        typeNext = true;
      } else if (d === 59 || d === 41 || d === 93 || d === 125) {
        return -1;
      } else if (d === 34 || d === 39 || d === 96) { // a string literal type
        k = skipLiteral(k);
        if (k < 0) return -1;
        typeNext = false;
      } else {
        // a word such as a type name, `extends`, `implements`, `keyof`
        const s0 = k;
        while (k < len && isIdPart(input.charCodeAt(k))) k++;
        if (k === s0) k++;
        const w = input.slice(s0, k);
        if (typeNext && (w === 'class' || w === 'function')) nestedBodies++;
        typeNext = w === 'keyof' || w === 'typeof' || w === 'extends' || (!typeNext && (w === 'implements' || w === 'is'));
      }
    }
    return -1;
  };

  // Whether the `type` word at `start` begins a TypeScript type alias:
  // `type Name<T> = ...` in statement position.
  const isTypeAlias = start => {
    if (!isBlockBrace(start)) return false;
    let k = skipTrivia(start + 4);
    if (!isIdStart(input.charCodeAt(k))) return false;
    while (k < len && isIdPart(input.charCodeAt(k))) k++;
    k = skipTrivia(k);
    if (input.charCodeAt(k) === 60) {
      k = skipGroup(k);
      if (k < 0) return false;
      k = skipTrivia(k);
    }
    const n = input.charCodeAt(k + 1);
    return input.charCodeAt(k) === 61 && n !== 61 && n !== 62;
  };

  // A `function` or `class` in expression position (`x = function () {}`):
  // its body `{` is pushed as EXPRESSION_BODY, so a `/` after the `}` is
  // division. `bodyAt` is the index of that `{`, found once the parameter list
  // of a function has closed (`depth` is the stack depth of the keyword).
  const pendingBodies = []; // nested: `function (a = function () {}) {}`
  let asyncInExpression = false;

  // Match function headers to bodies by parameter depth. A plain nested
  // function resets both keywords, even inside an async generator.
  let scope = null;
  const classDepths = [];
  // Bracket depth for object and class heads, or -1 for a known type body.
  const memberBrackets = [];
  let memberAt = -1; // next token at a member boundary, including after a name
  let interfaceAt = -1;
  const inMemberList = () => top() === OBJECT_BRACE || classDepths[classDepths.length - 1] === stack.length;
  const headers = [];
  let catchAt = -1;
  let params = null;
  let body = null;
  let asyncArrow = -1;
  const header = (k, async, functionKeyword) => {
    k = skipTrivia(k);
    const generator = input.charCodeAt(k) === 42;
    if (generator) k = skipTrivia(k + 1);
    const name = k;
    if (input[k] === '#') k++;
    if (isIdStart(input.charCodeAt(k)) || input[k] === '\\') k = skipTrivia(identifierEnd(k));
    else if (ID_CODES[input.charCodeAt(k)] === 2 || input[k] === '.') {
      // Numeric property names include radix prefixes, exponents and BigInt.
      while (isIdPart(input.charCodeAt(k)) || input[k] === '.' ||
             ((input[k] === '+' || input[k] === '-') && /[eE]/.test(input[k - 1]))) k++;
      k = skipTrivia(k);
    }
    else if (input.charCodeAt(k) === 91 || input.charCodeAt(k) === 34 || input.charCodeAt(k) === 39) {
      k = input.charCodeAt(k) === 91 ? skipGroup(k) : skipLiteral(k);
      if (k < 0) return;
      k = skipTrivia(k);
    }
    // Type parameters belong to both named methods and anonymous arrows.
    const arrowOnly = async && !functionKeyword && k === name;
    if (typescript && input.charCodeAt(k) === 60) {
      k = skipGroup(k);
      if (k < 0) return;
      k = skipTrivia(k);
    }
    if (input.charCodeAt(k) === 40) {
      params = { at: k, depth: stack.length, async, generator, arrowOnly, functionKeyword,
        declared: functionKeyword && lastWord === 'declare' };
    } else if (async && input.startsWith('=>', k)) {
      asyncArrow = k + 1;
    }
  };

  // Only a decimal significand can take a signed exponent. In particular,
  // value1e+5 and 0x1E+5 are additions, even between comparison operators.
  const exponentSign = k => {
    if (input[k - 1] !== 'e' && input[k - 1] !== 'E') return false;
    let p = k - 2;
    while (p >= 0 && (ID_CODES[input.charCodeAt(p)] === 2 || input[p] === '_' || input[p] === '.')) p--;
    return !isIdPart(input.charCodeAt(p)) && /[0-9]/.test(input[p + 1] === '.' ? input[p + 2] : input[p + 1]);
  };

  // Whether the text from `k` to `end` can be type arguments: no operators
  // such as `&&`, `+` or `=` that only expressions have (`a < b && c > d`).
  const looksLikeTypeArguments = (k, end) => {
    let angles = 0;
    let previous = k - 1;
    const unnamed = [];
    const functionParams = [];
    let conditional = false;
    let groups = 0;
    while (k < end) {
      const d = input.charCodeAt(k);
      const n = input.charCodeAt(k + 1);
      if (d === 34 || d === 39 || d === 96) {
        k = skipLiteral(k, end);
        if (k < 0) return false;
        continue;
      }
      if (d === 47 && (n === 47 || n === 42)) {
        k = skipTrivia(k);
        continue;
      }
      if (isSpace(d) || isUnicodeSpace(d)) {
        k++;
        continue;
      }
      const prev = input[previous];
      if (d === 40 || d === 91 || d === 123) {
        // Calls are expressions. Constructor types and import types can
        // have a word before '(' even at the top of an argument list.
        if (d === 40 && !groups && !angles && isIdPart(input.charCodeAt(previous)) &&
            !/\b(?:new|import|keyof|extends|readonly|typeof)$/.test(input.slice(Math.max(0, previous - 8), previous + 1))) return false;
        groups++;
      } else if (d === 41 || d === 93 || d === 125) {
        groups--;
        if (functionParams[functionParams.length - 1] === groups) {
          functionParams.pop();
          if (!input.startsWith('=>', skipTrivia(k + 1))) return false;
        }
      }
      if (d === 101 && input.startsWith('extends', k) && !isIdPart(input.charCodeAt(k - 1))) conditional = true;
      if (d === 63 && (n === 63 || (!groups && !angles && !conditional))) return false;
      if (d === 60) {
        // Size<<T>() => T> starts with two angles, but a << b >> is a shift.
        if (prev === '<') unnamed.push(angles);
        angles++;
      } else if (d === 62 && input[k - 1] !== '=') {
        angles--;
        if (unnamed[unnamed.length - 1] === angles) {
          unnamed.pop();
          if (input[skipTrivia(k + 1)] !== '(') return false;
          functionParams.push(groups);
        }
      }
      if (d === 43 || d === 45) {
        const exponent = n >= 48 && n <= 57 && exponentSign(k);
        const mapped = (prev === ']' && input[skipTrivia(k + 1)] === '?') ||
          (prev === '{' && input.startsWith('readonly', skipTrivia(k + 1)));
        const negative = d === 45 && /[.0-9]/.test(input[skipTrivia(k + 1)]) &&
          ('<,:[(=?|&>'.includes(prev) || /\b(?:extends|keyof)$/.test(input.slice(Math.max(0, previous - 7), previous + 1)));
        if (!exponent && !mapped && !negative) return false;
      }
      if ((d === 38 && n === 38) || (d === 124 && n === 124) || d === 42 || d === 47 || d === 37 ||
          d === 33 || (d === 61 && n !== 62 && !angles)) return false;
      if (d === 61 && n === 62 && prev !== ')') return false;
      previous = k++;
    }
    return true;
  };

  // Preserve the legacy decision unless the two lexical goals could
  // expose different comments. Cache one verdict per tracked opener.
  const TYPE = 1, EXPR = 2, UNKNOWN = 3;
  const classifyTypeArgs = (opener, end) => {
    const legacy = looksLikeTypeArguments(opener.at + 1, end);
    opener.legacy = legacy;
    if (opener.certain) return TYPE;
    // Plain-looking members and brackets can also be operands between
    // comparisons. Require a known body or an explicit type assertion
    // with a single primitive type before trusting a speculative list.
    const next = skipTrivia(end + 1);
    if (input[next] === '{' && (next === interfaceAt || (body && next === body.at) ||
        pendingBodies.some(b => b.isClass && b.bodyAt === next))) return TYPE;
    if (jsx && input[next] === '<') return UNKNOWN;
    if (legacy && opener.as && /^(?:number|string|boolean|bigint|symbol)$/.test(input.slice(opener.at + 1, end))) return TYPE;
    if (legacy || opener.as) return UNKNOWN;
    for (let k = opener.at + 1; k < end;) {
      const c = input[k];
      if (c === '"' || c === "'" || c === '`') {
        k = skipLiteral(k, end);
        if (k < 0) return UNKNOWN;
      } else if (c === '/' && (input[k + 1] === '/' || input[k + 1] === '*')) {
        k = skipTrivia(k);
      } else if (isIdStart(input.charCodeAt(k))) {
        k = identifierEnd(k);
      } else {
        if ('*%!^'.includes(c) || ('&|='.includes(c) && input[k + 1] === c)) return EXPR;
        if (c === '+' && !exponentSign(k)) {
          const next = skipTrivia(k + 1);
          if (input[next] !== '?' && !input.startsWith('readonly', next)) return EXPR;
        }
        k++;
      }
    }
    return UNKNOWN;
  };

  const verdict = opener => {
    if (opener.end === Infinity) return UNKNOWN;
    if (!opener.verdict) opener.verdict = classifyTypeArgs(opener, opener.end - 1);
    // Tests can force a lexical goal without replaying in production.
    if (opener.verdict === UNKNOWN && metadata && metadata.forceTypeArgs) {
      const forced = metadata.forceTypeArgs(opener.at, i === opener.end - 1);
      if (forced !== undefined) return forced ? TYPE : EXPR;
    }
    return opener.verdict;
  };
  const keepTail = opener => {
    if (metadata && metadata.onKeep) metadata.onKeep(opener.at);
    while (ranges.length && ranges[ranges.length - 2] >= opener.at) ranges.length -= 2;
  };

  // Whether the `<` at `i` starts the type parameters of an arrow function:
  // `<T extends X>(params): Type =>`.
  const isGenericArrow = () => {
    let k = skipGroup(i);
    if (k < 0) return false;
    k = skipTrivia(k);
    if (input.charCodeAt(k) !== 40) return false;
    k = skipGroup(k);
    if (k < 0) return false;
    let steps = 0;
    k = skipTrivia(k);
    if (input.charCodeAt(k) === 58) { // a return type
      k++;
      while (k < len && steps++ < LOOKAHEAD) {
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
    j = skipTrivia(j); // `< p>`, `< /* c */ p>`
    const nameStart = j;
    if (!isIdStart(input.charCodeAt(j))) return -1;
    while (j < len) {
      const d = input.charCodeAt(j);
      if (isIdPart(d) || d === 46 || d === 45 || d === 58) j++;
      else break;
    }
    const name = input.slice(nameStart, j);
    const k = skipTrivia(j); // `<T /* c */,>`: comments count as space
    const spaced = k > j;
    const next = input.charCodeAt(k);

    // A tag name is followed by a space, `>`, `/`, `<` (type arguments) or `{` (spread).
    if (!spaced && next !== 62 && next !== 47 && next !== 60 && next !== 123) return -1;
    // `<const T,>` and `<const T extends X>(x) =>` are const type parameters,
    // while `<const a>...</const>` is an element.
    if (name === 'const' && spaced && isIdStart(next)) {
      const afterName = skipTrivia(identifierEnd(k));
      if (input.charCodeAt(afterName) === 44 || isGenericArrow()) return -1;
    }
    // `<T,>`: a type parameter list.
    if (next === 44) return -1;
    // `<T = X>`: a type parameter default.
    if (next === 61 && spaced) return input.charCodeAt(k + 1) === 62 ? j : -1;
    // `<T extends X>` is a type parameter, while `<Foo extends="x">` and
    // `<Foo extends disabled>...</Foo>` are elements with an `extends` attribute.
    if (spaced && input.startsWith('extends', k) && !isIdPart(input.charCodeAt(k + 7))) {
      const m = skipTrivia(k + 7);
      const after = input.charCodeAt(m);
      if (after === 61 || after === 47 || after === 62) return j; // extends=, extends />, extends>
      // `<T extends X>(x: T) => x` is a generic arrow; anything else is an
      // element, as Babel tries JSX first (`<Foo extends bar>(hi)</Foo>`)
      return isGenericArrow() ? -1 : j;
    }
    // `<T>(x: T) => x`
    if (next === 62 && isGenericArrow()) return -1;
    return j;
  };

  scan: while (i < len) {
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
        const slash = skipTrivia(i + 1);
        if (input.charCodeAt(slash) === 47 && input.charCodeAt(slash + 1) !== 47 && input.charCodeAt(slash + 1) !== 42) {
          // closing tag, which may hold spaces and comments: `< /p /* > */>`
          i++;
          while (i < len && input.charCodeAt(i) !== 62) {
            const d = input.charCodeAt(i);
            if (d === 47 && input.charCodeAt(i + 1) === 47) lineComment();
            else if (d === 47 && input.charCodeAt(i + 1) === 42) blockComment();
            else i++;
          }
          i++;
          if (top() === JSX_ELEMENT) stack.pop();
          afterElement();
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
      if (c === 96 && tagAngles > 0) {
        // a template literal type: `<Box<\`x${/* c */ T}\`>`, read by the JS mode
        push(JSX_TAG_TEMPLATE);
        mode = MODE_JS;
        i++;
        templateBody();
      } else if ((c === 34 || c === 39) && tagAngles > 0) {
        // a string or template type in type arguments, with escapes: `<Box<"a\"">`
        i++;
        while (i < len && input.charCodeAt(i) !== c) i += input.charCodeAt(i) === 92 ? 2 : 1;
        i++;
      } else if (c === 34 || c === 39) {
        // a JSX attribute string has no escapes
        const end = input.indexOf(c === 34 ? '"' : "'", i + 1);
        i = end < 0 ? len : end + 1;
      } else if (c === 123) {
        push(JSX_ATTR_EXPR);
        // Braces in a tag's type arguments enclose type members, not props.
        if (typescript && tagAngles) memberBrackets[stack.length] = -1;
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
        } else if (tagAngles === 0 && input.charCodeAt(skipTrivia(i + 1)) === 62) {
          // self-closing tag, also `<A / >` and `<A / /* c */ >`
          i++;
          while (input.charCodeAt(i) !== 62) {
            if (input.charCodeAt(i) === 47 && input.charCodeAt(i + 1) === 47) lineComment();
            else if (input.charCodeAt(i) === 47) blockComment();
            else i++;
          }
          i++;
          afterElement();
        } else {
          i++;
        }
      } else if (c === 60 && tagAngles === 0 && input.charCodeAt(prevToken(i)) === 61) {
        // an element as an attribute value: `<X a=<Y>...</Y> />`
        push(JSX_ATTR_ELEMENT);
        mode = MODE_JS;
        regexAllowed = true;
        lastWord = '';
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

    // Annex B line comments are kept verbatim, including any apparent
    // comment markers in their text. '-->' requires a line boundary.
    if ((c === 60 && input.startsWith('<!--', i)) ||
        (c === 45 && input.startsWith('-->', i) && (prevToken(i) < codeStart || prevNewline))) {
      const start = i;
      while (i < len && !isLineTerminator(input.charCodeAt(i))) i++;
      // After a value, modules can read '<!--' as '< ! --'. If the line
      // could open a multiline literal, JSX element or block comment, the
      // two readings may never synchronize again. Keep the remaining text.
      if (c === 60 && !regexAllowed && i < len) {
        const tail = input.slice(start + 4, i);
        const block = tail.lastIndexOf('/*');
        if (tail.includes('`') || tail.endsWith('\\') || (jsx && tail.includes('<')) ||
            (block >= 0 && tail.indexOf('*/', block + 2) < 0)) break;
      }
      continue;
    }

    // A concise arrow body ends at a separator in the enclosing expression
    // or an ASI boundary before another statement.
    const asi = scope && scope.concise && !regexAllowed &&
      (c === 123 || (c === 33 && input[i + 1] !== '=')) && (prevToken(i), prevNewline);
    while (scope && scope.concise && scope.depth === stack.length && scope.brackets === brackets &&
           (asi || c === 44 || c === 59 || c === 41 || c === 93 || c === 125 ||
            (c === 58 && scope.ternary === ternaries[stack.length]))) {
      scope = scope.parent;
    }

    if (isIdStart(c) || (c === 92 && input.charCodeAt(i + 1) === 117)) {
      const start = i;
      if (c === 92) i = identifierEnd(i);
      else i++;
      for (; i < len;) {
        const d = input.charCodeAt(i);
        if (d < 128 && ID_CODES[d] !== 0) i++;
        else if (d === 92 || d >= 128) {
          i = identifierEnd(i); // non-ASCII, and `\u0061` and `\u{61}` escapes
          break;
        } else break;
      }
      const word = input.slice(start, i);
      // An identifier cannot continue a complete expression across ASI,
      // except for binary operators and TypeScript assertions.
      if (scope && scope.concise && !regexAllowed && !afterDot &&
          word !== 'in' && word !== 'instanceof' && word !== 'as' && word !== 'satisfies' &&
          (prevToken(start), prevNewline)) {
        while (scope && scope.concise && scope.depth === stack.length && scope.brackets === brackets) scope = scope.parent;
      }
      if ((typeAlias === stack.length || typeAnnotation === stack.length || declarations[stack.length] !== undefined) &&
          !afterDot && !TYPE_CONTINUATION.has(word)) endTypeAtLineBreak(start);
      if (afterDot) {
        // `a.return / 2`: a property name, not a keyword
        regexAllowed = false;
        lastWord = '';
        declaring = false;
        importing = false;
        binding = false;
      } else {
        if (memberBrackets[stack.length] === brackets) {
          // A method body or an implicit semicolon can also start a new
          // member. An initializer after '=' still admits JSX on a new line.
          const prev = prevToken(start);
          if (start === memberAt || input.charCodeAt(prev) === 125 || (prevNewline && !regexAllowed)) {
            memberAt = skipTrivia(i); // new <T>, abstract new<T>, m?<T>
          }
        }
        if (typescript && word === 'declare' && !stack.length) {
          let at = skipTrivia(i);
          if (input.startsWith('abstract', at) && !isIdPart(input.charCodeAt(at + 8))) at = skipTrivia(at + 8);
          ambientNameAt = skipTrivia(identifierEnd(at));
        }
        if (word === 'function' || word === 'class') {
          if (word === 'function') header(i, lastWord === 'async', true);
          // `export default function () {}` is a declaration
          const inExpression = lastWord === 'async' ? asyncInExpression
            : lastWord !== 'default' && regexAllowed && !isBlockBrace(start);
          // `{ function: 0 }` and `{ class: 1 }` are property names
          const next = input.charCodeAt(skipTrivia(i));
          // Class declarations inside a function can contain ordinary methods too.
          const isClass = word === 'class' && next !== 40;
          if ((isClass || (word === 'function' && inExpression)) &&
              next !== 58 && next !== 44 && next !== 125 && next !== 61 && next !== 59 && next !== 41) {
            if (pendingBodies.length >= 32) pendingBodies.shift(); // keep the list short
            pendingBodies.push(isClass
              ? { isClass, inExpression, depth: stack.length, bodyAt: findBody(i) }
              : { isClass, inExpression, depth: stack.length, bodyAt: -2 });
          }
        } else if (word === 'async') {
          if (!params || i > params.at) header(i, true, false);
          asyncInExpression = regexAllowed && lastWord !== 'default' && !isBlockBrace(start);
        } else if (word === 'interface' && typescript && isIdStart(input.charCodeAt(skipTrivia(i)))) {
          interfaceAt = findBody(i);
        } else if (word === 'type' && isTypeAlias(start)) {
          typeAlias = stack.length;
        }
        // `of` is a keyword only in `for (... of ...)`; elsewhere `of / 2` is division
        const label = lastWord === 'break' || lastWord === 'continue';
        afterAs = assertion && !!lastWord;
        assertion = typescript && start >= typeSpanEnd && (word === 'as' || word === 'satisfies') && !regexAllowed && !declaring &&
          lastWord !== 'class' && lastWord !== 'interface' && lastWord !== 'enum' && lastWord !== 'namespace' &&
          (prevToken(start), !prevNewline);
        if (assertion) {
          typeSpanEnd = endOfType(i);
          assertionEnd = typeSpanEnd;
          if (typeSpanEnd < 0) {
            keepTail({ at: start });
            break scan;
          }
        }
        afterClass = lastWord === 'class' || lastWord === 'interface' || lastWord === 'extends' || lastWord === 'implements';
        const prevBinding = binding;
        // `let a, b`: a name after a comma of the declaration itself, not one
        // inside `[a, b]`, `Map<K, V>` or a class expression's implements list.
        binding = declaring || (afterComma && brackets === declarations[stack.length] && typeArgStarts.length === 0 &&
          !(typescript && pendingBodies.some(b => b.isClass && b.depth === stack.length && b.bodyAt > start)));
        afterComma = false;
        let keyword = KEYWORDS_BEFORE_EXPRESSION.has(word);
        if (start < typeSpanEnd) keyword = false;
        else if (word === 'await' || word === 'yield') {
          const pending = typeArgStarts.find(o => o.arrow && typeEnd(o) > i);
          if (pending && verdict(pending) === UNKNOWN) {
            keepTail(pending);
            break scan;
          }
          const next = skipTrivia(i);
          const d = input.charCodeAt(next);
          // Only a declaration or assignment proves the script reading.
          // Commas and closing delimiters can also follow type names,
          // enum members or aliases. Leave those to the dual scan.
          // TS parameters can belong to body-less signatures, and nested
          // declarations to ambient namespaces. Trust only file-level
          // runtime declarations in TS. Function bodies have their own
          // scope and uncertain top-level uses can still replay.
          if (word === 'await' && !moduleSyntax && !scope && !afterAs && typeAlias < 0 && typeAnnotation < 0 &&
              (!typescript || (!stack.length && !brackets && !typeArgStarts.length && start !== ambientNameAt))) {
            const prev = prevToken(start);
            const h = headers[headers.length - 1];
            const parameter = h && h.functionKeyword && h.depth + 1 === stack.length &&
              (prev === h.at || input[prev] === ',') && (d === 41 || d === 44 || d === 58 || d === 61);
            const assignment = (d === 61 && input[next + 1] !== '=' && input[next + 1] !== '>') ||
              ASSIGNMENT_AFTER_NAME.test(input.slice(next, next + 4));
            if (declaring || lastWord === 'function' || lastWord === 'class' || parameter ||
                (prev >= 0 && prev === catchAt) ||
                (assignment && !inMemberList() && (!typescript || prev < 0 || input[prev] === ';'))) scriptAwait = true;
          }
          keyword = word === 'yield' ? !!scope && scope.generator : scope ? scope.async : moduleSyntax || !scriptAwait;
          if (afterClass || lastWord === 'enum' || lastWord === 'namespace' ||
              (top() === FOR_PAREN && input.startsWith('of', next) && !isIdPart(input.charCodeAt(next + 2)))) keyword = false;
          if (keyword && !scope && !moduleSyntax && jsx && d === 60) {
            // A later unrelated JSX element cannot close the apparent
            // tag in `await < x > y`. Index closing names once per input.
            const name = skipTrivia(next + 1);
            const end = identifierEnd(name);
            if (end > name && input[skipTrivia(end)] === '>') {
              if (!closingTags) {
                closingTags = new Map();
                const trivia = new Map();
                const indexed = new Set();
                for (let k = input.indexOf('<', next + 1); k >= 0; k = input.indexOf('<', k + 1)) {
                  const slash = skipTrivia(k + 1, trivia);
                  if (input[slash] !== '/' || indexed.has(slash)) continue;
                  indexed.add(slash);
                  const start = skipTrivia(slash + 1, trivia);
                  closingTags.set(input.slice(start, identifierEnd(start)), k);
                }
              }
              if (!(closingTags.get(input.slice(name, end)) > next)) keyword = false;
            }
            if (next === scriptAt) {
              keyword = false;
              scriptAwait = true;
            } else if (keyword) compareScript(next);
          }
        }
        regexAllowed = (keyword && !afterAs &&
          // `of` is a keyword only after a binding in `for (const x of`, not in `for (of / 2;;)`
          // (and after a destructuring pattern: `for (const {x} of`)
          (word !== 'of' || (top() === FOR_PAREN && (!regexAllowed || prevBinding || input.charCodeAt(prevToken(start)) === 125))))
          // nothing can follow these but a new statement: `break\n/re/`, `break L\n/re/`, `let x\n/re/`
          || word === 'debugger' || word === 'break' || word === 'continue' || binding || label;
        declaring = word === 'let' || word === 'const' || word === 'var';
        if (declaring) {
          // A property key like { let: 0, x: 1 } must not turn x into a binding.
          const next = input.charCodeAt(skipTrivia(i));
          declaring = isIdStart(next) || next === 91 || next === 123 || next === 92;
        }
        if (declaring) declarations[stack.length] = brackets;
        if (!stack.length && (word === 'export' || (word === 'import' && input[skipTrivia(i)] !== '('))) {
          // Later evidence must be a token in both scans, never text in
          // a string or JSX exposed only by the other interpretation.
          if (replay) evidence.moduleAt = start;
          if (!alternative || evidence.moduleAt === start) moduleSyntax = true;
        }
        importing = word === 'import' || word === 'from';
        // `for await (` is a `for (`
        lastWord = word === 'await' && lastWord === 'for' ? 'for' : word;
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
      declaring = false;
      importing = false;
      binding = false;
      afterComma = false;
      continue;
    }

    // `type T = string\n(x) / 2`: the alias ended at the line break
    if ((typeAlias === stack.length || typeAnnotation === stack.length || (declarations[stack.length] !== undefined && c !== 60)) &&
        c !== 47 && !TYPE_CONTINUATION_CODES[c]) endTypeAtLineBreak(i);

    if (i === typeSpanEnd && (c === 47 || c === 60 || c === 96)) {
      let goal = typeBoundary(i);
      if (goal === UNKNOWN) {
        const ended = metadata && metadata.forceTypeEnd && metadata.forceTypeEnd(i);
        if (ended === undefined) {
          keepTail({ at: i });
          break scan;
        }
        goal = ended ? TYPE : EXPR;
      }
      typeAnnotation = -1;
      regexAllowed = goal === TYPE;
    }

    const wasDot = afterDot;
    afterDot = false;
    const wasDeclaring = declaring;
    const wasImporting = importing;
    const wasBinding = binding;
    const wasComma = afterComma;
    declaring = false;
    importing = false;
    binding = false;
    afterComma = false;

    switch (c) {
      case 47: { // /
        const n = input.charCodeAt(i + 1);
        if (n === 47 || n === 42) {
          if (n === 47) lineComment();
          else blockComment();
          // `a. /* c */ default`: a comment changes nothing
          afterDot = wasDot;
          declaring = wasDeclaring;
          importing = wasImporting;
          binding = wasBinding;
          afterComma = wasComma;
          continue;
        }
        // a type alias cannot continue with `/`: `type T = string\n/re/` is a new statement
        if (typeAlias === stack.length || typeAnnotation === stack.length) {
          typeAlias = -1;
          typeAnnotation = -1;
          regexAllowed = true;
        }
        if (regexAllowed) {
          // A regex literal must close on the same line. If it does not, treat
          // the `/` as division.
          // Positions (and class state) from which a scan already failed are
          // remembered, so repeated failures on one line stay linear.
          const uncertainAwait = lastWord === 'await' && !scope && !scriptAwait && !moduleSyntax;
          const scanRegex = mark => {
            let j = i + 1;
            let inClass = false;
            while (j < len) {
              const d = input.charCodeAt(j);
              if (d === 10 || d === 13) return -1;
              // An invalid flag rules out just the speculative await
              // reading. Keep its cached failures separate from real regexes.
              const bit = uncertainAwait ? (inClass ? 8 : 4) : (inClass ? 2 : 1);
              if (regexDead !== null && (regexDead[j] & bit)) return -1;
              if (mark) regexDead[j] |= bit;
              // Skip the escaped character, treating CRLF as one, as in strings.
              if (d === 92) j += input.charCodeAt(j + 1) === 13 && input.charCodeAt(j + 2) === 10 ? 2 : 1;
              else if (d === 91) inClass = true;
              else if (d === 93) inClass = false;
              else if (d === 47 && !inClass) return j;
              j++;
            }
            return -1;
          };
          let j = scanRegex(false);
          if (uncertainAwait && j >= 0 && /[^dgimsuvy]/.test(input.slice(j + 1, identifierEnd(j + 1)))) j = -1;
          if (j < 0) {
            // mark the failed path, so a later scan that joins it stops at once
            if (regexDead === null) regexDead = new Uint8Array(len);
            scanRegex(true);
          } else if (uncertainAwait && i === scriptAt) {
            scriptAwait = true;
            j = -1;
          } else if (uncertainAwait && !alternative && !replay &&
                     !(typescript && input.startsWith('[//', i + 1) && onLastLine(i + 4))) {
            // On the final line, [// cannot close a script array.
            compareScript(i);
          }
          if (j >= 0) {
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
        // `import "x"` and `from "x"` end a declaration: `import "x"\n/re/`
        regexAllowed = wasImporting;
        lastWord = '';
        continue;
      }

      case 96: // `
        i++;
        templateBody();
        continue;

      case 42: // generator method: *name()
        if ((!params || i > params.at) && (top() === BRACE || top() === OBJECT_BRACE || top() === EXPRESSION_BODY)) {
          header(i, false, false);
        }
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;

      case 123: { // {
        let typeBody = false;
        if (jsx && typescript) {
          const prev = prevToken(i);
          typeBody = i < assertionEnd || i === interfaceAt || typeAlias === stack.length || tagAngles > 0 ||
            (input.charCodeAt(prev) === 58 && prev !== ternaryColon &&
             (typeAnnotation === stack.length || top() === PAREN || memberBrackets[stack.length] === -1 ||
              classDepths[classDepths.length - 1] === stack.length));
        }
        // A matched header owns this brace even when a generic return
        // type leaves the previous token looking like a comparison.
        const functionBody = body && i === body.at;
        if (functionBody) {
          scope = { parent: scope, depth: stack.length, async: body.async, generator: body.generator };
          body = null;
        }
        for (let b = pendingBodies.length - 1; b >= 0; b--) {
          const at = pendingBodies[b].bodyAt;
          if (at === -1 || (at >= 0 && at < i)) pendingBodies.splice(b, 1);
        }
        const bodyIndex = pendingBodies.findIndex(b => b.bodyAt === i);
        if (bodyIndex >= 0) {
          const pending = pendingBodies[bodyIndex];
          pendingBodies.splice(bodyIndex, 1);
          if (pending.isClass) classDepths.push(stack.length + 1);
          if (typeAnnotation === stack.length) typeAnnotation = -1; // the return type ended
          push(pending.inExpression ? EXPRESSION_BODY : BRACE);
        } else {
          const block = functionBody || isBlockBrace();
          // A nested object in the annotation is not the function body.
          if (block && i >= typeSpanEnd && typeAnnotation === stack.length) typeAnnotation = -1;
          push(block ? BRACE : OBJECT_BRACE);
        }
        if (typeBody) {
          memberBrackets[stack.length] = -1;
        } else if (jsx && typescript && inMemberList()) {
          // Object literals and type literals share member syntax. Track
          // only the head, since a value after ':' or '=' can contain JSX.
          memberBrackets[stack.length] = brackets;
          memberAt = skipTrivia(i + 1);
        }
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;
      }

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
          memberBrackets[stack.length] = undefined;
          stack.pop();
          mode = MODE_JSX_TAG;
          continue;
        }
        // A signature's return annotation may end at the closing brace,
        // without a semicolon. Do not reuse it in a later sibling object.
        if (typeAnnotation === stack.length) typeAnnotation = -1;
        if (memberBrackets[stack.length] !== undefined) memberBrackets[stack.length] = undefined;
        if (classDepths[classDepths.length - 1] === stack.length) classDepths.pop();
        if (kind === BRACE || kind === OBJECT_BRACE || kind === EXPRESSION_BODY) stack.pop();
        if (scope && !scope.concise && scope.depth === stack.length) scope = scope.parent;
        // `{} / 2` and `function () {} / 2` are division, while
        // `if (a) {} /re/.test(s)` and `function f() {} /re/` are regexes
        regexAllowed = kind === BRACE;
        lastWord = '';
        continue;
      }

      case 40: // (
        if (params && i === params.at) {
          headers.push(params);
          params = null;
        }
        if (lastWord === 'catch') catchAt = i;
        if (CONTROL_KEYWORDS.has(lastWord) && !inMemberList()) push(lastWord === 'for' ? FOR_PAREN : CONTROL_PAREN);
        else push(PAREN);
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;

      case 41: { // )
        i++;
        const kind = top();
        if (kind === PAREN || kind === CONTROL_PAREN || kind === FOR_PAREN) {
          stack.pop();
          regexAllowed = kind !== PAREN;
          const h = headers[headers.length - 1];
          if (h && h.depth === stack.length) {
            headers.pop();
            let k = skipTrivia(i);
            if (typescript && h.declared) signatureColon = k;
            if (typescript && input.charCodeAt(k) === 58) k = findBody(k, h.arrowOnly);
            if (input.startsWith('=>', k)) asyncArrow = k + 1;
            else if (input.charCodeAt(k) === 123 && (!h.arrowOnly || inMemberList())) {
              body = { at: k, async: h.async && !h.arrowOnly, generator: h.generator };
            }
          } else if (kind === PAREN && inMemberList()) {
            // Only a member list can contain a method. A call followed by
            // a standalone block across a line break keeps the outer scope.
            let at = skipTrivia(i);
            if (typescript && input[at] === ':') at = findBody(at);
            // A parenthesized return type may end immediately before the
            // body already matched by an async or generator header.
            if (input.charCodeAt(at) === 123 && (!body || body.at !== at)) {
              body = { at, async: false, generator: false };
            }
          }
          // the parameter list of a function expression has closed
          for (const b of pendingBodies) {
            if (b.bodyAt === -2 && b.depth === stack.length) b.bodyAt = findBody(i);
          }
          // drop bodies that were not found or already passed
          for (let b = pendingBodies.length - 1; b >= 0; b--) {
            const at = pendingBodies[b].bodyAt;
            if (at === -1 || (at >= 0 && at < i) || (at === -2 && pendingBodies[b].depth > stack.length)) pendingBodies.splice(b, 1);
          }
        } else {
          regexAllowed = false;
        }
        lastWord = '';
        continue;
      }

      case 91: // [
        brackets++;
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;

      case 93: // ]
        if (brackets > 0) brackets--;
        i++;
        regexAllowed = false;
        lastWord = '';
        continue;

      case 46: // .
        if (input.charCodeAt(i + 1) === 46 && input.charCodeAt(i + 2) === 46) { // `...typeof /re/`: spread
          i += 3;
        } else {
          i++;
          afterDot = true;
        }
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
        // `a! / b`: a TypeScript non-null assertion keeps the previous state;
        // after a line break, `x\n!/re/` is a new statement
        if ((!regexAllowed || wasBinding) && input.charCodeAt(i) !== 61 && (prevToken(i - 1), !prevNewline)) {
          lastWord = '';
          binding = wasBinding; // `let x!: number`
          continue;
        }
        regexAllowed = true;
        lastWord = '';
        continue;

      case 35: // #
        if (isIdStart(input.charCodeAt(i + 1))) { // `this.#return / 2`: a private name
          i++;
          while (i < len && isIdPart(input.charCodeAt(i))) i++;
          regexAllowed = false;
          lastWord = '';
          continue;
        }
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;

      case 62: { // >
        // `fn<T> / n` and `x as Box<T> / d`: in TypeScript a `>` closing type
        // arguments is a value. In JavaScript `a<b>/re/` is a comparison and a
        // regex, so without the `typescript` flag only `as Box<T>` counts.
        const n = input.charCodeAt(i + 1);
        const opener = typeArgStarts[typeArgStarts.length - 1];
        if (opener) typeEnd(opener);
        if (input.charCodeAt(i - 1) === 61) { // the `>` of `=>`: `A<() => B>`
          // Function types do not introduce a runtime scope.
          const typeArrow = typescript && (i < typeSpanEnd || typeAnnotation >= 0 || typeAlias >= 0);
          // A scope only changes how await and yield are read. Defer that
          // decision until such a word occurs inside the angle span.
          const pending = typescript && opener && opener.end > i + 1 && input[prevToken(i - 1)] === ')' && verdict(opener) !== EXPR;
          if (pending && !typeArrow && i !== asyncArrow) opener.arrow = true;
          if (i === asyncArrow || (!typeArrow && !pending)) {
            const at = skipTrivia(i + 1);
            const async = i === asyncArrow;
            if (input.charCodeAt(at) === 123) body = { at, async, generator: false };
            else scope = { parent: scope, depth: stack.length, brackets, ternary: ternaries[stack.length], concise: true, async, generator: false };
          }
          i++;
          regexAllowed = true;
          lastWord = '';
          continue;
        }
        // A generic function type can open after '<', ',' or 'new', where
        // there is no name to push. Its '>' must not consume the outer list.
        if (opener && opener.end > i + 1) {
          i++;
          regexAllowed = true;
          lastWord = '';
          continue;
        }
        let isType = false;
        if (opener && n !== 61 && opener.end === i + 1 && (typescript || opener.as)) {
          const kind = verdict(opener);
          if (kind === UNKNOWN) {
            const next = skipTrivia(i + 1);
            // Both goals scan a name, number or template the same way.
            // isIdPart includes decimal digits as well as name starts.
            const negativeNumber = input[next] === '-' && /[0-9]/.test(input[next + 1]);
            if (next < len && !negativeNumber && !isIdPart(input.charCodeAt(next)) && !'()]},;=.?:|&>[#`'.includes(input[next])) {
              keepTail(opener);
              break scan;
            }
          }
          isType = kind === TYPE || (kind === UNKNOWN && opener.legacy);
        }
        if (isType) {
          typeArgStarts.pop();
          // `class A<T> {` is a block; in JavaScript `a<b> {}` is a comparison and an object
          const certain = opener.as || opener.cls || (returnType && typeAnnotation === stack.length) ||
            (typescript && input[skipTrivia(i + 1)] !== '{');
          if (certain) typeArgEnd = i;
          i++;
          regexAllowed = !certain || !(typescript || opener.as);
          lastWord = '';
          continue;
        }
        // A method type parameter can have a default even when its own
        // contents are not valid as standalone type arguments.
        if (opener && opener.end === i + 1) typeArgStarts.pop();
        else typeArgStarts.length = 0;
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;
      }

      case 60: { // <
        // TypeScript accepts type arguments after a member, call or literal,
        // including arr[0]<T> and fn!<T>. A postfix update ends that chain.
        if (i !== typeSpanEnd && !regexAllowed && input[i + 1] !== '=' && (isIdPart(input.charCodeAt(i - 1)) ||
            (typescript && !'+-'.includes(input[prevToken(i)])))) {
          // Keep the outer delimiter even if deeply nested types exceed the cap.
          if (typeArgStarts.length >= 16) typeArgStarts.splice(1, 1);
          const outer = typeArgStarts[typeArgStarts.length - 1];
          typeArgStarts.push({ at: i, as: afterAs || (outer !== undefined && outer.as), cls: afterClass, depth: stack.length,
            certain: afterClass || typeAlias === stack.length || typeAnnotation === stack.length, end: undefined });
        }
        if (input.charCodeAt(i + 1) === 60) { // <<
          i += 2;
          regexAllowed = true;
          lastWord = '';
          continue;
        }
        // A generic call or construct signature has no arrow to distinguish
        // it from a tag. At member depth the type context already decides.
        // A function type can close with a block-like '}', but '<' after
        // an assertion compares the value. An annotation can precede JSX.
        if (jsx && regexAllowed && i !== memberAt && memberBrackets[stack.length] !== -1) {
          const outer = typeArgStarts[typeArgStarts.length - 1];
          if (typescript && outer && top() === BRACE && typeEnd(outer) > i) {
            const kind = verdict(outer);
            if (kind === UNKNOWN) {
              keepTail(outer);
              break scan;
            }
            if (kind === TYPE) {
              i++;
              continue;
            }
          }
          if (input.charCodeAt(skipTrivia(i + 1)) === 62) {
            // fragment `<>`, `< >` or `< /* c */ >`
            push(JSX_ELEMENT);
            mode = MODE_JSX_CHILDREN;
            i++;
            while (input.charCodeAt(i) !== 62) {
              if (input.charCodeAt(i) === 47 && input.charCodeAt(i + 1) === 47) lineComment();
              else if (input.charCodeAt(i) === 47) blockComment();
              else i++;
            }
            i++;
            continue;
          } else {
            if (jsxTagNameEnd() >= 0) {
              // the tag mode reads the name, and any comment before it: `< /* c */ A>`
              mode = MODE_JSX_TAG;
              tagAngles = 0;
              i++;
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
        if (i === memberAt) memberAt = skipTrivia(i + 1);
        i++;
        const n = input.charCodeAt(i);
        if (n === 63) { // `??`, `??=`
          i++;
        } else if (n === 46 && !(input.charCodeAt(i + 1) >= 48 && input.charCodeAt(i + 1) <= 57)) { // `?.`
          i++;
          afterDot = true; // `a?.default / 2`: a property name follows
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
        if (i >= typeSpanEnd && (wasBinding || (typescript && ternaries[stack.length] === 0 && closesParen(i)))) {
          if (typescript && (wasBinding || i === signatureColon)) {
            typeSpanEnd = endOfType(i + 1, true);
            if (typeSpanEnd < 0) {
              keepTail({ at: i });
              break scan;
            }
          }
          // `let x: T`, and a return type `function f(): T` (`declare function f(): T\n/re/`)
          typeAnnotation = stack.length;
          annotationBrackets = brackets;
          returnType = !wasBinding; // `=>` ends a return type, not `let x: () => T`
        }
        if (ternaries[stack.length] > 0) {
          ternaries[stack.length]--;
          ternaryColon = i;
        }
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;

      case 59: // ;
        if (memberBrackets[stack.length] === brackets) memberAt = skipTrivia(i + 1);
        ternaries[stack.length] = 0; // a ternary never spans a statement end
        if (typeAlias === stack.length) typeAlias = -1;
        if (typeAnnotation === stack.length) typeAnnotation = -1;
        declarations[stack.length] = undefined;
        // Semicolons inside object types separate members.
        while (typeArgStarts.length && typeArgStarts[typeArgStarts.length - 1].depth >= stack.length) typeArgStarts.pop();
        i++;
        regexAllowed = true;
        lastWord = '';
        continue;

      case 44: // ,
      case 61: // =
        // `let x: T = a / b` and `let x: T, y`: the annotation ends
        // (a comma inside `[A, B]` or `Foo<A, B>` belongs to the type; `=>` ends a return type)
        if (i >= typeSpanEnd && typeAnnotation === stack.length && input.charCodeAt(i + 1) !== 61 &&
            (c === 61 ? input.charCodeAt(i + 1) !== 62 || (returnType && i + 1 >= asyncArrow)
              : brackets === annotationBrackets && typeArgStarts.length === 0)) {
          typeAnnotation = -1;
        }
        afterComma = c === 44;
        if (afterComma && memberBrackets[stack.length] === brackets) memberAt = skipTrivia(i + 1);
        // `let x = a<b, y`: an opener that never closes was a comparison
        if (c === 44 && typeArgStarts.length > 0) {
          const opener = typeArgStarts[typeArgStarts.length - 1];
          if (typeEnd(opener) < 0) typeArgStarts.length = 0;
        }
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

  if (!moduleSyntax && alternative && (ranges.length !== alternative.length || ranges.some((v, k) => v !== alternative[k]))) {
    // Keep even trivia between await and the ambiguous operator eligible.
    keepTail(evidence);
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
  const { ranges, tagComments } = scannerRanges(input, options);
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
      // Same tokens as the javascript regexes: `/*`, `/**` or `/*!` opens and
      // `*/` closes. Unlike the regex path, the line break after `*/` is kept.
      const open = BLOCK_OPEN_REGEX.exec(value);
      const closed = end - start >= open[0].length + 2 && value.endsWith('*/');
      const block = new Block({ type: 'block' });
      block.push(new Node({ type: 'open', value: open[0], match: open }));
      const inner = value.slice(open[0].length, closed ? -2 : value.length);
      if (inner) block.push(new Node({ type: 'text', value: inner }));
      last = end;
      if (closed) block.push(new Node({ type: 'close', value: '*/' }));
      cst.push(block);
    } else {
      cst.push(new Node({ type: 'line', value, match: LINE_PROTECTED_REGEX.exec(value) }));
      last = end;
    }
  }

  text(input.slice(last));
  // lib/compile.js hands the CST back here, see compileScanner
  cst.compileScanner = compileOptions => compileScanner(input, ranges, compileOptions, tagComments);
  return cst;
};

// Punctuators that can span the gap left by a block comment.
const JOINED_OPERATORS = new Set([
  '++', '--', '**', '&&', '||', '??', '==', '!=', '=>', '<<', '>>', '<=', '>=',
  '+=', '-=', '*=', '%=', '&=', '|=', '^='
]);

const needsSeparator = (input, left, right) => {
  if (left < 0 || right >= input.length) return false;
  const a = input[left];
  const b = input[right];
  const l = input.charCodeAt(left);
  const r = input.charCodeAt(right);
  if (isSpace(l) || isSpace(r)) return false;
  if (isIdPart(r) || b === '\\') {
    if (isIdPart(l)) return true;
    if (a === '}') {
      let start = left - 1;
      while (start >= 0 && /[a-fA-F0-9]/.test(input[start])) start--;
      if (start >= 2 && input.startsWith('\\u{', start - 2)) return true;
    }
  }
  // Creating <!-- would turn the rest of a script line into a comment.
  if (a === '!' && input[left - 1] === '<' && input.startsWith('--', right)) return true;
  // Keep a decimal integer separate from a property dot, and a
  // trailing decimal point separate from the next identifier.
  if ((b === '.' && ID_CODES[l] === 2) ||
      (a === '.' && ID_CODES[input.charCodeAt(left - 1)] === 2 && (isIdStart(r) || b === '\\'))) {
    let start = a === '.' ? left - 1 : left;
    while (start > 0 && (ID_CODES[input.charCodeAt(start - 1)] === 2 || input[start - 1] === '_')) start--;
    // A preceding spread ends before the number, unlike a fractional dot.
    return input[start] !== '_' && !isIdPart(input.charCodeAt(start - 1)) &&
      (input[start - 1] !== '.' || input.startsWith('...', start - 3));
  }
  if (a === '?' && b === '.') return ID_CODES[input.charCodeAt(right + 1)] !== 2;
  if (a === '.' && ID_CODES[r] === 2) return true;
  // A slash immediately before /* must close a regex, since a division
  // slash there would have started a line comment. Only guard its flags.
  if (a === '/') return isIdStart(r);
  if ((a === '+' || a === '-') && a === b) {
    // An even run is already made up of complete ++ or -- tokens.
    let start = left;
    while (start > 0 && input[start - 1] === a) start--;
    return (left - start) % 2 === 0;
  }
  return JOINED_OPERATORS.has(a + b);
};

const FIRST_LINE_BREAK = /\r\n|[\n\r\u2028\u2029]/;
const LINE_BREAKS_REGEX = new RegExp(FIRST_LINE_BREAK.source, 'g');

/**
 * Removes the comments found by `scanComments`, so that:
 * - text after a block comment is kept as is, including its line break, so
 *   LF and CRLF sources give the same result;
 * - a multiline block comment counts as a line terminator for semicolon
 *   insertion, so keep its first line break even in the default mode;
 * - `preserveNewlines` keeps the line breaks inside a removed block comment,
 *   as they were (`\r\n` stays `\r\n`);
 * - `keepProtected` keeps `/*!` and `//!` comments, also with `preserveNewlines`;
 * - `first` removes only the first comment that would be removed.
 */

const compileScanner = (input, ranges, options = {}, tagComments) => {
  const keepProtected = options.safe === true || options.keepProtected === true;
  let out = '';
  let last = 0;
  let removed = false;
  let left = -1;
  for (let k = 0; k < ranges.length; k += 2) {
    const start = ranges[k];
    const end = ranges[k + 1];
    const isBlock = input.charCodeAt(start + 1) === 42;
    if (isBlock ? !options.block : !options.line) continue;
    const value = input.slice(start, end);
    const isProtected = isBlock ? BLOCK_OPEN_REGEX.exec(value)[1] === '!' : value.charCodeAt(2) === 33;
    if (keepProtected && isProtected) continue;
    if (options.first && removed) break;
    if (start > last) left = start - 1;
    out += input.slice(last, start);
    const breaks = isBlock && value.match(options.preserveNewlines === true ? LINE_BREAKS_REGEX : FIRST_LINE_BREAK);
    if (breaks) {
      out += breaks.join('');
      left = -1;
    } else if (isBlock) {
      // Look through adjacent removals in '< /**/ ! /**/ --' before
      // committing to the first gap. Keep the space before the '!'.
      let html = false;
      if (input[left] === '<' && input[end] === '!') {
        let right = end + 1;
        for (let j = k + 2; !options.first && ranges[j] === right && input[right + 1] === '*'; j += 2) {
          if (keepProtected && BLOCK_OPEN_REGEX.exec(input.slice(right, ranges[j + 1]))[1] === '!') break;
          right = ranges[j + 1];
        }
        html = input.startsWith('--', right);
      }
      const hyphen = tagComments && tagComments.has(start) && input[left] === '-' && isIdPart(input.charCodeAt(end));
      if (html || hyphen || needsSeparator(input, left, end)) {
        out += ' ';
        left = -1;
      }
    }
    removed = true;
    last = end;
  }
  return out + input.slice(last);
};

const scannerRanges = (input, options) => {
  const jsx = options.jsx !== false;
  const result = {};
  result.ranges = scanComments(input, jsx, options.typescript === undefined ? !jsx : options.typescript === true, result);
  return result;
};

// strip() only needs ranges. Leave CST construction to strip.parse().
const stripScanner = (input, options) => {
  const { ranges, tagComments } = scannerRanges(input, options);
  return compileScanner(input, ranges, options, tagComments);
};

module.exports = { scanComments, parseScanner, stripScanner };
