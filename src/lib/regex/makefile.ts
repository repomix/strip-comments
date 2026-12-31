import { Kind, mark, type Scan } from '../comments.js';
import { jinjaBlock } from './templates.js';

// Recipes, define bodies and function arguments can contain shell code.
// Leave these regions verbatim, including any comments in them.
export const scanMakefile: Scan = (input, offset, found) => {
  const prefixes = new Set(['\t']);
  let defines = 0;
  for (let start = offset; start < input.length; ) {
    if (!defines && !prefixes.has(input[start])) {
      jinjaBlock.lastIndex = start;
      while (jinjaBlock.test(input)) start = jinjaBlock.lastIndex;
    }
    const pos = start;
    let end: number;
    // A backslash-newline is part of the logical line, even after a hash.
    do {
      const lf = input.indexOf('\n', start);
      end = lf === -1 ? input.length : lf;
      if (input[end - 1] === '\r') end--;
      let k = end;
      while (k > start && input[k - 1] === '\\') k--;
      start = lf === -1 ? input.length : lf + 1;
      if ((end - k) % 2 === 0) break;
    } while (start < input.length);
    if (prefixes.has(input[pos])) continue;
    const line = input.slice(pos, end);
    if (/^[ \t]*(?:(?:override|export|private)[ \t]+)*define[ \t]/.test(line)) defines++;
    if (defines) {
      if (/^[ \t]*endef\b/.test(line)) defines--;
      continue;
    }
    const assignment = /^[ \t]*(?:override[ \t]+)?\.RECIPEPREFIX[ \t]*([:?+!]*=)[ \t]*(.)?/.exec(line);
    if (assignment) {
      if (assignment[2] === '$' || assignment[2] === '\\') return;
      // Assignments can be conditional, so remember every possible prefix.
      // Older GNU make versions can use a space after an empty append.
      if (assignment[1] === '+=' || !assignment[2] || assignment[2] === '#') prefixes.add(' ');
      if (assignment[2]) prefixes.add(assignment[2]);
    }
    const stack: string[] = [];
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '$' && (line[i + 1] === '(' || line[i + 1] === '{')) stack.push(line[++i]);
      else if (stack.length) {
        const open = stack[stack.length - 1];
        if (c === open) stack.push(open);
        if (c === (open === '(' ? ')' : '}')) stack.pop();
      } else if (c === ';') {
        // May start an inline recipe.
        break;
      } else if (c === '#') {
        let k = i;
        while (k && line[k - 1] === '\\') k--;
        if ((i - k) % 2) continue;
        found.push(mark(Kind.Line, line[i + 1]), pos + i, end);
        break;
      }
    }
  }
};
