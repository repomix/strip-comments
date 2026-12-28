// Labels inside compound commands can change cmd.exe's control flow.
// Leave those, redirection, and continued commands alone.
export function scanBatch(input: string, offset: number, line: (start: number, end: number) => void) {
  // A script can read back its own labels or REM lines as help or data.
  // Check before reporting any ranges, since the reader can come last.
  if (/^\uFEFF?[ \t]*(?::[ \t]*<<|@?rem[ \t]+=|::\[Bat To Exe Converter\])/i.test(input)) return;
  const self = /%(?:~(?:f|dpnx)?)?0/i;
  if (self.test(input)) {
    for (const row of input.split(/[\r\n]/)) {
      if (!self.test(row)) continue;
      if (/\b(?:findstr|find|more)\b/i.test(row)) return;
      if (!/\bfor[ \t]+\/f\b/i.test(row)) continue;
      const source = /\bin[ \t]*\([ \t]*("?)%(?:~(?:f|dpnx)?)?0\1[ \t]*\)/i.exec(row);
      if (source && (!source[1] || /\busebackq\b/i.test(row.slice(0, source.index)))) return;
    }
  }
  let depth = 0;
  let continued = false;
  const rows = /([^\r\n]*)(?:\r\n?|\n|$)/g;
  rows.lastIndex = offset;
  while (rows.lastIndex < input.length) {
    const start = rows.lastIndex;
    const match = rows.exec(input);
    if (!match) break;
    const row = match[1];
    const marker = /^[ \t\uFEFF]*(@?(?:rem(?=[ \t]|$)|::))/i.exec(row);
    const next = row.endsWith('^');
    if (
      !continued &&
      !next &&
      marker &&
      !/[&|<>]/.test(row) &&
      (!depth || (!marker[1].includes(':') && !/[()]/.test(row)))
    ) {
      line(start + marker[0].length - marker[1].length, start + row.length);
    } else {
      let quoted = false;
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === '"') quoted = !quoted;
        else if (!quoted && c === '^') i++;
        else if (!quoted && c === '(') depth++;
        else if (!quoted && c === ')' && depth) depth--;
      }
    }
    continued = next;
  }
}
