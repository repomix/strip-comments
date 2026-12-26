import { readdirSync } from 'node:fs';
import { join } from 'node:path';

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
  return files.sort();
}
