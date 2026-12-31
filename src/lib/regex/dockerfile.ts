import { Kind, mark, type Scan } from '../comments.js';
import { jinjaBlock } from './templates.js';

// BuildKit checks whole words, optionally prefixed by a file descriptor.
// A shift inside a word or a here-string (<<<) does not open a body.
const opener = /(?:^|[ \t])\d*<<(-?)([^< \t]*)(?=[ \t]|$)/g;
const shift = /[ \t]*(?:\d+(?=[ \t)]|$)|$)/y;
const delimiter = /^(["']?)([\w.-]+)\1$/;

export const scanDockerfile: Scan = (input, offset, found) => {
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
      if (pos === 0 || input[pos - 1] === '\n') {
        found.push(mark(Kind.Line, text[1]), pos + line.length - text.length, end);
      }
      continue;
    }
    if (text.startsWith('{#') && !pending.length && !line.includes('<<')) {
      jinjaBlock.lastIndex = pos;
      if (jinjaBlock.test(input)) {
        // Consume adjacent tags together to avoid rescanning the same line.
        do {
          start = jinjaBlock.lastIndex;
        } while (jinjaBlock.test(input));
        continue;
      }
    }
    if (!text) continue;
    opener.lastIndex = 0;
    for (let match = opener.exec(line); match; match = opener.exec(line)) {
      // Skip numeric shifts, but keep ambiguous input such as RUN cat << EOF.
      if (!match[1] && !match[2]) {
        shift.lastIndex = opener.lastIndex;
        if (shift.test(line)) continue;
      }
      // Leave the rest alone if the delimiter needs shell quote removal.
      const word = delimiter.exec(match[2]);
      if (!word) return;
      pending.push({ tag: word[2], tabs: !!match[1] });
    }
    let k = line.length;
    while (k && /[ \t]/.test(line[k - 1])) k--;
    const tail = line.slice(0, k);
    continued = tail.endsWith(continuation) && !tail.endsWith(continuation + continuation);
    // A delimiter split across physical lines cannot be read in isolation.
    if (continued && /(?:^|[ \t])\d*<$/.test(tail.slice(0, -1))) return;
  }
};
