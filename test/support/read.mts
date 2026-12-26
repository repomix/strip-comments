import fs from 'node:fs';
import path from 'node:path';

export const read = (src: string) =>
  fs.readFileSync(path.join(import.meta.dirname, '..', src), 'utf-8').replace(/\r*\n/g, '\n');
