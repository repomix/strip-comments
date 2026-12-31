import { Kind, type Scan } from '../comments.js';

const space = (c: string) => c === ' ' || c === '\t';
// An unmatched apostrophe is literal. Escaped apostrophes cannot restart
// a failed search, so each run is scanned at most twice.
const actionString = /(?<![\\\w])'(?:[^'\\\r\n]|\\[^\r\n])*'/y;
const templateComment = /\{\{-?\s*\/\*/y;
// Plain text can still contain a comment, a template action or a mapping separator.
const plainSpecial = /[\n#{<:]/g;
const header = /[|>](?:[+-]?[1-9]?|[1-9][+-])(?=[ \t]*(?:#|\r?\n|$))/y;

function quoted(input: string, start: number, singleLine: boolean) {
  let i = start;
  const quote = input[i];
  while (++i < input.length) {
    if (singleLine && (input[i] === '\n' || input[i] === '\r')) return start;
    if (quote === '"' && input[i] === '\\') {
      if (singleLine && (input[i + 1] === '\n' || input[i + 1] === '\r')) return start;
      i++;
    } else if (input[i] === quote) {
      if (quote === "'" && input[i + 1] === "'") i++;
      else return i;
    }
  }
  return singleLine ? start : i;
}

// A literal closer in a template string is part of its value, e.g. {{ "}}" }}.
function actionEnd(input: string, i: number, close: string) {
  if (close === '#}') return input.indexOf(close, i);
  let quote = '';
  for (; i < input.length; i++) {
    const c = input[i];
    if (quote) {
      if (c === quote) quote = '';
      else if (c === '\\' && quote !== '`') i++;
    } else if (c === '"' || c === '`' || (c === "'" && close === '%}')) quote = c;
    else if (c === "'") {
      actionString.lastIndex = i;
      if (actionString.test(input)) i = actionString.lastIndex - 1;
    } else if (c === close[0] && input[i + 1] === '}') return i;
  }
  return -1;
}

// Templates can change the apparent indentation. Keep everything deeper
// than the parent, even with an explicit indentation indicator.
function skipBody(input: string, line: number, parent: number) {
  let root = parent < 0;
  while (line < input.length) {
    let i = line;
    while (input[i] === ' ') i++;
    // Template control lines can be flush left even inside an indented script.
    const action = input[i] === '{' && '{%#'.includes(input[i + 1]);
    if (action && input[i + 1] === '#') {
      i = input.indexOf('#}', i + 2);
      if (i < 0) return input.length;
    }
    if (!action && input[i] !== '\r' && input[i] !== '\n') {
      if (i === line && /^(---|\.\.\.)(?:\s|$)/.test(input.slice(i, i + 4))) break;
      if (i - line <= parent) break;
      // Root scalars may start at column zero.
      if (root && i > line) parent = 0;
      root = false;
    }
    const end = input.indexOf('\n', i);
    if (end < 0) return input.length;
    line = end + 1;
  }
  return line;
}

export const scanYaml: Scan = (input, offset, found) => {
  // A failed search rules out that closer for the rest of the input.
  const missing = new Set<string>();
  let flow = 0;
  let documentStart = true;
  for (let line = offset; line < input.length; ) {
    let i = line;
    while (space(input[i])) i++;
    // In "- run: |" the key starts at "run". In "- |" the dash is the parent.
    let key = i - line;
    let parent = key && !documentStart ? 0 : -1;
    if (input[i] !== '#' && input[i] !== '\n' && input[i] !== '\r') {
      documentStart = !key && input.startsWith('---', i);
    }
    let block = false;
    let value = true;
    let afterAction = false;
    for (; i < input.length && input[i] !== '\n'; i++) {
      if (!value && !flow) {
        plainSpecial.lastIndex = i;
        if (!plainSpecial.test(input)) return;
        i = plainSpecial.lastIndex - 1;
        if (input[i] === '\n') break;
      }
      const c = input[i];
      if (space(c) || c === '\ufeff') continue;
      // A suffix like {{ .Name }}'s cannot open a multiline quoted scalar.
      const singleLine = afterAction;
      afterAction = false;
      if (c === '#' && (i === line || space(input[i - 1]) || input[i - 1] === '\ufeff')) {
        let end = i + 1;
        while (end < input.length && input[end] !== '\n' && input[end] !== '\r') end++;
        found.push(Kind.Line, i, end);
        i = end - 1;
      } else if (c === '{' && '{%#'.includes(input[i + 1])) {
        // Treat Helm and Jinja actions as opaque, including their quotes.
        const close = input[i + 1] === '{' ? '}}' : `${input[i + 1]}}`;
        let from = i + 2;
        templateComment.lastIndex = i;
        if (!missing.has(close) && !missing.has('*/') && templateComment.test(input)) {
          const end = input.indexOf('*/', from);
          if (end < 0) missing.add('*/');
          else from = end + 2;
        }
        const end = missing.has(close) ? -1 : actionEnd(input, from, close);
        if (end < 0) {
          missing.add(close);
          value = false;
          i++;
        } else {
          i = end + 1;
          afterAction = true;
        }
      } else if (c === '<' && input[i + 1] === '%' && !missing.has('%>')) {
        // ERB ends at the first %>, even inside a Ruby string.
        const end = input.indexOf('%>', i + 2);
        if (end < 0) missing.add('%>');
        else i = end + 1;
        value = false;
      } else if (value && (c === '"' || c === "'")) {
        i = quoted(input, i, singleLine);
        value = false;
      } else if (value && input.startsWith('!<', i)) {
        // Verbatim tags may contain flow separators such as commas.
        i = input.indexOf('>', i + 2);
        if (i < 0) return;
      } else if (value && (c === '&' || c === '!')) {
        while (i + 1 < input.length && !/\s|[[\]{},]/.test(input[i + 1])) i++;
      } else if (value && input.startsWith('---', i) && space(input[i + 3])) {
        i += 2;
      } else if (value && (c === '-' || c === '?') && space(input[i + 1])) {
        parent = i - line;
        while (space(input[i + 1])) i++;
        key = i + 1 - line;
      } else if (c === ':' && (space(input[i + 1]) || flow > 0)) {
        parent = key;
        value = true;
      } else if (value && (c === '[' || c === '{')) {
        flow++;
      } else if (flow && (c === ']' || c === '}')) {
        flow--;
        value = false;
      } else if (flow && c === ',') {
        value = true;
      } else {
        if (value && (c === '|' || c === '>')) {
          header.lastIndex = i;
          block = header.test(input);
        }
        value = false;
      }
    }
    line = block ? skipBody(input, i + 1, parent) : i + 1;
  }
};
