import { Kind } from '../../comments.js';

const pairs: Record<string, string> = { '(': ')', '[': ']', '{': '}', '<': '>' };
const patternFlags = /[imounsex]+/y;

export interface Literal {
  open: string;
  close: string;
  interpolate: boolean;
  pattern: boolean;
  start: number;
  depth: number;
  braces: number;
  heredoc?: 'plain' | 'indent';
  resume?: Literal;
}

export function literal(open: string, interpolate: boolean, pattern = false, start = -1): Literal {
  return { open, close: pairs[open] || open, interpolate, pattern, start, depth: 1, braces: 0 };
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
  const lf = input.indexOf('\n', start);
  if (lf < 0) return input.length;
  const line = input.slice(start, input[lf - 1] === '\r' ? lf - 1 : lf);
  return (text.heredoc === 'indent' ? line.replace(/^[ \t]*/, '') : line) === text.close ? lf + 1 : -1;
}

// In 3.1.0 only these contexts kept the whole /x pattern. Elsewhere
// the first newline exposed its annotations. Never treat a character
// class, escaped hash or interpolation as an annotation.
const wholePattern =
  /(?<=(?:[=(,]|=>|=~)\s*|\+[ \t]+|:\s+)\/|(?<=(?<![\w@$.:])if[ \t]+)\/(?=\^)|(?<=\n[ \t]+)\/(?=[ \t]*\r?\n[ \t])/y;
const annotation = /#[^\r\n]*/g;
function annotations(input: string, start: number, end: number, found: number[]) {
  wholePattern.lastIndex = start;
  if (start < 0 || wholePattern.test(input)) return;
  const pattern = input.slice(start, end);
  const lf = pattern.indexOf('\n');
  if (lf < 0 || /\[|\\#|\(\?[#-]/.test(pattern)) return;
  annotation.lastIndex = lf + 1;
  for (const match of pattern.matchAll(annotation)) {
    const end = match.index + match[0].length;
    if (end < pattern.length) found.push(Kind.Line, start + match.index, start + end);
  }
}

// Stop before a newline or interpolation, or just past the closing delimiter.
export function readLiteral(input: string, i: number, text: Literal, found: number[]) {
  const { open, close, heredoc } = text;
  if (heredoc && input[i - 1] === '\n') {
    const end = terminator(input, i, text);
    if (end >= 0) {
      text.depth = 0;
      return end;
    }
  }
  while (i < input.length) {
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
      if (input.slice(i, end).includes('x')) annotations(input, text.start, i - 1, found);
      return end;
    }
    if (c === '\\' && input[i + 1] !== '\n') i++;
    else if (c === open) text.depth++;
    else if (c === '#' && text.interpolate) {
      if (input[i + 1] === '{') {
        text.start = -1;
        break;
      }
      if (input[i + 1] === '$' || input[i + 1] === '@') text.start = -1;
      if (input[i + 1] === '$' && /["'`/]/.test(input[i + 2])) i += 2;
    }
    i++;
  }
  return i;
}
