import { Kind } from '../comments.js';
import type { Profile } from './profile.js';
import { escapedQuotes, skipString, strings } from './strings.js';
import { actionEnd } from './templates.js';

type Mode = 'xml' | 'html' | 'sfc';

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

const expression = /[{}'"`]|\/\*|\/\/[^\r\n]*/g;
const php = /"[^"\\]*"|'[^'\\]*'|\?>|\/\*|(?:\/\/|#(?!\[))[^\r\n]*?(?=\?>|[\r\n]|$)|['"`]|<<</g;

// A PHP string or block comment may itself contain ?>. In component
// expressions, braces in a string or comment do not close the expression.
function expressionEnd(input: string, pos: number, inPhp: boolean) {
  const next = inPhp ? php : expression;
  const literals = inPhp ? strings.php : escapedQuotes;
  let depth = 1;
  next.lastIndex = pos;
  for (let match = next.exec(input); match; match = next.exec(input)) {
    const c = match[0];
    if (c === '?>') return next.lastIndex;
    if (c === '{') depth++;
    else if (c === '}') {
      if (!--depth) return next.lastIndex;
    } else if (c === '/*') next.lastIndex = through(input, next.lastIndex, '*/');
    else if (c === '<<<' || (c.length === 1 && literals[c])) {
      const end = skipString(input, match.index, literals, {});
      if (end >= 0) next.lastIndex = end;
    }
  }
  return input.length;
}

const phpStart = /<\?(?:php\b|=)/iy;

function template(input: string, pos: number, component: boolean) {
  const c = input[pos + 1];
  if (input[pos] === '<') {
    if (c === '%') return through(input, pos + 2, '%>');
    if (c === '?') {
      const close = input.indexOf('?>', pos + 2);
      if (close < 0) return input.length;
      phpStart.lastIndex = pos;
      return phpStart.test(input) ? expressionEnd(input, phpStart.lastIndex, true) : close + 2;
    }
  } else {
    if (component) return expressionEnd(input, pos + 1, false);
    if (c === '{' || c === '%' || c === '#') {
      const end = actionEnd(input, pos + 2, c === '{' ? '}}' : `${c}}`);
      return end < 0 ? input.length : end + 2;
    }
  }
  return -1;
}

const tag = /[<>{]|=\s*["']/g;
const declaration = /[<>"'[]/g;
const single = /['<{]/g;
const double = /["<{]/g;

// Only a quote after '=' opens a value. An incomplete tag must not borrow
// the end of a later tag. Declarations also have standalone quoted strings.
function tagEnd(input: string, pos: number, mode: Mode, declare = false) {
  const stop = declare ? declaration : tag;
  stop.lastIndex = pos;
  while (stop.test(input)) {
    const start = stop.lastIndex - 1;
    const c = input[start];
    if (c === '>' || c === '[') return start + 1;
    if (c === '<' || c === '{') {
      const end = mode === 'xml' ? -1 : template(input, start, mode === 'sfc');
      if (end >= 0) stop.lastIndex = end;
      else if (c === '<') return start;
      continue;
    }
    const value = c === '"' ? double : single;
    let nestedTag = false;
    value.lastIndex = start + 1;
    while (value.test(input)) {
      const i = value.lastIndex - 1;
      if (input[i] === c) {
        // An unclosed value can run into the next tag's attr="value".
        if (nestedTag && input[i - 1] === '=' && !/[\s/>]/.test(input[i + 1])) return start + 1;
        break;
      }
      if (input[i] === '<' && name.test(input[i + 1])) nestedTag = true;
      if (mode === 'xml') continue;
      const end = template(input, i, mode === 'sfc');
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
  const sfc = mode === 'sfc';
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
      const next = template(input, start, sfc);
      if (next >= 0) pos = next;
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
        pos = tagEnd(input, pos + 1, mode, true);
      }
    } else if (c === '#' && name.test(input[pos + 1])) {
      // FreeMarker directives can assign the opening and closing delimiters separately.
      pos = tagEnd(input, pos + 1, mode);
    } else if (xml ? xmlName.test(c) : name.test(c)) {
      pos = tagEnd(input, pos + 1, mode);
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
const section = /<!--|<!\[CDATA\[|<(?:title|textarea|xmp)(?=[\s/>])|<(script|style)(?=[\s/>])/gi;
export function nextSection(input: string, pos: number) {
  section.lastIndex = pos;
  const match = section.exec(input);
  if (!match) return;
  const before = input.slice(pos, match.index).trimEnd();
  if (!match[1] || (!before.endsWith('>') && /["'`]/.test(before))) {
    return scan(input, 'sfc', pos, input.length);
  }
  const attr = section.lastIndex;
  const end = tagEnd(input, attr, 'sfc');
  return { start: match.index, attr, end, key: match[1].toLowerCase() };
}

export function tokenizeMarkup(input: string, profile: Profile, end: number) {
  const found: number[] = [];
  scan(input, profile.xml ? 'xml' : profile.sfc ? 'sfc' : 'html', 0, end, found);
  return found;
}
