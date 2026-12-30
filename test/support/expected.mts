// Work out the exact output of 3.x from the comments that 2.9.5 finds.
import release from 'strip-comments-release';
import { type Profile, profile } from 'strip-comments-release/lib/regex/profile.js';
import { tokenize } from 'strip-comments-release/lib/regex/tokens.js';
import { scannerRanges } from 'strip-comments-release/lib/scanner/scan.js';
import type { StripOptions } from '../../index.js';
import { scannerLanguages } from '../compat/results.mts';

interface Comment {
  start: number;
  end: number;
  block: boolean;
}
// Whether the first and last line of the input are whole lines.
type Edges = [start: boolean, end: boolean];

const breaks = (text: string) => text.match(/\r\n?|\n/g)?.join('') ?? '';
// A line after a backslash belongs to the line above.
export const startOfLine = /(?<=(?<!\\[ \t]*)(?:\r\n|(?<!\r)\n|\r))/y;
const keeps = (options: StripOptions) => options.safe === true || options.keepProtected === true;
const selected = (options: StripOptions) => (comment: Comment) => options[comment.block ? 'block' : 'line'];

// 2.x took a line feed after a block into the comment.
const profiles = new Map<string | undefined, Profile>();
function rules(options: StripOptions) {
  let value = profiles.get(options.language);
  if (!value) {
    // 2.x has one name for both syntaxes of Sass.
    const language = options.language === 'scss' ? 'sass' : options.language;
    const { close, ...rest } = profile({ language }) as Profile;
    value = { ...rest, close: close && new RegExp(close.source.replace('\\n?', ''), close.flags) };
    profiles.set(options.language, value);
  }
  return value;
}

// Whether 2.9.5 finds the same comments in the indented syntax: each block is
// closed on its line with no comment after it or @import before it, and no line
// comment has a deeper line below it.
function sameInSass(input: string, comments: Comment[]) {
  // Only 2.x ends a line comment here.
  if (/[\u2028\u2029]|@import/.test(input)) return false;
  return comments.every(({ start, end, block }) => {
    const text = input.slice(start, end);
    if (block) {
      return text.length > 3 && text.endsWith('*/') && !/[\r\n]/.test(text) && !/^[ \t]*\//.test(input.slice(end));
    }
    const line = Math.max(input.lastIndexOf('\n', start - 1), input.lastIndexOf('\r', start - 1)) + 1;
    const indent = (at: number) => /^[ \t]*/.exec(input.slice(at))?.[0].length ?? 0;
    const next = input.slice(end).search(/[^\s]/);
    if (next < 0) return true;
    let below = end + next;
    while (below > end && (input[below - 1] === ' ' || input[below - 1] === '\t')) below--;
    return indent(below) <= indent(line);
  });
}

function regexComments(input: string, language: Profile, options: StripOptions, sass: boolean) {
  const tokens = tokenize(input, language, { line: true, block: true }, false);
  const comments: Comment[] = [];
  let depth = 0;
  for (let i = 0; i < tokens.length; i += 3) {
    const [kind, start, end] = tokens.slice(i, i + 3);
    if (kind === 4) comments.push({ start, end, block: false });
    else if (kind === 2 && depth++ === 0) comments.push({ start, end: input.length, block: true });
    else if (kind === 3 && --depth === 0) comments[comments.length - 1].end = end;
  }
  if (sass && !sameInSass(input, comments)) return;
  return comments.filter(selected(options)).filter(({ start, block }) => {
    const pattern = block ? language.open : language.line;
    if (!pattern || !keeps(options)) return true;
    pattern.lastIndex = start;
    return pattern.exec(input)?.[1] !== '!';
  });
}

// Group blocks with only spaces between them, and find the lines of each group.
function groups(input: string, comments: Comment[], [startsLine, endsLine]: Edges) {
  const result: { comments: Comment[]; lineStart: boolean; from: number; lineEnd: boolean; to: number }[] = [];
  for (let i = 0; i < comments.length; ) {
    const group = [comments[i++]];
    let to = group[0].end;
    const blanks = () => {
      while (input[to] === ' ' || input[to] === '\t') to++;
    };
    for (blanks(); group[0].block && comments[i]?.block && comments[i].start === to; blanks()) {
      to = comments[i].end;
      group.push(comments[i++]);
    }
    let from = group[0].start;
    while (input[from - 1] === ' ' || input[from - 1] === '\t') from--;
    const atStart = from === 0 || (from === 1 && input[0] === '\uFEFF');
    startOfLine.lastIndex = from;
    const lineStart = atStart ? startsLine : startOfLine.test(input);
    const lineEnd = to === input.length ? endsLine : /[\r\n]/.test(input[to]);
    to += input.startsWith('\r\n', to) ? 2 : 1;
    result.push({ comments: group, lineStart, from, lineEnd, to: Math.min(to, input.length) });
  }
  return result;
}

function expectedRegex(input: string, language: Profile, options: StripOptions, edges: Edges, sass: boolean) {
  const preserve = options.preserveNewlines === true;
  const comments = regexComments(input, language, options, sass)?.slice(0, options.first ? 1 : undefined);
  if (!comments) return;
  const word = (at: number) => language.separateWords && /\w/.test(input[at] ?? '');
  let output = '';
  let last = 0;
  let apart = false; // a word right before the comments, with no line break since
  for (const group of groups(input, comments, edges)) {
    if (!preserve && group.comments[0].block && group.lineStart && group.lineEnd) {
      output += input.slice(last, group.from);
      last = group.to;
      apart = false;
      continue;
    }
    for (const { start, end, block } of group.comments) {
      if (start > last) apart = word(start - 1);
      const lines = preserve && (block || language.multilineLine) ? breaks(input.slice(start, end)) : '';
      output += input.slice(last, start) + lines;
      if (lines) apart = false;
      else if (block && apart && word(end)) output += ' ';
      last = end;
    }
  }
  return output + input.slice(last);
}

// 2.9.5 kept every line in js-scanner. Take out what 3.x removes before it runs.
function expectedScanner(input: string, options: StripOptions, edges: Edges) {
  const old = (text: string) => {
    const all = options.line && options.block;
    return (all ? release : options.block ? release.block : release.line)(text, { ...options, language: 'js-scanner' });
  };
  if (options.preserveNewlines) return old(input);
  const { ranges } = scannerRanges(input, options);
  let comments: Comment[] = [];
  for (let i = 0; i < ranges.length; i += 2) {
    comments.push({ start: ranges[i], end: ranges[i + 1], block: input[ranges[i] + 1] === '*' });
  }
  comments = comments
    .filter(selected(options))
    .filter(({ start }) => !(keeps(options) && /^\/(?:\/|\*\*?)!/.test(input.slice(start, start + 4))));
  if (options.first) comments = old(input) === input ? [] : comments.slice(0, 1);
  let text = '';
  let last = 0;
  for (const { comments: group, lineStart, from, lineEnd, to } of groups(input, comments, edges)) {
    if (!group[0].block) continue;
    if (lineStart && lineEnd) {
      text += input.slice(last, from);
      last = to;
      if (options.first) return text + input.slice(last);
      continue;
    }
    // One line break can end a statement between code on both sides.
    let keep = !lineStart && !lineEnd && !/^[ \t]*(?:$|[\u2028\u2029])/.test(input.slice(group[group.length - 1].end));
    for (const { start, end } of group) {
      const comment = input.slice(start, end);
      text += input.slice(last, start) + (keep ? comment : comment.replace(/[\r\n\u2028\u2029]/g, ' '));
      if (/[\r\n\u2028\u2029]/.test(comment)) keep = false;
      last = end;
    }
  }
  return old(text + input.slice(last));
}

// Split a component into markup, tags, scripts and styles.
function* sections(input: string): Generator<[value: string, mode?: StripOptions]> {
  const tag = /<!--(?:[\s\S]*?-->|[\s\S]*)|<(script|style)(?=[\s/>])((?:"[^"]*"|'[^']*'|[^"'>])*)(>?)/gi;
  let last = 0;
  for (let match = tag.exec(input); match; match = tag.exec(input)) {
    const [, name, attributes, open] = match;
    if (!name) continue;
    if (!open) break; // The tag never ends.
    if (attributes.endsWith('/')) continue;
    const start = tag.lastIndex;
    const close = new RegExp(`</${name}\\s*>`, 'gi');
    close.lastIndex = start;
    const end = close.exec(input);
    if (!end) continue;
    const pairs = attributes.matchAll(/([^\s=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g);
    const attribute = [...pairs].find((pair) => pair[1].toLowerCase() === 'lang');
    const lang = (attribute?.[2] ?? attribute?.[3] ?? attribute?.[4])?.trim().toLowerCase() ?? '';
    yield [input.slice(last, match.index), { language: 'html' }];
    yield [input.slice(match.index, start)];
    const ts = lang === 'ts' || lang === 'typescript';
    const style = ['scss', 'sass', 'less'].includes(lang) ? lang : 'css';
    const script = name.toLowerCase() === 'script' && { jsx: !ts, typescript: ts || lang === 'tsx' };
    yield [input.slice(start, end.index), script || { language: style }];
    yield [end[0]];
    last = tag.lastIndex = close.lastIndex;
  }
  yield [input.slice(last), { language: 'html' }];
}

/**
 * The output of `strip` with `line` and `block` selecting the kinds. Nothing for
 * the indented syntax of Sass where its comments differ from 2.x.
 */
export function expectedOutput(input: string, options: StripOptions): string | undefined {
  const language = options.language?.toLowerCase() ?? 'javascript';
  if (scannerLanguages.includes(language)) return expectedScanner(input, options, [true, true]);
  if (language !== 'vue' && language !== 'svelte') {
    return expectedRegex(input, rules({ language }), options, [true, true], language === 'sass');
  }
  let output = '';
  let at = 0;
  let removed = false;
  for (const [value, mode] of sections(input)) {
    const edges: Edges = [at === 0, at + value.length === input.length];
    at += value.length;
    let result: string | undefined = value;
    if (value && mode && !(options.first && removed)) {
      const markup = mode.language === 'html';
      result =
        mode.jsx === undefined
          ? expectedRegex(
              value,
              { ...rules(mode), ...(markup && { rawText: undefined }) },
              options,
              edges,
              mode.language === 'sass',
            )
          : expectedScanner(value, { ...options, ...mode }, edges);
      if (result === undefined) return;
      removed = result !== value;
    }
    output += result;
  }
  return output;
}
