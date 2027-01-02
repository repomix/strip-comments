import type { Strings } from './strings.js';

// Apostrophes can extend an identifier like foldl' or call'', but not a path.
const path = /(?<=(?<!\/)\/[\w+.-]+)''/y;
const identifier = /(?<=[a-zA-Z_][\w-]*)'[\w'-]*/y;
// A bare URI may contain /* and apostrophes. Probe only at the colon.
const uri = /(?<=[a-zA-Z][a-zA-Z0-9+.-]*):[\w%/?:@&=+$,.!~*'-]+/y;
const expression = /#[^\r\n]*|\/\*[\s\S]*?(?:\*\/|$)|["'{}:]/g;
const quoted = /\\[\s\S]|\$\$|\$\{|"/g;
const indented = /''(?:['$]|\\[\s\S]?)?|\$\$|\$\{/g;

function read(input: string, pos: number) {
  const stack: RegExp[] = [];
  do {
    const mode = stack[stack.length - 1] ?? expression;
    mode.lastIndex = pos;
    const match = mode.exec(input);
    if (!match) return input.length;
    const token = match[0];
    pos = mode.lastIndex;
    if (mode !== expression) {
      // Escapes match as a whole, so only a bare delimiter can end the string.
      if (token === '${') stack.push(expression);
      else if (token === '"' || token === "''") stack.pop();
    } else if (token === '"') stack.push(quoted);
    else if (token === '{') stack.push(expression);
    else if (token === '}') stack.pop();
    else if (token === "'") {
      path.lastIndex = identifier.lastIndex = match.index;
      if (!path.test(input) && identifier.test(input)) pos = identifier.lastIndex;
      else if (input[pos] === "'") {
        pos++;
        stack.push(indented);
      } else if (!stack.length) return -1;
    } else if (token === ':') {
      uri.lastIndex = match.index;
      if (uri.test(input)) pos = uri.lastIndex;
      else if (!stack.length) return -1;
    }
  } while (stack.length);
  return pos;
}

export const nix: Strings = { '"': [read], "'": [read], ':': [read] };
