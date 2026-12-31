import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export type Source = { file: string; input: string };
export type Corpus = { pinned: Source[]; changing: Source[] };

export function splitCorpus(): Corpus {
  const files: Corpus = { pinned: [], changing: [] };
  const modules = join(import.meta.dirname, '../../node_modules');
  const pinned = join(modules, 'scanner-corpus');

  // Sort each directory by name so path separators never affect the order
  // of excerpts and seeded mutations. Include non-JS fixtures too.
  function visit(dir: string, part: keyof Corpus | 'fixtures') {
    const entries = readdirSync(dir, { withFileTypes: true });
    entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    for (const entry of entries) {
      const file = join(dir, entry.name);
      if (part === 'fixtures' && entry.name.startsWith('.')) continue;
      if (entry.isDirectory()) {
        // Nested dependencies are separate packages, even under scanner-corpus.
        if (file === pinned) visit(file, 'pinned');
        else if (entry.name === 'node_modules') visit(file, 'changing');
        else visit(file, part);
      } else if (entry.isFile() && (part === 'fixtures' || /\.[cm]?[jt]sx?$/.test(file))) {
        const group = part === 'fixtures' ? 'pinned' : part;
        files[group].push({ file, input: readFileSync(file, 'utf8') });
      }
    }
  }
  visit(join(import.meta.dirname, '../fixtures'), 'fixtures');
  visit(modules, 'changing');
  return files;
}

export function corpus() {
  const { pinned, changing } = splitCorpus();
  return [...pinned, ...changing];
}
