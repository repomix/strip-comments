import type { Strings } from './strings.js';
import { jinjaComment } from './templates.js';

// A Jinja comment must not cross an assignment, string or heredoc in an ordinary object.
const templates = [
  /\{%(?:(?!\{%)[^\r\n])*?%\}/y,
  jinjaComment,
  /(?<=^[ \t]*)\{#(?:(?!\{#|#\})[^\r\n])*?\r?\n(?:(?!\{#|#\})[^"=<])*?#\}(?=[ \t]*(?:$|#|\/\/))/my,
  /\{\{(?:-[ \t]+)?\/\*(?:(?!\{\{|\*\/)[\s\S])*?\*\/(?:[ \t]+-)?\}\}/y,
];

// Read complete ERB output tags before treating their Ruby quotes as the end of the value.
const openQuote = /"(?:(?:(?!<%=|[$%]\{)[^"\r\n])*?<%=(?:(?!<%=|%>|[$%]\{)[^\r\n])*?%>(?=[^<"\r\n]*[<"]))*/y;
const openHeredoc = /<<-?([^\s<]+)[ \t]*(?=\r?\n)/y;
const expression = /(?:#|\/\/)[^\r\n]*|\/\*[\s\S]*?(?:\*\/|$)|["{}<]/g;
const quoted = /\\[\s\S]|(?:\$\$|%%|[$%])\{|"/g;
const heredoc = /(?:\$\$|%%|[$%])\{|\n/g;

// Each frame is a quoted string, a heredoc label or an expression ending at }.
function read(input: string, pos: number) {
  const stack: (RegExp | string)[] = [];
  do {
    const frame = stack[stack.length - 1] ?? expression;
    const pattern = typeof frame === 'string' ? heredoc : frame;
    pattern.lastIndex = pos;
    const match = pattern.exec(input);
    if (!match) return input.length;
    const token = match[0];
    pos = pattern.lastIndex;
    if (frame === expression) {
      if (token === '"') {
        openQuote.lastIndex = match.index;
        openQuote.test(input);
        pos = openQuote.lastIndex;
        stack.push(quoted);
      } else if (token === '<') {
        openHeredoc.lastIndex = match.index;
        const start = openHeredoc.exec(input);
        if (start) {
          stack.push(start[1]);
          pos = openHeredoc.lastIndex;
        } else if (!stack.length) return -1;
      } else if (token === '{') {
        const tag = templates.find((rule) => {
          rule.lastIndex = match.index;
          return rule.test(input);
        });
        if (tag) pos = tag.lastIndex;
        else if (stack.length) stack.push(expression);
        else return -1;
      } else if (token === '}') stack.pop();
    } else if (token === '${' || token === '%{') stack.push(expression);
    else if (token === '"') stack.pop();
    else if (token === '\n') {
      const lf = input.indexOf('\n', pos);
      const end = lf < 0 ? input.length : lf;
      if (input.slice(pos, end).trim() === frame) {
        stack.pop();
        pos = end;
      }
    }
  } while (stack.length);
  return pos;
}

export const hcl: Strings = { '"': [read], '<': [read], '{': [read] };
