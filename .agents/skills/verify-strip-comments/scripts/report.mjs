import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// A longer line can also lose text. Check whether the old characters still
// occur in order. This ranks changes for review, not for judging correctness.
function losesText(before, after) {
  let i = 0;
  for (const char of before) {
    i = after.indexOf(char, i);
    if (i === -1) return true;
    i += char.length;
  }
  return false;
}

function excerpt(line, start) {
  return (start ? '…' : '') + line.slice(start, start + 120) + (line.length > start + 120 ? '…' : '');
}

function example({ language, repo, file, release, head }) {
  const oldLines = release.split('\n');
  const newLines = head.split('\n');
  let first;
  for (let i = 0; i < Math.max(oldLines.length, newLines.length); i++) {
    if (oldLines[i] === newLines[i]) continue;
    const before = oldLines[i] ?? '';
    const after = newLines[i] ?? '';
    const loss = losesText(before, after) || newLines[i] === undefined;
    if (first && !loss) continue;
    let offset = 0;
    while (offset < before.length && before[offset] === after[offset]) offset++;
    const start = Math.max(0, offset - 60);
    const path = repo + '/' + file;
    const label = path.length > 180 ? repo + '/…' + file.slice(-120) : path;
    const text = [label + ':' + (i + 1), '- ' + excerpt(before, start), '+ ' + excerpt(after, start)].join('\n');
    first = { language, loss, text };
    if (loss) break;
  }
  return first;
}

export function report(run) {
  const { version, summary } = JSON.parse(readFileSync(join(run, 'summary.json'), 'utf8'));
  const languages = new Map();
  let total = 0;
  for (const { language, files, changed } of summary) {
    languages.set(language, (languages.get(language) ?? 0) + changed);
    total += files;
  }
  const cases = join(run, 'cases');
  const paths = readdirSync(cases).sort();
  const count = (n, unit) => n.toLocaleString('en-US') + ' ' + unit + (n === 1 ? '' : 's');
  const header = `vs ${version} · ${count(total, 'file')} in ${count(languages.size, 'language')} · ${paths.length} changed`;
  if (!paths.length) return header;

  // Show losses first, then cover different languages before repeating one.
  const seen = new Set();
  const examples = paths.map((path) => {
    const item = example(JSON.parse(readFileSync(join(cases, path), 'utf8')));
    const key = item.language + ':' + item.loss;
    const repeat = seen.has(key);
    seen.add(key);
    return { ...item, repeat };
  });
  examples.sort((a, b) => b.loss - a.loss || a.repeat - b.repeat);
  const samples = examples.slice(0, 10).map(({ text }) => text);
  const counts = [...languages].filter(([, n]) => n).map(([name, n]) => name + ' ' + n);
  return [header, counts.join(', '), '', '- release', '+ head', '', samples.join('\n\n')].join('\n');
}
