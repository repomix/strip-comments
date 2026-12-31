import { Kind, mark, type Scan } from '../comments.js';

const expressionStart = /(?<=@\s*\([\w,~\s]*\)|\b(?:case|switch|if|elseif|while|return|disp))'/y;

// A quote touching an expression transposes it. Whitespace can start a new
// string in a matrix or command, even after a variable name.
export const scanMatlab: Scan = (input, offset, found) => {
  let depth = 0;
  let open = 0;
  const rows = /([^\r\n]*)(?:\r\n?|\n|$)/g;
  rows.lastIndex = offset;
  while (rows.lastIndex < input.length) {
    const start = rows.lastIndex;
    const match = rows.exec(input);
    if (!match) break;
    const row = match[1];
    if (row.startsWith('%!') && row[2] !== '!') continue; // Octave runs these as tests.
    const text = row.trim();
    if ((text === '%{' || text === '#{') && (!depth || input[open] === text[0])) {
      if (!depth++) open = start + row.indexOf(text);
    } else if (depth) {
      if (text.length === 2 && text[0] === input[open] && text[1] === '}' && !--depth && input[open] === '%') {
        const close = start + row.indexOf('%');
        found.push(Kind.Block, open, close + 2);
      }
    } else {
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === '#' || c === '`' || c === '!') break; // Octave comments or embedded prose
        if (c === '%' || row.startsWith('...', i)) {
          if (c === '.') i += 3;
          if (i < row.length) {
            const marker = row[i] === '%' ? i + 1 : i;
            found.push(mark(Kind.Line, row[marker]), start + i, start + row.length);
          }
          break;
        }
        expressionStart.lastIndex = i;
        if (c === "'" && i && /[\w.)\]}'"\u0080-\uffff]/.test(row[i - 1]) && !expressionStart.test(row)) continue;
        if (c === "'" || c === '"') {
          while (++i < row.length) {
            if (row[i] !== c) continue;
            // Octave can escape a quote with a backslash. MATLAB may end the string here.
            if (c === '"' && row[i - 1] === '\\') {
              i = row.length;
              break;
            }
            if (row[i + 1] !== c) break;
            i++;
          }
        }
      }
    }
  }
};
