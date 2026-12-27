const space = (c: string) => c === ' ' || c === '\t';
const templateComment = /\{\{-?\s*\/\*/y;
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
    else if (c === close[0] && input[i + 1] === '}') return i;
  }
  return -1;
}

// The first non-blank line determines the body indentation unless the
// indicator gives it explicitly. Less indented hashes are YAML comments.
function skipBody(input: string, line: number, parent: number, width: number) {
  let indent = width ? Math.max(0, parent) + width : -1;
  while (line < input.length) {
    let i = line;
    while (input[i] === ' ') i++;
    // Template control lines can be flush left even inside an indented script.
    const action = input.startsWith('{{', i) || input.startsWith('{%', i);
    if (!action && input[i] !== '\r' && input[i] !== '\n') {
      if (i === line && /^(---|\.\.\.)(?:\s|$)/.test(input.slice(i, i + 4))) break;
      if (i - line <= parent || i - line < indent) break;
      if (indent < 0) indent = i - line;
    }
    const end = input.indexOf('\n', i);
    if (end < 0) return input.length;
    line = end + 1;
  }
  return line;
}

export function scanYaml(input: string, comment: (start: number, end: number) => void) {
  // A failed search rules out that closer for the rest of the input.
  const missing = new Set<string>();
  let flow = 0;
  for (let line = 0; line < input.length; ) {
    let i = line;
    while (space(input[i])) i++;
    // In "- run: |" the key starts at "run". In "- |" the dash is the parent.
    let key = i - line;
    let parent = key ? 0 : -1;
    let width = -1;
    let value = true;
    let afterAction = false;
    for (; i < input.length && input[i] !== '\n'; i++) {
      const c = input[i];
      if (space(c) || c === '\ufeff') continue;
      // A suffix like {{ .Name }}'s cannot open a multiline quoted scalar.
      const singleLine = afterAction;
      afterAction = false;
      if (c === '#' && (i === line || space(input[i - 1]) || input[i - 1] === '\ufeff')) {
        let end = i + 1;
        while (end < input.length && input[end] !== '\n' && input[end] !== '\r') end++;
        comment(i, end);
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
          const match = header.exec(input);
          if (match) {
            const digit = match[0].match(/[1-9]/);
            width = digit ? Number(digit[0]) : 0;
          }
        }
        value = false;
      }
    }
    line = width < 0 ? i + 1 : skipBody(input, i + 1, parent, width);
  }
}
