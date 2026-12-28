import type { Scan } from './profile';

const endLine = /[\r\n]/g;
const here = /@(["'])[ \t]*\r?\n/y;
const directive = /#requires\b/iy;

// Each $(...) suspends an expandable string until its matching parenthesis.
export const scanPowershell: Scan = (input, offset, comment) => {
  // PowerShell accepts typographic quotes as delimiters too. Keep offsets unchanged.
  input = input.replace(/[‘’‚‛]/g, "'").replace(/[“”„‟]/g, '"');
  const stack: number[] = [];
  let depth = 0;
  let quote = '';
  let boundary = true;
  for (let i = offset; i < input.length; ) {
    const c = input[i++];
    if (quote !== "'" && c === '$' && input[i] === '{') {
      while (++i < input.length && input[i] !== '}') if (input[i] === '`') i++;
      i++;
      boundary = false;
      continue;
    }
    if (quote) {
      if (c === quote) {
        if (input[i] === quote) i++;
        else quote = '';
      } else if (quote === '"') {
        if (c === '`') i++;
        else if (c === '$' && input[i] === '(') {
          i++;
          stack.push(depth++);
          quote = '';
          boundary = true;
        }
      }
      continue;
    }
    if (c === '`') {
      i++;
      boundary = false;
      continue;
    }
    if (boundary && c === '-' && input.startsWith('-%', i)) {
      endLine.lastIndex = i;
      i = endLine.exec(input)?.index ?? input.length;
      continue;
    }
    if (c === '@') {
      here.lastIndex = i - 1;
      const match = here.exec(input);
      if (match) {
        const end = input.indexOf(`\n${match[1]}@`, here.lastIndex - 1);
        if (end < 0) return;
        i = end + 3;
        boundary = false;
        continue;
      }
    }
    if (c === "'" || c === '"') quote = c;
    else if (c === '<' && input[i] === '#' && boundary) {
      const end = input.indexOf('#>', i + 1);
      if (end < 0) return;
      if (!stack.length) comment(i - 1, end + 2, i + 1, end);
      i = end + 2;
      boundary = true;
      continue;
    } else if (c === '#' && boundary) {
      endLine.lastIndex = i;
      const end = endLine.exec(input)?.index ?? input.length;
      directive.lastIndex = i - 1;
      if (input.startsWith('# SIG # Begin signature block', i - 1)) return;
      if (!stack.length && !directive.test(input)) comment(i - 1, end);
      i = end;
      continue;
    } else if (c === '(') depth++;
    else if (c === ')' && depth && --depth === stack[stack.length - 1]) {
      stack.pop();
      quote = '"';
    }
    boundary = /[\s;|(){}]/.test(c);
  }
};
