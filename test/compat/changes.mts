import { readFileSync } from 'node:fs';
import type release from 'strip-comments-release';
import { type Method, profiles, scannerLanguages } from './results.mts';

export type Example = { input: string; method: Method; options: release.StripOptions; release: string; head: string };
type Change = { reason: string; count: number; sha256: string; examples: Example[] };

export function profile(language = 'default') {
  if (language === 'default' || scannerLanguages.includes(language)) return 'javascript';
  for (const [name, aliases] of Object.entries(profiles)) {
    if (aliases.some((alias) => alias === language)) return name;
  }
  return language;
}

export function readChanges() {
  const file = new URL('./release-changes.json', import.meta.url);
  const sections: Record<string, Record<string, Change>> = JSON.parse(readFileSync(file, 'utf8'));
  const pending = new Map<string, Change>();
  const recorded = new Set<string>();
  for (const [section, rows] of Object.entries(sections)) {
    if (!['intended improvements', 'known tradeoffs'].includes(section)) throw new Error('Unknown section: ' + section);
    for (const [key, row] of Object.entries(rows)) {
      if (pending.has(key) || !row.reason.trim()) throw new Error('Duplicate or unexplained change: ' + key);
      pending.set(key, row);
      // Groups begin with a language, optionally followed by JSX and TypeScript flags.
      recorded.add(profile(key.split(' ')[0]));
    }
  }
  return { pending, recorded };
}
