import type { Scan } from './profile';

const pairs: Record<string, string> = { '(': ')', '[': ']', '{': '}', '<': '>' };
const operator = /(?<![\w$@%&:-]|->)(?:q[qwxr]?|tr|[msy])\b(?!\s*(?:=>|\)))/y;
const heredoc = /<<(~?)(?:[ \t]*(["'`])([^\r\n]*?)\2|\\?(\w+))/y;
const pod = /=(?!cut\b)[a-zA-Z]\w*/y;
const cut = /^=cut\b[^\r\n]*/gm;
const data = /__(?:DATA|END)__\b/y;
// Commas and semicolons can also delimit matches, e.g. $x =~ m,^#,.
const separator = /\s*[,;](?![/^])/y;
const keyEnd = /\s*}/y;
const format = /format(?:[ \t]+[\w:]+)?[ \t]*=[ \t]*(?:#[^\r\n]*)?\r?\n/y;
const formatEnd = /^\.[ \t]*\r?$/gm;
const word = /[a-zA-Z_]\w*/y;
const takesPattern =
  /^(?:split|scalar|return|and|or|xor|not|if|elsif|unless|while|until|for|foreach|print|say|x|eq|ne|lt|le|gt|ge|cmp)$/;
const spacedHash = /\s+#/y;
const flags = /[a-z]+/y;
// A slash after a number or variable is division or defined-or.
const operand =
  /(?:[$@%](?:::)?\w+(?:::\w+)*|\$(?:\^[A-Z]|[.&])|->\w+|<(?:\$?\w+|[*/][^<>\s]*)>|\b(?:time\b|0x[\da-fA-F_]+|\d[\d_]*(?:[eE][+-]?\d+)?))/y;
const barePattern = /\/(?:\\[^\r\n]|[^/\\\r\n])*(\/)?/y;
const newline = /[\r\n]/g;

function quoted(input: string, i: number, open: string, pattern = false) {
  const start = i;
  const close = pairs[open] || open;
  let depth = 1;
  while (i < input.length) {
    const c = input[i++];
    if (c === close) {
      if (!--depth) {
        // A possible array length inside interpolation makes the delimiter ambiguous.
        if (open !== "'" && i - 3 >= start && input[i - 2] === '#' && input[i - 3] === '$') return input.length;
        if (!pattern && i - 2 >= start && close === '#' && input[i - 2] === '$') return input.length;
        break;
      }
    } else if (c === '\\') i++;
    else if (c === open) depth++;
  }
  return i;
}

function literal(input: string, i: number, name: string, comment: Parameters<Scan>[2]) {
  while (i < input.length && /\s/.test(input[i])) i++;
  const open = input[i++];
  i = quoted(input, i, open, name === 's' || name === 'm' || name === 'qr');
  if (name === 's' || name === 'tr' || name === 'y') {
    let delimiter = open;
    if (pairs[open]) {
      // Whitespace between paired halves also permits intervening comments.
      while (i < input.length && /\s/.test(input[i])) {
        i++;
        if (input[i] === '#') {
          newline.lastIndex = i;
          const end = newline.exec(input)?.index ?? input.length;
          comment(i, end);
          i = end;
        }
      }
      delimiter = input[i++];
    }
    const end = quoted(input, i, delimiter);
    // An evaluated replacement can introduce a heredoc on the following lines.
    if (name === 's' && /(?<![)\]\w])<</.test(input.slice(i, end))) {
      flags.lastIndex = end;
      if (flags.exec(input)?.[0].includes('e')) return input.length;
    }
    return end;
  }
  return i;
}

function bodies(input: string, i: number, tags: RegExpExecArray[]) {
  for (const tag of tags) {
    while (i < input.length) {
      const end = input.indexOf('\n', i);
      if (end < 0) return input.length;
      const line = input.slice(i, end - (input[end - 1] === '\r' ? 1 : 0));
      i = end + 1;
      if ((tag[1] ? line.replace(/^[ \t]*/, '') : line) === (tag[3] ?? tag[4])) break;
    }
  }
  return i;
}

export const scanPerl: Scan = (input, offset, comment) => {
  const tags: RegExpExecArray[] = [];
  let prev = '';
  let afterEnd = false;
  const listBlocks: boolean[] = [];
  let noCloseBefore = 0;
  for (let i = offset; i < input.length; ) {
    const c = input[i];
    if (c === '\n' && tags.length) {
      i = bodies(input, i + 1, tags);
      tags.length = 0;
      continue;
    }
    if (/\s/.test(c)) {
      if (c === '\n' && prev === '}') prev = 'word';
      i++;
      continue;
    }
    if (c === '=' && (!i || input[i - 1] === '\n')) {
      pod.lastIndex = i;
      if (pod.test(input)) {
        cut.lastIndex = pod.lastIndex;
        const end = cut.exec(input);
        if (!end) {
          comment(i, input.length, pod.lastIndex, input.length);
          return;
        }
        comment(i, cut.lastIndex, pod.lastIndex, end.index);
        i = cut.lastIndex;
        continue;
      }
    }
    // __END__ can still introduce POD. Everything else is opaque.
    if (afterEnd) {
      const next = input.indexOf('\n', i);
      if (next < 0) return;
      i = next + 1;
      continue;
    }
    if (c === '_' && (!i || !/[\w$@%]/.test(input[i - 1]))) {
      data.lastIndex = i;
      if (data.test(input)) {
        if (input.startsWith('__DATA__', i)) return;
        afterEnd = true;
        i = data.lastIndex;
        continue;
      }
    }
    if (c === '#') {
      newline.lastIndex = i;
      const end = newline.exec(input)?.index ?? input.length;
      comment(i, end);
      i = end;
      continue;
    }
    if (c === 'f' && prev !== '>' && prev !== ':') {
      format.lastIndex = i;
      if (format.test(input)) {
        formatEnd.lastIndex = format.lastIndex;
        if (!formatEnd.test(input)) return;
        i = formatEnd.lastIndex;
        prev = ';';
        continue;
      }
    }
    if (input.startsWith('++', i) || input.startsWith('--', i)) {
      prev = ')';
      i += 2;
      continue;
    }
    if (c === '{') listBlocks.push(prev === 'list');
    if (c === '}' && listBlocks.pop()) {
      prev = '=';
      i++;
      continue;
    }
    operand.lastIndex = i;
    if (operand.test(input)) {
      i = operand.lastIndex;
      prev = ')';
      continue;
    }
    // In $$ref the second dollar starts the operand. Leave its name to the
    // operand rule, including package names and braced references.
    if (c === '$' && input[i + 1] === '$' && /[\w{$:]/.test(input[i + 2] ?? '')) {
      i++;
      continue;
    }
    // Special variables include $#array, $/ and the post-match variable $'.
    if (c === '$' && /[!#$%&'()*+,\-./:;<=>?@[\\\]^`|~"]/.test(input[i + 1])) {
      i += 2;
    } else if (c === '<' && input[i + 1] === '<') {
      // A numeric shift after a value must not enqueue a heredoc body.
      if ((/[)\]}]/.test(prev) || input.startsWith('$$', i - 2)) && /\d/.test(input[i + 2])) {
        prev = '<';
        i += 2;
        continue;
      }
      heredoc.lastIndex = i;
      const tag = heredoc.exec(input);
      if (!tag) {
        i += 2;
        prev = '<';
        continue;
      }
      tags.push(tag);
      i = heredoc.lastIndex;
    } else if (c === "'" || c === '"' || c === '`') {
      i = quoted(input, i + 1, c);
    } else if (c === '/' && input[i + 1] === '/' && /[)\]}]/.test(prev)) {
      i += 2;
      prev = '=';
      continue;
    } else if (c === '/' && prev === 'word') {
      // Never pair a possible division with a slash on a later line.
      // Remember failed probes so a run of escaped slashes stays linear.
      barePattern.lastIndex = i;
      if (i < noCloseBefore || /\s/.test(input[i + 1]) || !barePattern.exec(input)?.[1]) {
        noCloseBefore = Math.max(noCloseBefore, barePattern.lastIndex);
        prev = '/';
        i++;
        continue;
      }
      i = barePattern.lastIndex;
    } else if (c === '/' && (!/[)\]}]/.test(prev) || (prev === '}' && input[i + 1] === '#'))) {
      i = quoted(input, i + 1, c);
    } else {
      operator.lastIndex = i;
      const op = operator.exec(input);
      keyEnd.lastIndex = operator.lastIndex;
      separator.lastIndex = operator.lastIndex;
      if (
        op &&
        prev !== 'sub' &&
        !(prev === '{' && keyEnd.test(input)) &&
        (!prev || /[~;{]/.test(prev) || !separator.test(input))
      ) {
        spacedHash.lastIndex = operator.lastIndex;
        if (spacedHash.test(input)) return;
        i = literal(input, operator.lastIndex, op[0], comment);
      } else {
        word.lastIndex = i;
        const name = word.exec(input);
        if (name) {
          if (/^(?:map|grep|sort)$/.test(name[0])) prev = 'list';
          else if (name[0] === 'sub') prev = 'sub';
          else prev = takesPattern.test(name[0]) ? '=' : 'word';
          i = word.lastIndex;
        } else {
          prev = c;
          i++;
        }
        continue;
      }
    }
    flags.lastIndex = i;
    if (flags.test(input)) i = flags.lastIndex;
    prev = ')';
  }
};
