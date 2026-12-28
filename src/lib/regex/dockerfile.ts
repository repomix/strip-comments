// Accept simple delimiter words. If a word needs shell expansion or quote
// removal across segments, leave the remaining text alone.
const opener = /<<(-?)[ \t]*(["']?)([\w.-]+)\2(?=[ \t]|$)/y;

export function scanDockerfile(input: string, offset: number, comment: (start: number, end: number) => void) {
  let directives = offset === 0;
  let continuation = '\\';
  const pending: { tag: string; tabs: boolean }[] = [];
  let body = 0;
  let continued = false;
  for (let start = offset; start < input.length; ) {
    const lf = input.indexOf('\n', start);
    let end = lf === -1 ? input.length : lf;
    if (input[end - 1] === '\r') end--;
    const line = input.slice(start, end);
    const pos = start;
    start = lf === -1 ? input.length : lf + 1;
    if (body < pending.length && !continued) {
      const { tag, tabs } = pending[body];
      if ((tabs ? line.replace(/^\t+/, '') : line) === tag && ++body === pending.length) {
        body = 0;
        pending.length = 0;
      }
      continue;
    }
    const text = line.replace(/^[ \t\uFEFF]+/, '');
    if (directives && /^#[ \t]*(?:syntax|escape|check)[ \t]*=/i.test(text)) {
      if (/^#[ \t]*escape[ \t]*=[ \t]*`/i.test(text)) continuation = '`';
      continue;
    }
    directives = false;
    if (text.startsWith('#')) {
      comment(pos + line.length - text.length, end);
      continue;
    }
    if (!text) continue;
    for (let at = line.indexOf('<<'); at >= 0; at = line.indexOf('<<', opener.lastIndex)) {
      opener.lastIndex = at;
      const match = opener.exec(line);
      if (!match) return;
      pending.push({ tag: match[3], tabs: !!match[1] });
    }
    let k = line.length;
    while (k && /[ \t]/.test(line[k - 1])) k--;
    const tail = line.slice(0, k);
    continued = tail.endsWith(continuation) && !tail.endsWith(continuation + continuation);
    // A delimiter split across physical lines cannot be read in isolation.
    if (continued && tail.endsWith(`<${continuation}`)) return;
  }
}
