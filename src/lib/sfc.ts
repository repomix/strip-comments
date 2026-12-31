import type { StripOptions } from '../../index.js';
import { profile } from './regex/profile.js';
import { stripRegex } from './regex.js';
import { stripScanner } from './scanner.js';

// sections() already separates script and style. Keep the original markup rules
// even for self-closing tags or tags without a matching end.
const html = profile({ language: 'html' });
const markup = html && { ...html, rawText: undefined };

// Read whole attributes so neither data-lang nor text inside a value sets the language.
function language(attributes: string) {
  const attribute = /([^\s=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  for (let match = attribute.exec(attributes); match; match = attribute.exec(attributes)) {
    if (match[1].toLowerCase() === 'lang') return (match[2] ?? match[3] ?? match[4])?.trim().toLowerCase();
  }
}

// Consume each quoted value once, even if the opening tag never ends.
function tagEnd(input: string, pos: number) {
  for (; pos < input.length; pos++) {
    const ch = input[pos];
    if (ch === '>') return pos;
    if (ch === '"' || ch === "'") {
      pos = input.indexOf(ch, pos + 1);
      if (pos < 0) break;
    }
  }
  return -1;
}

// A missing mode marks a tag to copy verbatim.
export function* sections(input: string): Generator<[value: string, mode?: StripOptions]> {
  const start = /<!--|<(script|style)(?=[\s/>])/gi;
  const script = /<\/script\s*>/gi;
  const style = /<\/style\s*>/gi;
  let last = 0;
  for (let match = start.exec(input); match; match = start.exec(input)) {
    if (!match[1]) {
      const end = input.indexOf('-->', start.lastIndex);
      if (end < 0) break; // Leave the rest to the HTML profile.
      start.lastIndex = end + 3;
      continue;
    }
    const close = match[1].toLowerCase() === 'script' ? script : style;
    const attrStart = start.lastIndex;
    const end = tagEnd(input, attrStart);
    if (end < 0) break;
    start.lastIndex = end + 1;
    // A failed search rules out every later opener of this kind.
    if (input[end - 1] === '/' || close.lastIndex === -1) continue;
    close.lastIndex = end + 1;
    const tail = close.exec(input);
    if (!tail) {
      close.lastIndex = -1;
      continue;
    }
    yield [input.slice(last, match.index), { language: 'html' }];
    yield [input.slice(match.index, end + 1)];
    const value = input.slice(end + 1, tail.index);
    const lang = language(input.slice(attrStart, end));
    if (close === script) {
      const ts = lang === 'ts' || lang === 'typescript';
      yield [value, { language: 'javascript', jsx: !ts, typescript: ts || lang === 'tsx' }];
    } else {
      yield [value, { language: lang === 'scss' || lang === 'sass' || lang === 'less' ? lang : 'css' }];
    }
    yield [tail[0]];
    last = start.lastIndex = close.lastIndex;
  }
  yield [input.slice(last), { language: 'html' }];
}

export function stripSfc(input: string, options: StripOptions) {
  let output = '';
  let removed = false;
  let pos = 0;
  for (const [value, mode] of sections(input)) {
    const edges = { start: pos === 0, end: pos + value.length === input.length };
    pos += value.length;
    if (!value || !mode || (options.first && removed)) {
      output += value;
      continue;
    }
    const regex = mode.language === 'html' ? markup : profile(mode);
    const result = regex
      ? stripRegex(value, regex, options, edges)
      : stripScanner(value, { ...options, ...mode }, edges);
    removed = result !== value;
    output += result;
  }
  return output;
}
