import type { Scan } from './profile';
import { skipJinjaBeforeControl } from './templates';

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
  let token = offset;
  for (let i = offset; i < input.length; ) {
    if (boundary) token = i;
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
      if (input.startsWith('\r\n', i)) i++;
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
        // A nested here-string in a subexpression may own this terminator.
        if (match[1] === '"') {
          const body = input.slice(here.lastIndex, end);
          if (body.includes('$(') && /@"[ \t]*\r?$/m.test(body)) return;
        }
        i = end + 3;
        boundary = false;
        continue;
      }
    }
    if (c === '{' && input[i] === '#') {
      const end = skipJinjaBeforeControl(input, i - 1);
      if (end !== -1) {
        i = end;
        boundary = true;
        continue;
      }
    }
    if (c === "'" || c === '"') quote = c;
    else if (c === '<' && input[i] === '#') {
      const end = input.indexOf('#>', i + 1);
      if (end < 0) return;
      if (boundary && !stack.length) comment(i - 1, end + 2, i + 1, end);
      i = end + 2;
      boundary = true;
      continue;
    } else if (c === '#' && (boundary || /[$\d]/.test(input[token]) || /['"\]=+\r\n]/.test(input[i - 2]))) {
      // A glued hash may start a comment in expression mode. Keep the
      // ambiguous tail, but do not let its apostrophes open a string.
      endLine.lastIndex = i;
      const end = endLine.exec(input)?.index ?? input.length;
      directive.lastIndex = i - 1;
      if (input.startsWith('# SIG # Begin signature block', i - 1)) return;
      if (boundary && !stack.length && !directive.test(input)) comment(i - 1, end);
      i = end;
      continue;
    } else if (c === '(') depth++;
    else if (c === ')' && depth && --depth === stack[stack.length - 1]) {
      stack.pop();
      quote = '"';
    }
    boundary = /[\s;|(){}&,]/.test(c);
  }
};
