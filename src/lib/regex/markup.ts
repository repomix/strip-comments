import { Kind } from '../comments.js';
import { expressionEnd } from '../scanner/scan.js';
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
const directive = /\/(?:if|each|await|key|snippet)\s*\}|[#:@][a-z]+(?:\s+if)?\s+/y;

function componentEnd(input: string, pos: number, mode: Component) {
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
      if (mode === 'svelte') {
        // {/if} closes a block. In {#if /.../}, JavaScript starts after #if.
        directive.lastIndex = pos;
        if (directive.test(input)) {
          pos = directive.lastIndex;
          if (input[pos - 1] === '}') return pos;
        }
      }
      return expressionEnd(input, pos);
    }
  }
  return input.length;
}

function template(input: string, pos: number, mode: Mode, missing?: Set<string>) {
  const c = input[pos + 1];
  const angle = input[pos] === '<';
  if (!angle && (mode === 'svelte' || mode === 'vue')) return componentEnd(input, pos + 1, mode);
  if (angle ? c !== '%' && c !== '?' : c !== '{' && c !== '%' && c !== '#') return -1;
  const close = angle ? `${c}>` : c === '{' ? '}}' : `${c}}`;
  if (missing?.has(close)) return -1;
  const end = angle ? input.indexOf(close, pos + 2) : actionEnd(input, pos + 2, close);
  if (end >= 0) return end + 2;
  // Keep scanning markup without searching the same suffix for every opener.
  if (!missing) return input.length;
  missing.add(close);
  return -1;
}

const tag = /[<>{]|=\s*["']/g;
const declaration = /[<>"'[]/g;
const single = /['<{]/g;
const double = /["<{]/g;

// Only a quote after '=' opens a value. Declarations allow standalone strings.
function tagEnd(input: string, pos: number, mode: Mode, missing?: Set<string>, declare = false) {
  const stop = declare ? declaration : tag;
  stop.lastIndex = pos;
  while (stop.test(input)) {
    const start = stop.lastIndex - 1;
    const c = input[start];
    if (c === '>' || c === '[') return start + 1;
    if (c === '<' || c === '{') {
      const end = mode === 'xml' ? -1 : template(input, start, mode, missing);
      if (end >= 0) stop.lastIndex = end;
      else if (c === '<') return start;
      continue;
    }
    if (mode === 'vue' || mode === 'xml') {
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
      const end = template(input, i, mode, missing);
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
const close = /(?<!<!-)-->/g;

// Without an output array, stop at the next script or style section.
function scan(input: string, mode: Mode, pos: number, end: number, found?: number[]) {
  const xml = mode === 'xml';
  const sfc = mode === 'svelte' || mode === 'vue';
  const missing = mode === 'html' ? new Set<string>() : undefined;
  const text = xml ? xmlText : htmlText;
  let prose: boolean | undefined;
  while (pos < end) {
    text.lastIndex = pos;
    if (!text.test(input) || text.lastIndex > end) break;
    pos = text.lastIndex;
    const start = pos - 1;
    const c = input[pos];
    if (input[start] === '{' || c === '%' || c === '?') {
      if (xml) {
        if (c === '?') pos = through(input, pos + 1, '?>');
        continue;
      }
      if (mode === 'vue' && input[start] === '{') {
        // A single brace in Vue text is ordinary prose.
        if (c === '{') pos = componentEnd(input, pos + 1, mode);
      } else {
        const next = template(input, start, mode, missing);
        if (next >= 0) pos = next;
      }
    } else if (c === '!') {
      if (input.startsWith('<!--', start)) {
        pos = start + 4;
        if (input[pos] === '>' || input.startsWith('->', pos)) {
          // XML allows > as the first character of a comment body.
          if (!xml) continue;
          const dash = input.indexOf('--', pos);
          if (dash < 0 || input[dash + 2] !== '>') continue;
        }
        // Keep examples of the delimiters in plain prose with no tags.
        const quote = input[start - 1];
        const quoted = mode === 'html' && (quote === '"' || quote === "'");
        if (quoted) prose ??= !/<[a-z]/i.test(input);
        const example = quoted && prose;
        if (example && input[pos] === quote) continue;
        close.lastIndex = pos;
        pos = close.test(input) ? close.lastIndex : input.length;
        if (!example || input[pos] !== quote) found?.push(Kind.Block, start, pos);
      } else if (input.startsWith('<![CDATA[', start)) {
        pos = through(input, start + 9, ']]>');
      } else {
        pos = tagEnd(input, pos + 1, mode, missing, true);
      }
    } else if (c === '#' && name.test(input[pos + 1])) {
      // FreeMarker directives can assign the opening and closing delimiters separately.
      pos = tagEnd(input, pos + 1, mode, missing);
    } else if (xml ? xmlName.test(c) : name.test(c)) {
      pos = tagEnd(input, pos + 1, mode, missing);
      if (xml || pos >= end || input[pos - 1] !== '>') continue;
      raw.lastIndex = start;
      const match = raw.exec(input);
      if (!match) continue;
      const key = match[1].toLowerCase();
      if (sfc && input[pos - 2] === '/') continue;
      if (sfc && (key === 'script' || key === 'style')) {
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
const section = /<(script|style)(?=[\s/>])/gi;
const rawBefore = /<!\[CDATA\[|<(?:title|textarea|xmp)(?=[\s/>])/i;
export function nextSection(input: string, pos: number, mode: Component) {
  section.lastIndex = pos;
  const match = section.exec(input);
  if (!match) return;
  const before = input.slice(pos, match.index).trimEnd();
  if (
    rawBefore.test(before) ||
    (before.includes('<!--') && before.lastIndexOf('<!--') > before.lastIndexOf('-->')) ||
    (!before.endsWith('>') && /["'`]/.test(before))
  ) {
    return scan(input, mode, pos, input.length);
  }
  const attr = section.lastIndex;
  const end = tagEnd(input, attr, mode);
  return { start: match.index, attr, end, key: match[1].toLowerCase() };
}

export function tokenizeMarkup(input: string, profile: Profile, end: number) {
  const found: number[] = [];
  scan(input, profile.xml ? 'xml' : (profile.sfc ?? 'html'), 0, end, found);
  return found;
}
