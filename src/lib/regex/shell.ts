interface Heredoc {
  tag: string;
  tabs: boolean;
  quoted: boolean;
}

const erbCommand = /<%=[ \t]*"[^"\\%$\r\n]*\$\(#\{(?:(?!<%=)[^\r\n])*?%>/y;
const patternQuote = /'[^'}]*'/y;
const word = /[\w./=,:@%+-]+/y;
const quotedText = /[^"`$\\]+/y;
const lineEnd = /[\r\n]/g;
const backtickEnd = /[\r\n`]/g;
const separators = ' \t\r\n;&|()<>';

// Apply quote removal to the entire delimiter word, including mixed forms like E"OF"-1.
function delimiter(input: string, i: number) {
  const tabs = input[i] === '-';
  if (tabs) i++;
  // The word may start after a line continuation.
  for (;;) {
    if (input[i] === ' ' || input[i] === '\t') i++;
    else if (input.startsWith('\\\n', i)) i += 2;
    else if (input.startsWith('\\\r\n', i)) i += 3;
    else break;
  }
  let tag = '';
  let quote = '';
  let quoted = false;
  while (i < input.length) {
    const c = input[i];
    if (!quote && separators.includes(c)) break;
    i++;
    if (c === '\\' && quote !== "'" && (input[i] === '\n' || input.startsWith('\r\n', i))) {
      i += input[i] === '\r' ? 2 : 1;
      continue;
    }
    if (c === '\\' || c === "'" || c === '"') quoted = true;
    if (!quote && c === '$' && (input[i] === '"' || input[i] === "'")) continue;
    if (!quote && (c === '"' || c === "'")) quote = c;
    else if (c === quote) quote = '';
    else if (c === '\\' && quote !== "'" && (!quote || '$`"\\'.includes(input[i]))) tag += input[i++];
    else tag += c;
  }
  return { tag, tabs, quoted, end: i };
}

function bodies(input: string, i: number, pending: Heredoc[]) {
  const crlf = input[i - 1] === '\r';
  for (const { tag, tabs, quoted } of pending) {
    let prefix = '';
    while (i < input.length) {
      let start = i + 1;
      i = input.indexOf('\n', start);
      if (i < 0) return input.length;
      if (tabs && !prefix) while (input[start] === '\t') start++;
      const end = crlf && input[i - 1] === '\r' ? i - 1 : i;
      // Only unquoted heredocs fold backslash-newline before testing the tag.
      let k = end;
      if (!quoted) while (k > start && input[k - 1] === '\\') k--;
      if ((end - k) % 2) {
        prefix += input.slice(start, end - 1);
        continue;
      }
      if (prefix.length + end - start === tag.length && prefix + input.slice(start, end) === tag) break;
      prefix = '';
    }
  }
  return i;
}

// Groups share the enclosing heredoc queue. Substitutions start at a new
// offset so an inner newline cannot consume the outer command's heredocs.
// Closing a frame leaves any unread heredocs in the queue for its parent.
interface Frame {
  open: string;
  first: number;
}

export function scanShell(input: string, offset: number, comment: (start: number, end: number) => void) {
  const pending: Heredoc[] = [];
  const stack: Frame[] = [{ open: '', first: 0 }];
  let boundary = true;
  let lastTestClose: number | undefined;
  let lastParenLine: number | undefined;
  for (let i = offset; i < input.length; i++) {
    const frame = stack[stack.length - 1];
    const { open } = frame;
    // A hash immediately after a word is literal. Inside double quotes only
    // escapes, substitutions and the closing quote need inspection.
    const plain = open === '"' ? quotedText : word;
    plain.lastIndex = i;
    if (plain.test(input)) {
      i = plain.lastIndex;
      boundary = false;
      if (i === input.length) break;
    }
    const c = input[i];
    const next = input[i + 1];
    if (c === '\\') {
      if (next === '\r' && input[i + 2] === '\n') i++;
      else if (next !== '\n') boundary = false;
      i++;
    } else if (c === '$' && (next === '(' || next === '{')) {
      const arithmetic = next === '(' && input[i + 2] === '(';
      stack.push({ first: pending.length, open: arithmetic ? '$((' : `$${next}` });
      i += arithmetic ? 2 : 1;
      boundary = true;
    } else if (c === '`' && open === '"') {
      // Backticks in double quotes reinterpret escapes before parsing the command.
      while (++i < input.length && input[i] !== '`') if (input[i] === '\\') i++;
    } else if (c === '`' || c === '"') {
      if (open === c) stack.pop();
      else stack.push({ first: pending.length, open: c });
      boundary = c === '`' && open !== c;
    } else if (open === '"') {
    } else if (open === '${' && c === "'" && stack[stack.length - 2].open === '"') {
      // In "${x:-it's}" the apostrophe can be literal. A pair can
      // protect a double quote in a pattern such as "${x#'a"b'}".
      patternQuote.lastIndex = i;
      if (patternQuote.test(input)) i = patternQuote.lastIndex - 1;
    } else if (c === "'" || (c === '$' && next === "'")) {
      const escapes = c === '$';
      if (escapes) i++;
      while (++i < input.length && input[i] !== "'") if (escapes && input[i] === '\\') i++;
      boundary = false;
    } else if (open === '${') {
      if (c === '}') stack.pop();
      boundary = false;
    } else if (open === '$((' || open === '((' || open === 'group') {
      if (c === '(') stack.push({ first: pending.length, open: 'group' });
      if (c === ')' && open === 'group') stack.pop();
      else if (c === ')' && next === ')') {
        stack.pop();
        i++;
        boundary = false;
      } else if (c === ')') {
        // A lone closing parenthesis rules out arithmetic: ((cmd) | wc).
        frame.open = open === '$((' ? '$(' : '(';
        boundary = false;
      }
    } else if (c === '#' && boundary) {
      const stop = open === '`' ? backtickEnd : lineEnd;
      stop.lastIndex = i + 1;
      const end = stop.test(input) ? stop.lastIndex - 1 : input.length;
      comment(i, end);
      i = end - 1;
    } else if (c === '[' && next === '[' && boundary && /\s/.test(input[i + 2])) {
      // An argument like echo [[ must not hide a following heredoc.
      lastTestClose ??= input.lastIndexOf(']]');
      if (i < lastTestClose) stack.push({ first: pending.length, open: '[[' });
      i++;
      boundary = false;
    } else if (open === '[[') {
      // Even ;# and &# can be part of a parenthesized regex or glob.
      if (c === ']' && next === ']' && boundary) {
        stack.pop();
        i++;
      }
      boundary = /\s/.test(c);
    } else if (c === '(') {
      const first = input[i - 1] === '<' || input[i - 1] === '>' ? pending.length : frame.first;
      if (next === '(') i++;
      stack.push({ first, open: next === '(' ? '((' : '(' });
      boundary = false;
    } else if (c === ')' && (open === '(' || open === '$(')) {
      stack.pop();
      boundary = false;
    } else if (c === '<' && next === '%' && input[i + 2] === '=') {
      // <%= can redirect stdin. A shell $(# comment needs a closing
      // parenthesis on a later line, unlike Ruby interpolation in ERB.
      lastParenLine ??= input.lastIndexOf('\n', input.lastIndexOf(')'));
      erbCommand.lastIndex = i;
      if (i > lastParenLine && erbCommand.test(input)) i = erbCommand.lastIndex - 1;
      boundary = false;
    } else if (c === '<' && next === '<') {
      if (input[i + 2] === '<') i += 2;
      else {
        const doc = delimiter(input, i + 2);
        pending.push(doc);
        i = doc.end - 1;
      }
      boundary = false;
    } else {
      if (c === '\n' && pending.length > frame.first) i = bodies(input, i, pending.splice(frame.first));
      // Adjacent hashes in regexes and extended globs are pattern text.
      boundary = ' \t\r\n;&'.includes(c);
    }
  }
}
