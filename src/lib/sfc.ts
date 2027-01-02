import type { StripOptions } from '../../index.js';
import { markupReader, nextSection } from './regex/markup.js';
import { profile } from './regex/profile.js';
import { stripRegex } from './regex.js';
import { stripScanner } from './scanner.js';

// Read whole attributes so neither data-lang nor text inside a value sets the language.
function language(attributes: string) {
  const attribute = /([^\s=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  for (let match = attribute.exec(attributes); match; match = attribute.exec(attributes)) {
    if (match[1].toLowerCase() === 'lang') return (match[2] ?? match[3] ?? match[4])?.trim().toLowerCase();
  }
}

// A missing mode marks a tag to copy verbatim.
export function* sections(input: string, languageName = 'vue'): Generator<[value: string, mode?: StripOptions]> {
  const component = languageName.toLowerCase() === 'svelte' ? 'svelte' : 'vue';
  const markup = { language: component };
  const script = /<\/script\s*>/gi;
  const style = /<\/style\s*>/gi;
  // Failed delimiter searches apply to later sections of this input only.
  const reader = markupReader(input, component);
  let last = 0;
  let pos = 0;
  while (pos < input.length) {
    const section = nextSection(reader, pos);
    if (!section) break;
    const { start, end, attr, key } = section;
    pos = end;
    if (input[end - 1] !== '>' || input[end - 2] === '/') continue;
    const close = key === 'script' ? script : style;
    // A failed search rules out every later opener of this kind.
    if (close.lastIndex === -1) continue;
    const firstClose = input.indexOf('</', end);
    if (firstClose < 0) break;
    close.lastIndex = firstClose;
    const tail = close.exec(input);
    if (!tail) {
      close.lastIndex = -1;
      continue;
    }
    yield [input.slice(last, start), markup];
    yield [input.slice(start, end)];
    const value = input.slice(end, tail.index);
    const lang = language(input.slice(attr, end - 1));
    if (close === script) {
      const ts = lang === 'ts' || lang === 'typescript';
      yield [value, { language: 'javascript', jsx: !ts, typescript: ts || lang === 'tsx' }];
    } else {
      yield [value, { language: lang === 'scss' || lang === 'sass' || lang === 'less' ? lang : 'css' }];
    }
    yield [tail[0]];
    last = pos = close.lastIndex;
  }
  yield [input.slice(last), markup];
}

export function stripSfc(input: string, options: StripOptions) {
  if (!input.includes('//') && !input.includes('/*') && !input.includes('<!--')) return input;
  let output = '';
  let removed = false;
  let pos = 0;
  for (const [value, mode] of sections(input, options.language)) {
    const edges = { start: pos === 0, end: pos + value.length === input.length };
    pos += value.length;
    if (!value || !mode || (options.first && removed)) {
      output += value;
      continue;
    }
    const regex = profile(mode);
    const result = regex
      ? stripRegex(value, regex, options, edges)
      : stripScanner(value, { ...options, ...mode }, edges);
    removed = result !== value;
    output += result;
  }
  return output;
}
