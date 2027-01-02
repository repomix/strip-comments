const pairs: Record<string, string> = { '(': ')', '[': ']', '{': '}', '<': '>' };
const double = /["\\\n]|#(?=[{@$])/g;
const single = /['\\\n]/g;
const bodyText = /[\\\n]|#(?=[{@$])/g;
const globalChar = /[\w!@~&`'+=\\/,;.<$>*?:"-]/;
const patternFlags = /[imounsex]+/y;

export interface Literal {
  open: string;
  close: string;
  interpolate: boolean;
  pattern: boolean;
  depth: number;
  braces: number;
  heredoc?: 'plain' | 'indent';
  resume?: Literal;
}

export function literal(open: string, interpolate: boolean, pattern = false): Literal {
  return { open, close: pairs[open] || open, interpolate, pattern, depth: 1, braces: 0 };
}

// Bodies follow the physical line in opener order. A newline inside a
// string can start them too, e.g. after an opener inside interpolation.
export function startBodies(pending: Literal[], resume?: Literal) {
  while (pending.length) {
    const body = pending.pop() as Literal;
    body.resume = resume;
    resume = body;
  }
  return resume;
}

function terminator(input: string, start: number, text: Literal) {
  if (text.heredoc === 'indent') {
    while (input[start] === ' ' || input[start] === '\t') start++;
  }
  if (!input.startsWith(text.close, start)) return -1;
  const end = start + text.close.length;
  if (end === input.length) return end;
  if (input[end] === '\n') return end + 1;
  return input[end] === '\r' && input[end + 1] === '\n' ? end + 2 : -1;
}

// Stop before a newline or interpolation, or just past the closing delimiter.
export function readLiteral(input: string, i: number, text: Literal) {
  const { open, close, heredoc } = text;
  if (heredoc && input[i - 1] === '\n') {
    const end = terminator(input, i, text);
    if (end >= 0) {
      text.depth = 0;
      return end;
    }
  }
  const quote = heredoc ? bodyText : open === '"' ? double : open === "'" && !text.interpolate ? single : undefined;
  while (i < input.length) {
    if (quote) {
      quote.lastIndex = i;
      if (!quote.test(input)) return input.length;
      i = quote.lastIndex - 1;
    }
    const c = input[i];
    if (c === '\n') break;
    if (!heredoc && c === close[0] && input.startsWith(close, i)) {
      i += close.length;
      if (--text.depth) continue;
      if (!text.pattern) return i;
      patternFlags.lastIndex = i;
      const end = patternFlags.test(input) ? patternFlags.lastIndex : i;
      // An unknown flag may be part of a path following division in a fragment.
      // Don't resume inside that path and expose an interpolation as a comment.
      if (end < input.length && /[a-zA-Z]/.test(input[end])) return input.length;
      return end;
    }
    if (c === '\\' && input[i + 1] !== '\n') i++;
    else if (c === open) text.depth++;
    else if (c === '#' && text.interpolate) {
      if (input[i + 1] === '{') break;
      // A shorthand interpolation can include the delimiter, e.g. %!#$!!.
      if (input[i + 1] === '$' && globalChar.test(input[i + 2])) i += 2;
      else if (input[i + 1] === '@' && /[a-zA-Z_@]/.test(input[i + 2])) i += input[i + 2] === '@' ? 2 : 1;
    }
    i++;
  }
  return i;
}
