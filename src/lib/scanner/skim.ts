import { AMBIGUOUS_WORDS, Char, ID_CODES, isIdPart, isLineTerminator, isSpace, isUnicodeSpace } from './chars.js';
import { filterComments } from './filter.js';

// Never guess. If a decision needs token history, give the entire file back
// to the full scanner. Nothing escapes this pass until all ranges are known.
// biome-ignore lint/suspicious/noConstEnum: Inline scanner constants like Char.
const enum Mode {
  Code,
  Template,
  Tag,
  Children,
  Paren,
  PossibleType,
  Statement,
}

// Global (not sticky): jump over ordinary code. Balance groups inside
// interpolations and in TSX, where the enclosing frame can suppress JSX.
const CODE = /["'`/<\\]/g;
const NESTED = /["'`/<{}()\\]/g;
const TEMPLATE = /[`\\$]/g;
const TAG = /["'{/><`]/g;
const CHILDREN = /[<{]/g;
const HOPS = [CODE, TEMPLATE, TAG, CHILDREN];
const CLOSE = /<\/[\w$.:-]*\s*>/y;
const TYPE_ARGUMENT = /<[A-Za-z_$][\w$]*>/y;
const NAME = /<[A-Za-z_$][\w$.:-]*(?=[\s>/])/y;
const EOL = /[\n\r\u2028\u2029]/g;
const OPENERS = '(,=:[&|?;{';
const REST = /[/\\\n\r]/g;
// A digit, '(' or '?' cannot start a tag name or fragment. A name can
// include dots, colons and hyphens. Inspect its first delimiter
// without backtracking into the name or crossing an escape or non-ASCII text.
const NOT_TAG = /<\s*(?:[0-9(?]|[A-Za-z_$][\w$.:-]*[^\w$.:\s>/<{\\\u0080-\uffff-])/y;
const PAIR = /<[\w$\s]+,\s*[A-Za-z_$][\w$]*<(?:[\w$\s.,|]+|\[[\w$\s.,|]+\])>(?:\s*,)?\s*>/y;

const lineEnd = (input: string, start: number) => {
  EOL.lastIndex = start;
  return EOL.test(input) ? EOL.lastIndex - 1 : input.length;
};

const stringEnd = (input: string, i: number, quote: number) => {
  while (i < input.length) {
    const c = input.charCodeAt(i++);
    if (c === quote) return i;
    if (c === Char.LineFeed || c === Char.CarriageReturn) break;
    if (c === Char.Backslash) {
      if (input.charCodeAt(i++) === Char.CarriageReturn) return -1;
    }
  }
  return -1;
};

const slashEnd = (input: string, pos: number, start: number) => {
  let k = pos - 1;
  let ambiguous = false;
  while (k >= start && isSpace(input.charCodeAt(k))) {
    if (isLineTerminator(input.charCodeAt(k))) ambiguous = true;
    k--;
  }
  let regex = k >= start && OPENERS.includes(input[k]);
  if (!regex && k >= start) {
    ambiguous = true;
    if (input[k] === '!') {
      // A postfix non-null assertion can be followed by division.
      k--;
      while (k >= start && isSpace(input.charCodeAt(k))) k--;
      regex = k < 0 || (k >= start && OPENERS.includes(input[k]));
    } else if (k > start && input.startsWith('=>', k - 1)) regex = true;
    else if (k >= start + 5 && input.startsWith('return', k - 5)) {
      // Exclude property names, regex flags and TypeScript assertions.
      k -= 6;
      while (k >= start && isSpace(input.charCodeAt(k))) k--;
      regex = k < 0 || (k >= start && '{};)'.includes(input[k]));
    }
  }
  // Outside these expression openers, accept division only when a regex
  // cannot close on this line or escape the line break.
  if (!regex) {
    REST.lastIndex = pos + 1;
    if (REST.test(input) && !isLineTerminator(input.charCodeAt(REST.lastIndex - 1))) return -1;
    return pos + 1;
  }
  let inClass = false;
  for (let i = pos + 1; i < input.length; i++) {
    const c = input.charCodeAt(i);
    if (isLineTerminator(c)) break;
    if (c === Char.Backslash) {
      if (isLineTerminator(input.charCodeAt(++i))) break;
    } else if (c === Char.BracketOpen) inClass = true;
    else if (c === Char.BracketClose) inClass = false;
    else if (c === Char.Slash && !inClass) {
      // The filter revisits ambiguous regexes at subsequent comments.
      if (ambiguous && input.slice(i + 1, lineEnd(input, i + 1)).includes('/')) return -1;
      return i + 1;
    }
  }
  return -1;
};

const previous = (input: string, i: number, ranges: number[], start: number) => {
  for (let n = ranges.length; ; n -= 2) {
    while (i >= start && (isSpace(input.charCodeAt(i)) || isUnicodeSpace(input.charCodeAt(i)))) i--;
    if (n && i < ranges[n - 2]) continue;
    if (!n || ranges[n - 1] <= i) return i;
    i = ranges[n - 2] - 1;
  }
};

// A value before '<' rules out a tag, except for a keyword, label or
// binding (including a later declarator in a comma-separated list).
const comparison = (input: string, k: number, start: number, ranges: number[], pairEnd: number) => {
  if (input[k] === ']') return true;
  if (!ID_CODES[input.charCodeAt(k)]) return false;
  const end = k + 1;
  while (isIdPart(input.charCodeAt(k))) k--;
  const word = input.slice(k + 1, end);
  if (AMBIGUOUS_WORDS.has(word) || /^(?:break|continue|debugger)$/.test(word)) return false;
  k = previous(input, k, ranges, start);
  if (k < pairEnd && input[k] === ',') return true;
  // Only the suffix matters here. The longest keyword is 'continue'.
  return k < start || !/(?:let|var|const|break|continue|[,/])$/.test(input.slice(Math.max(start, k - 7), k + 1));
};

// A simple class or interface opens after a name, so its brace is already
// marked PossibleType. Capitals exclude keywords like "function" after
// "extends" that can make findBody skip that brace and claim a later one.
const uncertainBraces = (input: string) =>
  /\b(?:class|interface)\b(?!\s+[A-Z][\w$]*(?:\s+extends\s+(?:[A-Z][\w$]*\.)?[A-Z][\w$]*)?\s*\{)/.test(input) ||
  /\btype\b\s*(?:\/|[\w$]+\s*[=</]|[\w$]*[\u0080-\uffff])/.test(input);

const tagStart = (
  input: string,
  pos: number,
  k: number,
  start: number,
  ranges: number[],
  tsx: boolean,
  frame: Mode | undefined,
) => {
  // Inside a member list even a word like return can be a method name.
  if (frame === Mode.PossibleType) return false;
  const member = tsx && frame === Mode.Code;
  if (member && '{;,?'.includes(input[k])) return false;
  // JSX after a property named return or a regex flag is ambiguous.
  if (k >= start && !'(,=&|?[:{;'.includes(input[k]) && !input.startsWith('=>', k - 1)) {
    if (member || !input.startsWith('return', k - 5) || isIdPart(input.charCodeAt(k - 6))) return false;
    k = previous(input, k - 6, ranges, start);
    if (k >= start && './#'.includes(input[k])) return false;
    if (tsx && input[k] === 's') return false; // as return, satisfies return
  }
  if (input[pos + 1] === '>') return true;
  NAME.lastIndex = pos;
  if (!NAME.test(input)) return false;
  let i = NAME.lastIndex;
  while (i < input.length && /\s/.test(input[i])) i++;
  while (input.startsWith('//', i)) {
    i = lineEnd(input, i);
    while (i < input.length && /\s/.test(input[i])) i++;
    // A comment before '>' can hide a generic arrow.
    if (input[i] === '>') return false;
  }
  // Exclude type parameters, including generic arrows with trivia.
  if (input[i] === '>') {
    i++;
    while (i < input.length && /\s/.test(input[i])) i++;
    return input[i] !== '(' && !input.startsWith('//', i) && !input.startsWith('/*', i);
  }
  if (input.startsWith('/>', i)) return true;
  if (input.startsWith('<const', pos) || input.startsWith('extends', i)) return false;
  // A damaged tag can end in trivia, including a line comment.
  return i === input.length || /[A-Za-z_${]/.test(input[i]);
};

export const skim = (input: string, jsx: boolean, typescript: boolean, last: number, start = 0) => {
  const ranges: number[] = [];
  // Each JSX element or interpolation saves the mode to resume. Within
  // expressions, distinguish parentheses from braces even on broken input.
  const stack: Mode[] = [];

  const tsx = jsx && typescript;
  let checkedBraces = false;
  let mode: Mode = Mode.Code;
  let i = start;
  let end = -1;
  let checkJsx = false;
  let annexClose = input.indexOf('-->', start);
  let pairEnd = -1;
  while (i <= last) {
    const hop: RegExp = mode === Mode.Code && (tsx || stack.length) ? NESTED : HOPS[mode];
    hop.lastIndex = i;
    if (!hop.test(input) || hop.lastIndex - 1 > last) break;
    const pos = hop.lastIndex - 1;
    const c = input.charCodeAt(pos);
    const next = input.charCodeAt(pos + 1);
    if (mode === Mode.Code) {
      // Only Annex B markers in code matter. Never repeat a failed search.
      if (annexClose >= 0 && annexClose < i) annexClose = input.indexOf('-->', i);
      if (annexClose >= 0 && annexClose <= pos) return;
      if (c === Char.Backslash) return; // An identifier escape may consume a marker.
      if (c === Char.DoubleQuote || c === Char.SingleQuote) {
        i = stringEnd(input, pos + 1, c);
        if (i < 0) return;
        continue;
      }
      if (c === Char.Slash) {
        if (next !== Char.Slash && next !== Char.Asterisk) {
          i = slashEnd(input, pos, ranges[ranges.length - 1] ?? start);
          if (i < 0) return;
          continue;
        }
        // Leave possible URL schemes and JSX text to filterComments.
        // Cache both searches so many block comments on one line stay linear.
        if (input.charCodeAt(pos - 1) === Char.Colon) return;
        if (jsx && pos > end) {
          end = lineEnd(input, pos);
          if (input.slice(pos, end).includes('</')) checkJsx = true;
        }
        if (next === Char.Slash) i = jsx ? end : lineEnd(input, pos);
        else {
          const close = input.indexOf('*/', pos + 2);
          if (close < 0) return;
          i = close + 2;
        }
        ranges.push(pos, i);
        continue;
      }
      if (c === Char.Backtick) mode = Mode.Template;
      else if (c === Char.LessThan) {
        if (input.startsWith('<!--', pos)) return;
        if (!jsx || next === Char.LessThan || next === Char.Equals) {
          i = pos + (next === Char.LessThan ? 2 : 1);
          continue;
        }
        const k = previous(input, pos - 1, ranges, start);
        if ((k === pos - 1 || /^ +$/.test(input.slice(k + 1, pos))) && comparison(input, k, start, ranges, pairEnd)) {
          // In Map<K, Set<V>> the comma is inside a closed type list,
          // so the following name cannot be a second binding.
          PAIR.lastIndex = pos;
          if (k === pos - 1 && ID_CODES[input.charCodeAt(k)] && PAIR.test(input)) pairEnd = PAIR.lastIndex;
          i = pos + 1;
          continue;
        }
        NOT_TAG.lastIndex = pos;
        if (NOT_TAG.test(input)) {
          i = pos + 1;
          continue;
        }
        const frame = stack[stack.length - 1];
        if (!tagStart(input, pos, k, start, ranges, tsx, frame)) return;
        // Only a tag directly inside a brace depends on distant declarations.
        if (tsx && !checkedBraces && (frame === Mode.Code || frame === Mode.Statement)) {
          if (uncertainBraces(input)) return;
          checkedBraces = true;
        }
        stack.push(mode);
        mode = Mode.Tag;
      } else if (c === Char.ParenOpen) stack.push(Mode.Paren);
      else if (c === Char.BraceOpen) {
        if (!tsx) stack.push(Mode.Code);
        else {
          const prev = previous(input, pos - 1, ranges, start);
          if (input[prev] === ':' || isIdPart(input.charCodeAt(prev))) stack.push(Mode.PossibleType);
          else stack.push(input[prev] === ')' || input.endsWith('=>', prev + 1) ? Mode.Statement : Mode.Code);
        }
      } else if (c === Char.ParenClose) {
        if (stack.length && stack.pop() !== Mode.Paren) return;
      } else {
        mode = stack.pop() ?? Mode.Code;
        if (mode === Mode.Paren) return;
        if (mode === Mode.Statement || mode === Mode.PossibleType) mode = Mode.Code;
      }
    } else if (mode === Mode.Template) {
      if (c === Char.Backslash) {
        i = pos + 2;
        continue;
      }
      if (c === Char.Backtick) mode = Mode.Code;
      else if (next === Char.BraceOpen) {
        stack.push(mode);
        mode = Mode.Code;
        i = pos + 2;
        continue;
      }
    } else if (c === Char.BraceOpen) {
      stack.push(mode);
      mode = Mode.Code;
    } else if (mode === Mode.Children) {
      if (next === Char.Slash) {
        CLOSE.lastIndex = pos;
        if (!CLOSE.test(input)) return;
        mode = stack.pop() as Mode;
        i = CLOSE.lastIndex;
        continue;
      }
      if (next !== Char.GreaterThan && !ID_CODES[next]) return;
      stack.push(mode);
      mode = Mode.Tag;
    } else if (c === Char.DoubleQuote || c === Char.SingleQuote) {
      i = input.indexOf(input[pos], pos + 1) + 1;
      if (!i) return;
      continue;
    } else if (c === Char.LessThan && ID_CODES[input.charCodeAt(pos - 1)]) {
      TYPE_ARGUMENT.lastIndex = pos;
      if (!TYPE_ARGUMENT.test(input)) return;
      i = TYPE_ARGUMENT.lastIndex;
      continue;
    } else if (c === Char.Slash && next === Char.Slash) {
      // Only block comments in tags need tagComments metadata.
      if (input[pos - 1] === ':') return;
      i = lineEnd(input, pos);
      if (input.slice(pos, i).includes('</')) checkJsx = true;
      ranges.push(pos, i);
      continue;
    } else if (c === Char.GreaterThan) mode = Mode.Children;
    else if (c === Char.Slash && next === Char.GreaterThan) {
      mode = stack.pop() as Mode;
      i = pos + 2;
      continue;
    } else return; // Block comments, attribute elements and complex types.
    i = pos + 1;
  }
  // A closing tag later on a comment line can make the filter keep a range.
  // In that case the full pass must also supply the original candidates.
  const count = ranges.length;
  if (checkJsx) filterComments(input, ranges, [], true);
  return ranges.length === count ? ranges : undefined;
};
