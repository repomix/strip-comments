import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';

export type Source = { file: string; input: string };

// Include non-JS fixtures too. Malformed input is part of the compatibility contract.
export function corpus() {
  const files: string[] = [];
  function visit(dir: string, fixtures: boolean) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const file = join(dir, entry.name);
      if (entry.isDirectory()) visit(file, fixtures);
      else if (entry.isFile() && (fixtures || /\.[cm]?[jt]sx?$/.test(file))) files.push(file);
    }
  }
  visit(join(import.meta.dirname, '../fixtures'), true);
  visit(join(import.meta.dirname, '../../node_modules'), false);
  const docs = files.sort().map((file) => ({ file, input: readFileSync(file, 'utf8') }));

  // Seven documents used to come from a removed dev dependency. Keep them
  // as inert text in the same order for seeded mutations and excerpt rotation.
  const archive = readFileSync(new URL('./sources.json.gz', import.meta.url));
  const samples: { files: Source[] } = JSON.parse(gunzipSync(archive).toString());
  const release = join(import.meta.dirname, '../../node_modules/strip-comments-release/');
  const index = docs.findIndex(({ file }) => file.startsWith(release));
  if (index < 0 || samples.files.length !== 7) throw new Error('Incomplete scanner corpus');
  docs.splice(index, 0, ...samples.files);
  return docs;
}
