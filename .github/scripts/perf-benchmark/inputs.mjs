import { readFileSync } from 'node:fs';

// Snapshot the mix of constructs, independent of npm updates. Treat changes to
// these inputs (including the selected fixtures and sizes) as history breaks.
const scanner = (jsx, typescript) => ({ language: 'js-scanner', jsx, typescript });
const defaultJavaScript = 'JavaScript (default)';
export const cases = {
  JavaScript: scanner(true, false),
  [defaultJavaScript]: {},
  TypeScript: scanner(false, true),
  TSX: scanner(true, true),
  C: { language: 'c' },
  Python: { language: 'python' },
  Ruby: { language: 'ruby' },
  SQL: { language: 'sql' },
  Shell: { language: 'shell' },
  HTML: { language: 'html' },
  CSS: { language: 'css' },
  YAML: { language: 'yaml' },
};

export function inputFor(label) {
  // Give both JavaScript profiles the same corpus, fixtures and size.
  const name = label === defaultJavaScript ? 'JavaScript' : label;
  const read = (path) =>
    readFileSync(new URL(path, import.meta.url), 'utf8')
      .replaceAll('\r\n', '\n')
      .trim();
  const blocks = read(`corpus/${name.toLowerCase()}.txt`).split('\n\n');
  const fixture = (file) => read(`../../../test/fixtures/${file}`);
  if (cases[name].language === 'js-scanner') {
    if (name !== 'JavaScript') blocks.push(...read('corpus/javascript.txt').split('\n\n'));
    blocks.push(
      fixture('no-comment.js'),
      fixture('quoted-strings.js').replace('const foo', 'const config_ID'),
      fixture('strip-all.js'),
    );
  }
  if (name === 'HTML') blocks.push(fixture('html/multiline.html'), fixture('html/index.html'));

  // Vary block order and identifiers deterministically. Time one first call on
  // a large file, not a hot loop over the same tiny function.
  const parts = [];
  let seed = 42;
  let size = 0;
  const mib = cases[name].language === 'js-scanner' ? 2 : 3;
  while (size < mib * 1024 * 1024) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const block = blocks[Math.floor((seed / 2 ** 32) * blocks.length)].replaceAll('_ID', `_${parts.length}`);
    parts.push(block);
    size += block.length + 2;
  }
  return parts.join('\n\n');
}
