import { AMBIGUOUS_WORDS, Char, ID_CODES, isIdPart, isLineTerminator, isSpace, isUnicodeSpace } from './chars';
import { filterComments } from './filter';

// Never guess. If a decision needs token history, give the entire file back
// to the full scanner. Nothing escapes this pass until all ranges are known.
// biome-ignore lint/suspicious/noConstEnum: Inline scanner constants like Char.
const enum Mode {
  Code,
  Template,
  Tag,
  Children,
  Paren,
}

// Global (not sticky): let the engine jump over ordinary code. Only an
// interpolation needs balanced groups to find the matching right brace.
const CODE = /["'`/<\\]/g;
const NESTED = /["'`/<{}()\\]/g;
const TEMPLATE = /[`\\$]/g;
const TAG = /["'{/><`]/g;
const CHILDREN = /[<{]/g;
const HOPS = [CODE, TEMPLATE, TAG, CHILDREN];
const CLOSE = /<\/[\w$.:-]*\s*>/y;
const NAME = /<[A-Za-z_$][\w$.:-]*(?=[\s>/])/y;
const EOL = /[\n\r\u2028\u2029]/g;
const REST = /["'`/\\\n\r]/g;
const NOT_TAG = /<\s*(?:[0-9]|[A-Za-z_$][\w$]*[,);(])/y;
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
  let newline = false;
  while (k >= start && isSpace(input.charCodeAt(k))) {
    if (isLineTerminator(input.charCodeAt(k))) newline = true;
    k--;
  }
  // Outside these expression openers, accept division only when a regex
  // cannot close on this line or escape the line break.
  if (k < start || !'(,=:[&|?;{'.includes(input[k])) {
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
      // The filter revisits a line-leading regex at subsequent comments.
      if (newline && input.slice(i + 1, lineEnd(input, i + 1)).includes('/')) return -1;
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

const tagStart = (input: string, pos: number, k: number, start: number, ranges: number[]) => {
  // JSX after a property named return or a regex flag is ambiguous.
  if (k >= start && !'(,=&|?[:{;'.includes(input[k]) && !input.startsWith('=>', k - 1)) {
    if (!input.startsWith('return', k - 5) || isIdPart(input.charCodeAt(k - 6))) return false;
    k = previous(input, k - 6, ranges, start);
    if (k >= start && './#'.includes(input[k])) return false;
  }
  if (input[pos + 1] === '>') return true;
  NAME.lastIndex = pos;
  if (!NAME.test(input)) return false;
  let i = NAME.lastIndex;
  while (/\s/.test(input[i])) i++;
  // Exclude type parameters, including generic arrows with trivia.
  if (input[i] === '>') {
    i++;
    while (/\s/.test(input[i])) i++;
    return input[i] !== '(' && !input.startsWith('//', i) && !input.startsWith('/*', i);
  }
  if (input.startsWith('/>', i)) return true;
  return !input.startsWith('<const', pos) && !input.startsWith('extends', i) && /[A-Za-z_${]/.test(input[i]);
};

export const skim = (input: string, jsx: boolean, typescript: boolean, last: number, start = 0) => {
  const ranges: number[] = [];
  // Each JSX element or interpolation saves the mode to resume. Within
  // expressions, distinguish parentheses from braces even on broken input.
  const stack: Mode[] = [];

  let mode: Mode = Mode.Code;
  let i = start;
  let end = -1;
  let checkJsx = false;
  let annexClose = input.indexOf('-->', start);
  let pairEnd = -1;
  while (i <= last) {
    const hop: RegExp = mode === Mode.Code && stack.length ? NESTED : HOPS[mode];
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
        // TSX member lists and type bodies can suppress JSX.
        if (typescript || !tagStart(input, pos, k, start, ranges)) return;
        stack.push(mode);
        mode = Mode.Tag;
      } else if (c === Char.ParenOpen) stack.push(Mode.Paren);
      else if (c === Char.BraceOpen) stack.push(Mode.Code);
      else if (c === Char.ParenClose) {
        if (stack.pop() !== Mode.Paren) return;
      } else {
        mode = stack.pop() as Mode;
        if (mode === Mode.Paren) return;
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
    } else if (c === Char.GreaterThan) mode = Mode.Children;
    else if (c === Char.Slash && next === Char.GreaterThan) {
      mode = stack.pop() as Mode;
      i = pos + 2;
      continue;
    } else return; // Tag comments, attribute elements and type arguments.
    i = pos + 1;
  }
  // A closing tag later on a comment line can make the filter keep a range.
  // In that case the full pass must also supply the original candidates.
  const count = ranges.length;
  if (checkJsx) filterComments(input, ranges, [], true);
  return ranges.length === count ? ranges : undefined;
};
