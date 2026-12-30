import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { compileFunction } from 'node:vm';
import { describe, expect, it } from 'vitest';

interface Entry {
  sha: string;
  title: string;
  url: string | null;
  reference: string;
  systems: Map<string, Map<string, { value: number; before: number; now: number; cpu?: string }>>;
}
interface Summary {
  systems: { name: string; average: number | null; slower: number; faster: number }[];
  changes: { name: string; direction: string; results: { system: string; since: Entry; always: boolean }[] }[];
}

const path = new URL('../../.github/scripts/perf-benchmark-history/index.html', import.meta.url);
// Browsers hash the script with these line endings, whatever the checkout has.
const html = readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? '';

// Without a document the script only defines its functions.
const page = compileFunction(
  `${script}\nreturn { parseData, splitByReference, averages, summarize, headline, movesOf, inPeriod, smooth, scaleOf };`,
)() as {
  parseData(text: string): Entry[];
  splitByReference(entries: Entry[]): Entry[][];
  averages(entries: Entry[], system: string): (number | null)[];
  summarize(entries: Entry[]): Summary;
  headline(summary: Summary): string;
  movesOf(entries: Entry[], index: number): Map<string, { system: string; change: number }[]>;
  inPeriod(entries: Entry[], days: number): Entry[];
  smooth(points: [number, number][]): [number, number][];
  scaleOf(entries: Entry[], systems: string[]): { low: number; high: number; ticks: number[] };
};

type Values = Record<string, number>;
const bench = (name: string, value: number, reference: string) => ({
  name,
  value,
  unit: `% of ${reference}`,
  extra: `20.00 ms with ${reference}, ${(value / 5).toFixed(2)} ms now\nMean of 40\nNode v26.0.0, Some CPU x4`,
});
/** One entry per day, written the way the benchmark action writes data.js. */
const parse = (list: Values[], references: string[] = []) => {
  const entries = list.map((values, i) => ({
    commit: { id: `${i}`.repeat(40), message: `commit ${i}\n\nBody`, url: `https://github.com/o/r/commit/${i}` },
    date: Date.UTC(2026, 0, 1 + i),
    benches: Object.entries(values).map(([name, value]) => bench(name, value, references[i] ?? '2.9.0')),
  }));
  return page.parseData(`window.BENCHMARK_DATA = ${JSON.stringify({ entries: { Suite: entries } }, null, 2)}`);
};
const headline = (...list: Values[]) => page.headline(page.summarize(parse(list)));

describe('benchmark page', () => {
  it('allows exactly its own script', () => {
    const hash = createHash('sha256').update(script).digest('base64');
    expect(html).toContain(`script-src 'sha256-${hash}'`);
    expect(script).not.toMatch(/innerHTML|insertAdjacentHTML|document\.write/);
  });

  it('reads results and skips what it cannot compare', () => {
    const text = JSON.stringify({
      entries: {
        Suite: [
          {
            commit: { id: 'abcdef0123', message: '<b>title</b>\nbody', url: 'javascript:alert(1)' },
            date: 1,
            benches: [
              bench('C (Linux)', 97.5, '2.9.0'),
              { ...bench('CSS (Linux)', 5, '2.9.0'), unit: 'ms' },
              bench('no system', 100, '2.9.0'),
              { name: 'YAML (Linux)', value: 101, unit: '% of 2.9.0' },
            ],
          },
        ],
      },
    });
    const [entry] = page.parseData(`window.BENCHMARK_DATA = ${text};\n`);
    expect(entry).toMatchObject({ sha: 'abcdef0', title: '<b>title</b>', url: null, reference: '2.9.0' });
    expect([...(entry.systems.get('Linux')?.keys() ?? [])]).toEqual(['C', 'YAML']);
    expect(entry.systems.get('Linux')?.get('C')).toEqual({ value: 97.5, before: 20, now: 19.5, cpu: 'Some CPU x4' });
  });

  it('does not call noise a change', () => {
    expect(headline({ 'C (Linux)': 95.1, 'CSS (Linux)': 109.9, 'C (Windows)': 104.9 })).toBe('About as fast as 2.9.0.');
    expect([...page.movesOf(parse([{ 'C (Linux)': 95 }, { 'C (Linux)': 104 }]), 1)]).toEqual([]);
  });

  it('tracks the default JavaScript profile from its first result', () => {
    const entries = parse([
      { 'JavaScript (Linux)': 100 },
      { 'JavaScript (Linux)': 100, 'JavaScript (default) (Linux)': 120 },
      { 'JavaScript (Linux)': 100, 'JavaScript (default) (Linux)': 90 },
    ]);
    expect(page.movesOf(entries, 1).size).toBe(0);
    expect([...page.movesOf(entries, 2)]).toEqual([['JavaScript (default)', [{ system: 'Linux', change: -25 }]]]);
  });

  it('puts clear changes in one sentence', () => {
    expect(headline({ 'C (Linux)': 80, 'C (Windows)': 90 })).toBe('Takes 15% less time than 2.9.0.');
    expect(headline({ 'C (Linux)': 100, 'C (Windows)': 120 })).toBe('Takes 20% more time than 2.9.0 on Windows.');
    expect(headline({ 'C (Linux)': 80, 'C (Windows)': 120 })).toBe('Faster than 2.9.0 on Linux, slower on Windows.');
    expect(headline({ 'C (Linux)': 88, 'CSS (Linux)': 112 })).toBe(
      'About as fast as 2.9.0 overall, but CSS is slower.',
    );
  });

  it('finds the commit a change started with', () => {
    const entries = parse([100, 97, 121, 111, 120].map((value) => ({ 'CSS (Linux)': value, 'C (Linux)': 112 })));
    const { changes } = page.summarize(entries);
    expect(changes.map(({ name, results }) => [name, results[0].since.title, results[0].always])).toEqual([
      ['CSS', 'commit 2', false],
      ['C', 'commit 0', true],
    ]);
    expect(page.movesOf(entries, 2).get('CSS')).toEqual([{ system: 'Linux', change: 24.7 }]);
  });

  it('keeps results against different releases apart', () => {
    const entries = parse([{ 'C (Linux)': 60, 'C (Windows)': 60 }, { 'C (Linux)': 100 }], ['2.9.0', '3.0.0']);
    expect(page.splitByReference(entries).map((part) => part.length)).toEqual([1, 1]);
    expect(page.movesOf(entries, 1).size).toBe(0);
    const summary = page.summarize(entries);
    expect(summary.systems.map(({ average }) => average && Math.round(average))).toEqual([100, null]);
    expect(page.headline(summary)).toBe('About as fast as 3.0.0.');
  });

  it('averages the same cases for every entry', () => {
    const entries = parse([
      { 'C (Linux)': 100 },
      { 'C (Linux)': 100, 'CSS (Linux)': 50 },
      { 'C (Windows)': 100 },
      { 'CSS (Linux)': 50, 'C (Linux)': 100 },
    ]);
    const mean = Math.sqrt(100 * 50);
    const values = page.averages(entries, 'Linux').map((value) => value && Number(value.toFixed(6)));
    const expected = Number(mean.toFixed(6));
    expect(values).toEqual([expected, expected, null, expected]);
  });

  it('smooths a spike and keeps a step', () => {
    const line = (values: number[]) => page.smooth(values.map((value, i) => [i, value])).map(([, value]) => value);
    expect(line([100, 100, 170, 100, 100])).toEqual([100, 100, 100, 100, 100]);
    expect(line([100, 100, 100, 120, 120, 120])).toEqual([100, 100, 100, 120, 120, 120]);
    expect(line([100, 120])).toEqual([100, 120]);
  });

  it('counts the period from the newest result', () => {
    expect(page.inPeriod(parse(Array(10).fill({ 'C (Linux)': 100 })), 3)).toHaveLength(4);
  });

  it('cuts a rare spike off the scale, but not a new one', () => {
    const calm = Array.from({ length: 200 }, () => ({ 'C (Linux)': 100 }));
    const spike = { 'C (Linux)': 300 };
    expect(page.scaleOf(parse([spike, ...calm]), ['Linux'])).toEqual({ low: 85, high: 115, ticks: [90, 100, 110] });
    expect(page.scaleOf(parse([...calm, spike]), ['Linux']).high).toBe(303);
  });
});
