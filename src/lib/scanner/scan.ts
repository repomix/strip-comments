// Scan for comment ranges and filter ambiguous matches.
import type { StripOptions } from '../../..';
import {
  ASSIGNMENT_AFTER_NAME,
  Bracket,
  Char,
  CONTROL_KEYWORDS,
  ID_CODES,
  isIdPart,
  isIdStart,
  isLineTerminator,
  isSpace,
  isUnicodeSpace,
  KEYWORDS_BEFORE_EXPRESSION,
  Mode,
  TYPE_CONTINUATION,
  TYPE_CONTINUATION_CODES,
} from './chars';
import { ambiguousSlash, filterComments } from './filter';
import { header, inMemberList, isBlockBrace } from './functions';
import { afterElement, jsxTagNameEnd } from './jsx';
import { blockComment, lineComment, templateBody } from './literals';
import { closesParen, findBody, identifierEnd, prevToken, skipTrivia } from './lookahead';
import { push, State, top } from './state';
import type { ScanMetadata } from './types';
import { endTypeAtLineBreak, isTypeAlias, looksLikeTypeArguments, typeEnd } from './typescript';

export interface ScanResult extends ScanMetadata {
  ranges: number[];
}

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

export const scanComments = (input: string, jsx = true, typescript = !jsx, metadata?: ScanMetadata) => {
  const len = input.length;
  let i = 0;
  // A hashbang line is not a comment.
  if (input.charCodeAt(0) === Char.Hash && input.charCodeAt(1) === Char.Exclamation) {
    i = 2;
    while (i < len && !isLineTerminator(input.charCodeAt(i))) i++;
    if (i >= len) return [];
  }
  const s = new State(input, len, jsx, typescript, i, metadata);

  while (s.i < s.len) {
    const c = s.input.charCodeAt(s.i);

    if (s.mode === Mode.JsxChildren) {
      // JSX text runs until `{` or `<`. Nothing in it is a comment.
      if (c === Char.BraceOpen) {
        push(s, Bracket.JsxChildExpr);
        s.mode = Mode.Js;
        s.regexAllowed = true;
        s.lastWord = '';
        s.i++;
      } else if (c === Char.LessThan) {
        const slash = skipTrivia(s, s.i + 1);
        if (
          s.input.charCodeAt(slash) === Char.Slash &&
          s.input.charCodeAt(slash + 1) !== Char.Slash &&
          s.input.charCodeAt(slash + 1) !== Char.Asterisk
        ) {
          // closing tag, which may hold spaces and comments: `< /p /* > */>`
          s.i++;
          while (s.i < s.len && s.input.charCodeAt(s.i) !== Char.GreaterThan) {
            const d = s.input.charCodeAt(s.i);
            if (d === Char.Slash && s.input.charCodeAt(s.i + 1) === Char.Slash) lineComment(s);
            else if (d === Char.Slash && s.input.charCodeAt(s.i + 1) === Char.Asterisk) blockComment(s);
            else s.i++;
          }
          s.i++;
          if (top(s) === Bracket.JsxElement) s.stack.pop();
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
      continue;
    }

    if (s.mode === Mode.JsxTag) {
      // Inside an opening tag: attributes, strings, `{expressions}`, comments.
      if (c === Char.Backtick && s.tagAngles > 0) {
        // a template literal type: `<Box<\`x${/* c */ T}\`>`, read by the JS mode
        push(s, Bracket.JsxTagTemplate);
        s.mode = Mode.Js;
        s.i++;
        templateBody(s);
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
        s.regexAllowed = true;
        s.lastWord = '';
        s.i++;
      } else if (c === Char.Slash) {
        const n = s.input.charCodeAt(s.i + 1);
        if (n === Char.Slash) {
          lineComment(s);
        } else if (n === Char.Asterisk) {
          blockComment(s);
        } else if (s.tagAngles === 0 && s.input.charCodeAt(skipTrivia(s, s.i + 1)) === Char.GreaterThan) {
          // self-closing tag, also `<A / >` and `<A / /* c */ >`
          s.i++;
          while (s.input.charCodeAt(s.i) !== Char.GreaterThan) {
            if (s.input.charCodeAt(s.i) === Char.Slash && s.input.charCodeAt(s.i + 1) === Char.Slash) lineComment(s);
            else if (s.input.charCodeAt(s.i) === Char.Slash) blockComment(s);
            else s.i++;
          }
          s.i++;
          afterElement(s);
        } else {
          s.i++;
        }
      } else if (c === Char.LessThan && s.tagAngles === 0 && s.input.charCodeAt(prevToken(s, s.i)) === Char.Equals) {
        // an element as an attribute value: `<X a=<Y>...</Y> />`
        push(s, Bracket.JsxAttrElement);
        s.mode = Mode.Js;
        s.regexAllowed = true;
        s.lastWord = '';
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
      continue;
    }

    // JavaScript / TypeScript
    // Unicode spaces such as U+00A0 are whitespace too
    if (isSpace(c) || c === Char.VerticalTab || c === Char.FormFeed || isUnicodeSpace(c)) {
      s.i++;
      continue;
    }

    // Annex B line comments are kept verbatim, including any apparent
    // comment markers in their text. '-->' requires a line boundary.
    if (
      (c === Char.LessThan && s.input.startsWith('<!--', s.i)) ||
      (c === Char.Minus && s.input.startsWith('-->', s.i) && (prevToken(s, s.i) < s.codeStart || s.prevNewline))
    ) {
      const start = s.i;
      while (s.i < s.len && !isLineTerminator(s.input.charCodeAt(s.i))) s.i++;
      // After a value, modules can read '<!--' as '< ! --'. If the line
      // could open a multiline literal, JSX element or block comment, the
      // two readings may never synchronize again. Keep the remaining text.
      if (c === Char.LessThan && !s.regexAllowed && s.i < s.len) {
        const tail = s.input.slice(start + 4, s.i);
        const block = tail.lastIndexOf('/*');
        if (
          tail.includes('`') ||
          tail.endsWith('\\') ||
          (s.jsx && tail.includes('<')) ||
          (block >= 0 && tail.indexOf('*/', block + 2) < 0)
        )
          break;
      }
      continue;
    }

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

    if (isIdStart(c) || (c === Char.Backslash && s.input.charCodeAt(s.i + 1) === Char.LowerU)) {
      const start = s.i;
      if (c === Char.Backslash) s.i = identifierEnd(s, s.i);
      else s.i++;
      for (; s.i < s.len; ) {
        const d = s.input.charCodeAt(s.i);
        if (d < 128 && ID_CODES[d] !== 0) s.i++;
        else if (d === Char.Backslash || d >= 128) {
          s.i = identifierEnd(s, s.i); // non-ASCII, and `\u0061` and `\u{61}` escapes
          break;
        } else break;
      }
      const word = s.input.slice(start, s.i);
      // An identifier cannot continue a complete expression across ASI,
      // except for binary operators and TypeScript assertions.
      if (
        s.scope &&
        s.scope.concise &&
        !s.regexAllowed &&
        !s.afterDot &&
        word !== 'in' &&
        word !== 'instanceof' &&
        word !== 'as' &&
        word !== 'satisfies' &&
        (prevToken(s, start), s.prevNewline)
      ) {
        while (s.scope && s.scope.concise && s.scope.depth === s.stack.length && s.scope.brackets === s.brackets)
          s.scope = s.scope.parent;
      }
      if (
        (s.typeAlias === s.stack.length ||
          s.typeAnnotation === s.stack.length ||
          s.declarations[s.stack.length] !== undefined) &&
        !s.afterDot &&
        !TYPE_CONTINUATION.has(word)
      )
        endTypeAtLineBreak(s, start);
      if (s.afterDot) {
        // `a.return / 2`: a property name, not a keyword
        s.regexAllowed = false;
        s.lastWord = '';
        s.declaring = false;
        s.importing = false;
        s.binding = false;
      } else {
        if (s.memberBrackets[s.stack.length] === s.brackets) {
          // A method body or an implicit semicolon can also start a new
          // member. An initializer after '=' still admits JSX on a new line.
          const prev = prevToken(s, start);
          if (
            start === s.memberAt ||
            s.input.charCodeAt(prev) === Char.BraceClose ||
            (s.prevNewline && !s.regexAllowed)
          ) {
            s.memberAt = skipTrivia(s, s.i); // new <T>, abstract new<T>, m?<T>
          }
        }
        if (word === 'function' || word === 'class') {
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
                : { isClass, inExpression, depth: s.stack.length, bodyAt: -2 },
            );
          }
        } else if (word === 'async') {
          if (!s.params || s.i > s.params.at) header(s, s.i, true, false);
          s.asyncInExpression = s.regexAllowed && s.lastWord !== 'default' && !isBlockBrace(s, start);
        } else if (word === 'interface' && s.jsx && s.typescript && isIdStart(s.input.charCodeAt(skipTrivia(s, s.i)))) {
          s.interfaceAt = findBody(s, s.i);
        } else if (word === 'type' && isTypeAlias(s, start)) {
          s.typeAlias = s.stack.length;
        }
        // `of` is a keyword only in `for (... of ...)`; elsewhere `of / 2` is division
        const label = s.lastWord === 'break' || s.lastWord === 'continue';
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
          s.lastWord === 'class' ||
          s.lastWord === 'interface' ||
          s.lastWord === 'extends' ||
          s.lastWord === 'implements';
        const prevBinding = s.binding;
        // `let a, b`: a name after a comma of the declaration itself, not one
        // inside `[a, b]` or `Map<K, V>`
        s.binding =
          s.declaring ||
          (s.afterComma && s.brackets === s.declarations[s.stack.length] && s.typeArgStarts.length === 0);
        s.afterComma = false;
        let keyword = KEYWORDS_BEFORE_EXPRESSION.has(word);
        if (word === 'await' || word === 'yield') {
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
              (d === Char.BraceClose && top(s) === Bracket.ObjectBrace) ||
              d === Char.Comma ||
              (!inMemberList(s) &&
                (d === Char.Semicolon ||
                  d === Char.Equals ||
                  (d === Char.Dot && ID_CODES[s.input.charCodeAt(next + 1)] !== 2) ||
                  ASSIGNMENT_AFTER_NAME.test(s.input.slice(next, next + 4)))))
          )
            s.scriptAwait = true;
          keyword = word === 'yield' ? !!s.scope && s.scope.generator : s.scope ? s.scope.async : !s.scriptAwait;
          if (
            s.afterClass ||
            s.lastWord === 'enum' ||
            s.lastWord === 'namespace' ||
            (top(s) === Bracket.ForParen && s.input.startsWith('of', next) && !isIdPart(s.input.charCodeAt(next + 2)))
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
        }
        s.regexAllowed =
          (keyword &&
            !s.afterAs &&
            // `of` is a keyword only after a binding in `for (const x of`, not in `for (of / 2;;)`
            // (and after a destructuring pattern: `for (const {x} of`)
            (word !== 'of' ||
              (top(s) === Bracket.ForParen &&
                (!s.regexAllowed || prevBinding || s.input.charCodeAt(prevToken(s, start)) === Char.BraceClose)))) ||
          // nothing can follow these but a new statement: `break\n/re/`, `break L\n/re/`, `let x\n/re/`
          word === 'debugger' ||
          word === 'break' ||
          word === 'continue' ||
          s.binding ||
          label;
        s.declaring = word === 'let' || word === 'const' || word === 'var';
        if (s.declaring) {
          // A property key like { let: 0, x: 1 } must not turn x into a binding.
          const next = s.input.charCodeAt(skipTrivia(s, s.i));
          s.declaring =
            isIdStart(next) || next === Char.BracketOpen || next === Char.BraceOpen || next === Char.Backslash;
        }
        if (s.declaring) s.declarations[s.stack.length] = s.brackets;
        s.importing = word === 'import' || word === 'from';
        // `for await (` is a `for (`
        s.lastWord = word === 'await' && s.lastWord === 'for' ? 'for' : word;
      }
      s.afterDot = false;
      continue;
    }

    if (c >= Char.Digit0 && c <= Char.Digit9) {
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
      continue;
    }

    // `type T = string\n(x) / 2`: the alias ended at the line break
    if (
      (s.typeAlias === s.stack.length ||
        s.typeAnnotation === s.stack.length ||
        (s.declarations[s.stack.length] !== undefined && c !== Char.LessThan)) &&
      c !== Char.Slash &&
      !TYPE_CONTINUATION_CODES[c]
    )
      endTypeAtLineBreak(s, s.i);

    const wasDot: boolean = s.afterDot;
    s.afterDot = false;
    const wasDeclaring = s.declaring;
    const wasImporting = s.importing;
    const wasBinding = s.binding;
    const wasComma: boolean = s.afterComma;
    s.declaring = false;
    s.importing = false;
    s.binding = false;
    s.afterComma = false;

    switch (c) {
      case Char.Slash: {
        const n = s.input.charCodeAt(s.i + 1);
        if (n === Char.Slash || n === Char.Asterisk) {
          if (n === Char.Slash) lineComment(s);
          else blockComment(s);
          // `a. /* c */ default`: a comment changes nothing
          s.afterDot = wasDot;
          s.declaring = wasDeclaring;
          s.importing = wasImporting;
          s.binding = wasBinding;
          s.afterComma = wasComma;
          continue;
        }
        // a type alias cannot continue with `/`: `type T = string\n/re/` is a new statement
        if (s.typeAlias === s.stack.length || s.typeAnnotation === s.stack.length) {
          s.typeAlias = -1;
          s.typeAnnotation = -1;
          s.regexAllowed = true;
        }
        if (s.regexAllowed) {
          // A regex literal must close on the same line. If it does not, treat
          // the `/` as division.
          // Positions (and class state) from which a scan already failed are
          // remembered, so repeated failures on one line stay linear.
          const scanRegex = (mark: boolean) => {
            let j = s.i + 1;
            let inClass = false;
            while (j < s.len) {
              const d = s.input.charCodeAt(j);
              if (d === Char.LineFeed || d === Char.CarriageReturn) return -1;
              const bit = inClass ? 2 : 1;
              if (s.regexDead !== null && s.regexDead[j] & bit) return -1;
              if (mark) (s.regexDead as Uint8Array)[j] |= bit;
              // Skip the escaped character, treating CRLF as one, as in strings.
              if (d === Char.Backslash)
                j +=
                  s.input.charCodeAt(j + 1) === Char.CarriageReturn && s.input.charCodeAt(j + 2) === Char.LineFeed
                    ? 2
                    : 1;
              else if (d === Char.BracketOpen) inClass = true;
              else if (d === Char.BracketClose) inClass = false;
              else if (d === Char.Slash && !inClass) return j;
              j++;
            }
            return -1;
          };
          let j = scanRegex(false);
          const closed = j >= 0;
          if (!closed) {
            // mark the failed path, so a later scan that joins it stops at once
            if (s.regexDead === null) s.regexDead = new Uint8Array(s.len);
            scanRegex(true);
          }
          // Probe only at top level without a known await binding. Check
          // what follows the apparent regex before using clues inside it,
          // since even /a+;[//]"/ is a valid regex.
          if (s.lastWord === 'await' && !s.scope && !s.scriptAwait) {
            if (closed) {
              const next = s.input.charCodeAt(j + 1);
              let first = s.i + 1;
              while (first < j && isSpace(s.input.charCodeAt(first))) first++;
              // The apparent closing slash can be inside 'src/foo/*', or
              // start a regex operand or a trailing block comment.
              const flagsEnd = identifierEnd(s, j + 1);
              const marker = s.input.startsWith('/*', flagsEnd) || next === Char.Asterisk || next === Char.Slash;
              if (
                /[^dgimsuvy]/.test(s.input.slice(j + 1, flagsEnd)) ||
                (marker && /^[^;[\\]*;[^'"`]*['"`]/.test(s.input.slice(first, j))) ||
                (first === j && next === Char.BracketOpen) ||
                (n === Char.Equals && ID_CODES[s.input.charCodeAt(skipTrivia(s, j + 1))] === 2)
              ) {
                j = -1;
              } else if (next === Char.Asterisk) {
                const slash = s.input.indexOf('/', j + 2);
                if (slash > j + 2 && s.input.charCodeAt(slash - 1) === Char.Asterisk) {
                  // In a module /a/*b*/c/ is a product of two regexes and b.
                  const after = skipTrivia(s, slash + 1);
                  if (after === s.len || ';,)]}'.includes(s.input[after])) j = -1;
                }
              }
            }
            // Remember the script reading so rejected regex probes cannot
            // repeatedly scan the same suffix. A leading /= may be a regex.
            if (j < 0) s.scriptAwait = true;
          }
          if (j >= 0) {
            if (ambiguousSlash(s.input, s.i, true)) s.slashes.push(s.i, true);
            s.i = j + 1;
            while (s.i < s.len && isIdPart(s.input.charCodeAt(s.i))) s.i++; // flags
            s.regexAllowed = false;
            s.lastWord = '';
            continue;
          }
        }
        if (ambiguousSlash(s.input, s.i, false)) s.slashes.push(s.i, false);
        s.i++;
        s.regexAllowed = true;
        s.lastWord = '';
        continue;
      }

      case Char.DoubleQuote:
      case Char.SingleQuote: {
        let j = s.i + 1;
        while (j < s.len) {
          const d = s.input.charCodeAt(j);
          if (d === c) {
            j++;
            break;
          }
          if (d === Char.Backslash) {
            j +=
              s.input.charCodeAt(j + 1) === Char.CarriageReturn && s.input.charCodeAt(j + 2) === Char.LineFeed ? 3 : 2;
            continue;
          }
          if (d === Char.LineFeed || d === Char.CarriageReturn) break; // unterminated: recover at the end of the line
          j++;
        }
        s.i = j;
        // `import "x"` and `from "x"` end a declaration: `import "x"\n/re/`
        s.regexAllowed = wasImporting;
        s.lastWord = '';
        continue;
      }

      case Char.Backtick:
        s.i++;
        templateBody(s);
        continue;

      case Char.Asterisk: // generator method: *name()
        if (
          (!s.params || s.i > s.params.at) &&
          (top(s) === Bracket.Brace || top(s) === Bracket.ObjectBrace || top(s) === Bracket.ExpressionBody)
        ) {
          header(s, s.i, false, false);
        }
        s.i++;
        s.regexAllowed = true;
        s.lastWord = '';
        continue;

      case Char.BraceOpen: {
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
        const bodyIndex = s.pendingBodies.findIndex((b) => b.bodyAt === s.i);
        if (bodyIndex >= 0) {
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
        s.regexAllowed = true;
        s.lastWord = '';
        continue;
      }

      case Char.BraceClose: {
        s.i++;
        const kind = top(s);
        if (kind === Bracket.TemplateExpr) {
          s.stack.pop();
          templateBody(s);
          continue;
        }
        if (kind === Bracket.JsxChildExpr) {
          s.stack.pop();
          s.mode = Mode.JsxChildren;
          continue;
        }
        if (kind === Bracket.JsxAttrExpr) {
          s.stack.pop();
          s.mode = Mode.JsxTag;
          continue;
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
        continue;
      }

      case Char.ParenOpen:
        if (s.params && s.i === s.params.at) {
          s.headers.push(s.params);
          s.params = null;
        }
        if (CONTROL_KEYWORDS.has(s.lastWord) && !inMemberList(s))
          push(s, s.lastWord === 'for' ? Bracket.ForParen : Bracket.ControlParen);
        else push(s, Bracket.Paren);
        s.i++;
        s.regexAllowed = true;
        s.lastWord = '';
        continue;

      case Char.ParenClose: {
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
            if (
              at === -1 ||
              (at >= 0 && at < s.i) ||
              (at === -2 && (s.pendingBodies[b].depth as number) > s.stack.length)
            )
              s.pendingBodies.splice(b, 1);
          }
        } else {
          s.regexAllowed = false;
        }
        s.lastWord = '';
        continue;
      }

      case Char.BracketOpen:
        s.brackets++;
        s.i++;
        s.regexAllowed = true;
        s.lastWord = '';
        continue;

      case Char.BracketClose:
        if (s.brackets > 0) s.brackets--;
        s.i++;
        s.regexAllowed = false;
        s.lastWord = '';
        continue;

      case Char.Dot:
        if (s.input.charCodeAt(s.i + 1) === Char.Dot && s.input.charCodeAt(s.i + 2) === Char.Dot) {
          // `...typeof /re/`: spread
          s.i += 3;
        } else {
          s.i++;
          s.afterDot = true;
        }
        s.regexAllowed = true;
        s.lastWord = '';
        continue;

      case Char.Plus:
      case Char.Minus:
        // `x++ / 2`: postfix `++` and `--` keep the previous state
        if (s.input.charCodeAt(s.i + 1) === c) {
          s.i += 2;
          s.lastWord = '';
          continue;
        }
        s.i++;
        s.regexAllowed = true;
        s.lastWord = '';
        continue;

      case Char.Exclamation:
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
          continue;
        }
        s.regexAllowed = true;
        s.lastWord = '';
        continue;

      case Char.Hash:
        if (isIdStart(s.input.charCodeAt(s.i + 1))) {
          // `this.#return / 2`: a private name
          s.i++;
          while (s.i < s.len && isIdPart(s.input.charCodeAt(s.i))) s.i++;
          s.regexAllowed = false;
          s.lastWord = '';
          continue;
        }
        s.i++;
        s.regexAllowed = true;
        s.lastWord = '';
        continue;

      case Char.GreaterThan: {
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
          s.regexAllowed = true;
          s.lastWord = '';
          continue;
        }
        // A generic function type can open after '<', ',' or 'new', where
        // there is no name to push. Its '>' must not consume the outer list.
        if (opener && (opener.end as number) > s.i + 1) {
          s.i++;
          s.regexAllowed = true;
          s.lastWord = '';
          continue;
        }
        if (opener && n !== Char.Equals && opener.end === s.i + 1 && looksLikeTypeArguments(s, opener.at + 1, s.i)) {
          s.typeArgStarts.pop();
          // `class A<T> {` is a block; in JavaScript `a<b> {}` is a comparison and an object
          const certain = opener.as || opener.cls || (s.typescript && s.input[skipTrivia(s, s.i + 1)] !== '{');
          if (certain) s.typeArgEnd = s.i;
          s.i++;
          s.regexAllowed = !certain || !(s.typescript || opener.as);
          s.lastWord = '';
          continue;
        }
        // A method type parameter can have a default even when its own
        // contents are not valid as standalone type arguments.
        if (opener && opener.end === s.i + 1) s.typeArgStarts.pop();
        else s.typeArgStarts.length = 0;
        s.i++;
        s.regexAllowed = true;
        s.lastWord = '';
        continue;
      }

      case Char.LessThan: {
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
          s.regexAllowed = true;
          s.lastWord = '';
          continue;
        }
        // A generic call or construct signature has no arrow to distinguish
        // it from a tag. At member depth the type context already decides.
        if (s.jsx && s.regexAllowed && s.i !== s.memberAt && s.memberBrackets[s.stack.length] !== -1) {
          if (s.input.charCodeAt(skipTrivia(s, s.i + 1)) === Char.GreaterThan) {
            // fragment `<>`, `< >` or `< /* c */ >`
            push(s, Bracket.JsxElement);
            s.mode = Mode.JsxChildren;
            s.i++;
            while (s.input.charCodeAt(s.i) !== Char.GreaterThan) {
              if (s.input.charCodeAt(s.i) === Char.Slash && s.input.charCodeAt(s.i + 1) === Char.Slash) lineComment(s);
              else if (s.input.charCodeAt(s.i) === Char.Slash) blockComment(s);
              else s.i++;
            }
            s.i++;
            continue;
          } else {
            if (jsxTagNameEnd(s) >= 0) {
              // the tag mode reads the name, and any comment before it: `< /* c */ A>`
              s.mode = Mode.JsxTag;
              s.tagAngles = 0;
              s.i++;
              continue;
            }
          }
        }
        s.i++;
        s.regexAllowed = true;
        s.lastWord = '';
        continue;
      }

      case Char.Question: {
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
        s.regexAllowed = true;
        s.lastWord = '';
        continue;
      }

      case Char.Colon:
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
        s.regexAllowed = true;
        s.lastWord = '';
        continue;

      case Char.Semicolon:
        if (s.memberBrackets[s.stack.length] === s.brackets) s.memberAt = skipTrivia(s, s.i + 1);
        s.ternaries[s.stack.length] = 0; // a ternary never spans a statement end
        if (s.typeAlias === s.stack.length) s.typeAlias = -1;
        if (s.typeAnnotation === s.stack.length) s.typeAnnotation = -1;
        s.declarations[s.stack.length] = undefined;
        // Semicolons inside object types separate members.
        while (s.typeArgStarts.length && s.typeArgStarts[s.typeArgStarts.length - 1].depth >= s.stack.length)
          s.typeArgStarts.pop();
        s.i++;
        s.regexAllowed = true;
        s.lastWord = '';
        continue;

      case Char.Comma:
      case Char.Equals:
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
        s.regexAllowed = true;
        s.lastWord = '';
        continue;

      default:
        s.i++;
        s.regexAllowed = true;
        s.lastWord = '';
    }
  }

  return filterComments(s.input, s.ranges, s.slashes, s.jsx, s.metadata);
};

export const scannerRanges = (input: string, options: StripOptions) => {
  const jsx = options.jsx !== false;
  const result = {} as ScanResult;
  result.ranges = scanComments(
    input,
    jsx,
    options.typescript === undefined ? !jsx : options.typescript === true,
    result,
  );
  return result;
};
