import type { StripOptions } from '../..';
import { Block, Node } from './Node';
import { emit } from './regex/emit';
import { profile } from './regex/profile';
import { buildTree } from './regex/tree';
import { parseScanner, stripScanner } from './scanner';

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
    if (ch === '>' && input[pos - 1] !== '=') return pos; // Svelte event handler arrows
    if (ch === '"' || ch === "'") {
      pos = input.indexOf(ch, pos + 1);
      if (pos < 0) break;
    }
  }
  return -1;
}

// A missing mode marks a tag to copy verbatim.
function* sections(input: string): Generator<[value: string, mode?: StripOptions]> {
  const start = /<!--|<(script|style|textarea)(?=[\s/>])/iy;
  const script = /<\/script\s*>/gi;
  const textarea = /<\/textarea\s*>/gi;
  const style = /<\/style\s*>/gi;
  let tagUntil = -1;
  let last = 0;
  for (let pos = input.indexOf('<'); pos >= 0; pos = input.indexOf('<', start.lastIndex)) {
    start.lastIndex = pos;
    const match = start.exec(input);
    if (!match) {
      start.lastIndex = pos + 1;
      continue;
    }
    if (!match[1]) {
      const end = input.indexOf('-->', start.lastIndex);
      if (end < 0) break; // Leave the rest to the HTML profile.
      start.lastIndex = end + 3;
      continue;
    }
    const name = match[1].toLowerCase();
    if (name === 'textarea') {
      if (match[1] !== name) continue;
      // Only inspect preceding markup when a textarea is actually found.
      // A quoted attribute may span several apparent tags.
      tagUntil = Math.max(last - 1, tagUntil);
      while (tagUntil < pos) {
        const tag = input.indexOf('<', tagUntil + 1);
        if (tag === pos) break;
        tagUntil = /[a-z]/i.test(input[tag + 1]) ? tagEnd(input, tag + 1) : tag;
        if (tagUntil < 0) tagUntil = input.length;
      }
      if (pos < tagUntil) continue;
    }
    const close = name === 'script' ? script : name === 'style' ? style : textarea;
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
    if (close === textarea) {
      yield [value];
    } else if (close === script) {
      const ts = lang === 'ts' || lang === 'typescript';
      yield [value, { language: 'js-scanner', jsx: !ts, typescript: ts || lang === 'tsx' }];
    } else {
      yield [value, { language: lang === 'scss' || lang === 'sass' ? 'sass' : lang === 'less' ? 'less' : 'css' }];
    }
    yield [tail[0]];
    last = start.lastIndex = close.lastIndex;
  }
  yield [input.slice(last), { language: 'html' }];
}

export function stripSfc(input: string, options: StripOptions) {
  let output = '';
  let removed = false;
  for (const [value, mode] of sections(input)) {
    if (!value || !mode || (mode.language === 'html' && !value.includes('<!--')) || (options.first && removed)) {
      output += value;
      continue;
    }
    const regex = mode.language === 'html' ? markup : profile(mode);
    const result = regex ? emit(value, regex, options) : stripScanner(value, { ...options, ...mode });
    removed = result !== value;
    output += result;
  }
  return output;
}

// Expose one flat root in source order. Re-scan on compile so JS separators
// and a new selection of comment kinds still apply across section boundaries.
export function parseSfc(input: string, options: StripOptions) {
  const root = new Block({ type: 'root' });
  for (const [value, mode] of sections(input)) {
    if (!value) continue;
    if (!mode) root.push(new Node({ type: 'text', value }));
    else {
      const regex = mode.language === 'html' ? markup : profile(mode);
      const tree = regex ? buildTree(value, regex, options) : parseScanner(value, { ...options, ...mode });
      for (const node of tree.nodes) root.push(node);
    }
  }
  return Object.assign(root, { compileScanner: (flags: StripOptions) => stripSfc(input, { ...options, ...flags }) });
}
