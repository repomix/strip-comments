import type { StripOptions } from '../../index.js';
import { Kind } from '../../src/lib/regex/comments.ts';
import { profile } from '../../src/lib/regex/profile.ts';
import { tokenize } from '../../src/lib/regex/tokens.ts';
import { scannerRanges } from '../../src/lib/scanner/scan.ts';
import { sections } from '../../src/lib/sfc.ts';

type Comment = { type: 'line' | 'block'; start: number; end: number };

// Compare offsets as well as text. The same marker can occur in a literal and a comment.
export function comments(input: string, options: Pick<StripOptions, 'language' | 'jsx' | 'typescript'>): Comment[] {
  const result: Comment[] = [];
  const component = profile(options)?.sfc;
  const parts = component ? sections(input) : [[input, options] as const];
  let offset = 0;
  for (const [value, mode] of parts) {
    if (mode) {
      const regex = profile(mode);
      if (regex) {
        // Component markup has already been split around scripts and styles.
        const rules = component && mode.language === 'html' ? { ...regex, rawText: undefined } : regex;
        const tokens = tokenize(value, rules);
        for (let i = 0; i < tokens.length; i += 3) {
          const type = tokens[i] & Kind.Line ? 'line' : 'block';
          result.push({ type, start: offset + tokens[i + 1], end: offset + tokens[i + 2] });
        }
      } else {
        const { ranges } = scannerRanges(value, mode);
        for (let i = 0; i < ranges.length; i += 2) {
          const type = value[ranges[i] + 1] === '*' ? 'block' : 'line';
          result.push({ type, start: offset + ranges[i], end: offset + ranges[i + 1] });
        }
      }
    }
    offset += value.length;
  }
  return result;
}
