import { Kind } from '../comments.js';
import { expressionReader } from '../scanner/scan.js';
import type { Profile } from './profile.js';
import { escapedEnd } from './strings.js';
import { actionEnd } from './templates.js';

type Component = 'vue' | 'svelte';
type Mode = 'xml' | 'html' | Component;

const raw = /<(script|style|textarea|title|xmp)(?=[\s/>])/iy;
const rawEnds: Record<string, RegExp> = {
  script: /<\/script\s*>/gi,
  style: /<\/style\s*>/gi,
  textarea: /<\/textarea\s*>/gi,
  title: /<\/title\s*>/gi,
  xmp: /<\/xmp\s*>/gi,
};

function through(input: string, pos: number, close: string) {
  const at = input.indexOf(close, pos);
  return at < 0 ? input.length : at + close.length;
}

const special = /[{}'"`/]/g;
const directive = /\s*(?:\/(?:if|each|await|key|snippet)\s*\}|[#:@][a-z]+(?:\s+if)?\s+)/y;

type Reader = (pos: number) => number;

function svelteEnd(input: string, pos: number, expressionEnd: Reader) {
  // Most expressions can be skipped without tokenizing JavaScript. A slash
  // or template literal needs the scanner's full expression context.
  let depth = 1;
  special.lastIndex = pos;
  while (special.test(input)) {
    const c = input[special.lastIndex - 1];
    if (c === '}') {
      if (!--depth) return special.lastIndex;
    } else if (c === '{') depth++;
    else if (c === '"' || c === "'") special.lastIndex = escapedEnd(input, special.lastIndex - 1);
    else {
      // {/if} closes a block. In {#if /.../}, JavaScript starts after #if.
      directive.lastIndex = pos;
      if (directive.test(input)) {
        pos = directive.lastIndex;
        if (input[pos - 1] === '}') return pos;
      }
      return expressionEnd(pos);
    }
  }
  return input.length;
}

function svelteReader(input: string): Reader {
  const expressionEnd = expressionReader(input);
  return (pos) => (input[pos] === '{' ? svelteEnd(input, pos + 1, expressionEnd) : -1);
}

function templateReader(input: string, vue: boolean): Reader {
  const missing = new Set<string>();
  return (pos) => {
    const c = input[pos + 1];
    const angle = input[pos] === '<';
    if (vue) {
      if (angle || c !== '{') return -1;
    } else if (angle ? c !== '%' && c !== '?' : c !== '{' && c !== '%' && c !== '#') return -1;
    const close = angle ? `${c}>` : c === '{' ? '}}' : `${c}}`;
    if (missing.has(close)) return -1;
    // Start inside the opener so {%} cannot borrow a later %}.
    // Vue stops at the first }}, even in a string.
    const end = vue || angle ? input.indexOf(close, pos + 1) : actionEnd(input, pos + 1, close);
    if (end >= 0) return end + 2;
    missing.add(close);
    return -1;
  };
}

const tag = /[<>{]|=\s*["']/g;
const declaration = /[<>"'[]/g;
const single = /['<{]/g;
const double = /["<{]/g;

// Only a quote after '=' opens a value. Declarations allow standalone strings.
function tagEnd(input: string, pos: number, read?: Reader, declare = false) {
  const stop = declare ? declaration : tag;
  stop.lastIndex = pos;
  while (stop.test(input)) {
    const start = stop.lastIndex - 1;
    const c = input[start];
    if (c === '>' || c === '[') return start + 1;
    if (c === '<' || c === '{') {
      const end = read ? read(start) : -1;
      if (end >= 0) stop.lastIndex = end;
      else if (c === '<') return start;
      continue;
    }
    if (!read) {
      // Vue bindings use the outer HTML delimiter even for a JS object.
      const end = input.indexOf(c, start + 1);
      if (end < 0) return start + 1;
      stop.lastIndex = end + 1;
      continue;
    }
    const value = c === '"' ? double : single;
    value.lastIndex = start + 1;
    while (value.test(input)) {
      const i = value.lastIndex - 1;
      if (input[i] === c) break;
      const end = read(i);
      if (end === input.length) return end;
      if (end >= 0) value.lastIndex = end;
    }
    if (!value.lastIndex) return start + 1;
    stop.lastIndex = value.lastIndex;
  }
  return input.length;
}

const htmlText = /[<{]/g;
const xmlText = /</g;
const name = /[a-zA-Z]/;
const xmlName = /[a-zA-Z_:\u0080-\uffff]/;

// Without an output array, stop at the next script or style section.
function scan(input: string, mode: Mode, pos: number, end: number, found?: number[]) {
  const xml = mode === 'xml';
  const sfc = mode === 'svelte' || mode === 'vue';
  const read = xml ? undefined : mode === 'svelte' ? svelteReader(input) : templateReader(input, mode === 'vue');
  const attribute = mode === 'vue' ? undefined : read;
  const text = xml ? xmlText : htmlText;
  while (pos < end) {
    text.lastIndex = pos;
    if (!text.test(input) || text.lastIndex > end) break;
    pos = text.lastIndex;
    const start = pos - 1;
    const c = input[pos];
    if (input[start] === '{' || c === '%' || c === '?') {
      if (read) {
        const next = read(start);
        if (next >= 0) pos = next;
      } else if (c === '?') pos = through(input, pos + 1, '?>');
    } else if (c === '!') {
      if (input.startsWith('<!--', start)) {
        pos = start + 4;
        if (input[pos] === '>' || input.startsWith('->', pos)) {
          // XML allows > as the first character of a comment body.
          if (!xml) continue;
          const dash = input.indexOf('--', pos);
          if (dash < 0 || input[dash + 2] !== '>') continue;
        }
        // Angular and FreeMarker expressions can compare a literal comment marker.
        const quote = input[start - 1];
        const quoted = mode === 'html' && (quote === '"' || quote === "'");
        if (quoted && input[pos] === quote) continue;
        pos = through(input, pos, '-->');
        if (!quoted || input[pos] !== quote) found?.push(Kind.Block, start, pos);
      } else if (input.startsWith('<![CDATA[', start)) {
        pos = through(input, start + 9, ']]>');
      } else {
        pos = tagEnd(input, pos + 1, attribute, true);
      }
    } else if (xml ? xmlName.test(c) : name.test(c)) {
      pos = tagEnd(input, pos + 1, attribute);
      if (xml || pos >= end || input[pos - 1] !== '>') continue;
      raw.lastIndex = start;
      const match = raw.exec(input);
      if (!match) continue;
      const key = match[1].toLowerCase();
      if (sfc && input[pos - 2] === '/') continue;
      const section = key === 'script' || key === 'style';
      // In a component, <Title> names another component.
      if (sfc && !section && key !== match[1]) continue;
      if (sfc && section) {
        if (!found) return { start, attr: raw.lastIndex, end: pos, key };
        continue;
      }
      const tail = rawEnds[key];
      tail.lastIndex = pos;
      if (!tail.test(input)) break;
      pos = tail.lastIndex;
    }
  }
}

// Most components contain no comment or raw text before the next section.
// Only read the intervening markup when it could hide a section boundary.
const section = /<(?:(script|style)|title|textarea|xmp)(?=[\s/>])|<!\[CDATA\[|\{\s*@html\b/gi;
export function nextSection(input: string, pos: number, mode: Component) {
  section.lastIndex = pos;
  const match = section.exec(input);
  if (!match) return;
  const before = input.slice(pos, match.index).trimEnd();
  if (
    !match[1] ||
    (before.includes('<!--') && before.lastIndexOf('<!--') > before.lastIndexOf('-->')) ||
    (!before.endsWith('>') && !/\{\/(?:if|each|await|key|snippet)\}$/.test(before) && /["'`]/.test(before))
  ) {
    return scan(input, mode, pos, input.length);
  }
  const attr = section.lastIndex;
  const end = tagEnd(input, attr, mode === 'svelte' ? svelteReader(input) : undefined);
  return { start: match.index, attr, end, key: match[1].toLowerCase() };
}

export function tokenizeMarkup(input: string, profile: Profile, end: number) {
  const found: number[] = [];
  scan(input, profile.xml ? 'xml' : (profile.sfc ?? 'html'), 0, end, found);
  return found;
}
