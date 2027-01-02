import { hashbangEnd, isWord, Kind } from '../comments.js';
import type { Profile } from './profile.js';
import { type Literal, literal, readLiteral, startBodies } from './ruby/literals.js';
import { Locals } from './ruby/locals.js';
import { section } from './templates.js';

// After a call, a space before the delimiter but none after it admits a
// command argument. A bound name is already a value, so the same token
// must be an operator. Members and definitions also admit operator names.
type State = 'start' | 'value' | 'call' | 'member' | 'definition' | 'signature';

const beforeValue = new Set([
  'and',
  'begin',
  'break',
  'case',
  'defined?',
  'do',
  'else',
  'elsif',
  'ensure',
  'for',
  'if',
  'in',
  'next',
  'not',
  'or',
  'rescue',
  'return',
  'then',
  'unless',
  'until',
  'when',
  'while',
]);
const values = new Set(['class', 'end', 'true', 'false', 'nil', 'self', '__FILE__', '__LINE__', '__ENCODING__']);
const method =
  /(?:[a-zA-Z_\x80-\uffff][\w\x80-\uffff]*[!?=]?|\[\]=?|<=>|===|<<|>>|\*\*|[=!][=~]|[<>]=|[+\-!~]@?|[*/%&|^`<>])/y;
const variable = /(?:@@?[\w\x80-\uffff]+|\$(?:[\w\x80-\uffff]+|-[\w]|[^\s]))/y;
const percent = /%([qQwWiIrxs]?)([^a-zA-Z0-9\r\n])/uy;
const heredoc = /<<([-~]?)(?:(["'`])([^\r\n]*?)\2|([\w\x80-\uffff]+))/y;
// A bare call followed by slash-newline normally divides. Keep a possible
// extended pattern if its own closing line is visible before the next slash.
const multiline = /\/\r?\n[^/]*\n[ \t]*\/[imounse]*x[imounsex]*(?!\w)/y;
const char = /\?(?:\\(?:[CM]-\\?|c\\?){0,2}.|[^\s])/uy;
const endBlock = /\n=end(?=[ \t\r\n\v\f]|$)(?:[ \t][^\n\r]*)?/g;
const data = /__END__(?=\r?\n|$)/y;
const closeSection = /\{\{~?\/[a-zA-Z][\w.-]*[ \t]*~?\}\}/y;
const erb = /<%(?:(?!<%)[\s\S])*?%>/y;
// In a snippet the assignment to a divisor may be missing. Do not take
// the slash from a subsequent string argument or pattern as its closer.
const division = /[\w.]+(?:[ \t]*[,+]|[ \t]+(?:if|unless)\b)[^/#\n]*(?:\(|=~[ \t]*|["'][^"'/#\n]*)\//y;
// A fragment may omit the binding in `v ?# comment\n1 : 0` or `n %i# rem`.
// Require evidence of a ternary or a subsequent interpolated string.
const ternary = /#[ \t][^#\n]*\n[^#\n]*:/y;
const remainder = /#[ \t][^#\n]*\n[^#"\n]*"[^#\n]*#\{/y;

// Runs that end at an unconditional literal or comment need no word lookup.
// If the delimiter depends on its left context, read the run token by token.
const special = /["'#$`?%/\\]|<(?=[<%])|\{(?=\{)|=(?=begin)|_(?=_END__)/g;
const afterOperator = /(?<=(?:[,([]|(?<![:.])[=!]~)[ \t]*)\//y;
const afterSignature = /\)[ \t]*(?:[?%/\\]|<<)/;

function identifier(c: number) {
  return isWord(c) || c >= 128;
}

export function tokenizeRuby(input: string, profile: Profile, end: number): number[] {
  const found: number[] = [];
  const suspended: Literal[] = [];
  const pending: Literal[] = [];
  const { line, open } = profile;
  let text: Literal | undefined;
  let state: State = 'start';
  let braces = 0;
  let parameters = 0;
  let bareParameters = false;
  let through = 0;
  let lastSlash: number | undefined;
  const locals = Locals.for(input);
  // Both locals and method headers can affect a later delimiter across lines.
  const skip = !locals && !afterSignature.test(input);
  let i = hashbangEnd(input);
  while (i < end) {
    if (text) {
      i = readLiteral(input, i, text, found);
      if (i >= end) break;
      if (text.depth && input[i] === '\n') {
        i++;
        if (pending.length) text = startBodies(pending, text);
        // Recover at a line boundary only if this pattern cannot close.
        else if (text.open === '/') {
          lastSlash ??= input.lastIndexOf('/');
          if (i > lastSlash) {
            text = undefined;
            state = 'start';
          }
        }
      } else if (text.depth) {
        i += 2;
        text.braces = braces;
        suspended.push(text);
        text = undefined;
        state = 'start';
      } else if (text.heredoc) {
        text = text.resume;
        state = 'start';
      } else {
        text = undefined;
        state = 'value';
      }
      continue;
    }

    if (skip && i >= through && !suspended.length && !pending.length) {
      special.lastIndex = i;
      if (!special.test(input) || special.lastIndex > end) break;
      through = special.lastIndex;
      const at = through - 1;
      const token = input[at];
      afterOperator.lastIndex = at;
      if (
        token === '"' ||
        token === "'" ||
        token === '#' ||
        token === '=' ||
        (token === '/' && afterOperator.test(input))
      ) {
        i = at;
        state = 'start';
      }
    }
    const start = i;
    const c = input[i++];
    if (c === ' ' || c === '\t' || c === '\r' || c === '\f' || c === '\v') continue;
    if (c === '\n') {
      bareParameters = false;
      if (state !== 'member') state = 'start';
      if (pending.length) text = startBodies(pending);
      continue;
    }
    if (c === '\\') {
      if (input[i] === '\r') i++;
      if (input[i] === '\n' && pending.length) text = startBodies(pending);
      i++;
      continue;
    }
    if (c === '#' && line) {
      line.lastIndex = start;
      if (line.test(input)) {
        i = line.lastIndex;
        found.push(Kind.Line, start, i);
      }
      continue;
    }
    if ((c === '=' || c === '_') && (start === 0 || input[start - 1] === '\n')) {
      if (c === '=' && open) {
        open.lastIndex = start;
        if (open.test(input)) {
          endBlock.lastIndex = i;
          i = endBlock.test(input) ? endBlock.lastIndex : input.length;
          found.push(Kind.Block, start, i);
          continue;
        }
      }
      data.lastIndex = start;
      if (c === '_' && data.test(input)) break;
    }

    if (identifier(input.charCodeAt(start))) {
      if (state === 'signature') bareParameters = true;
      while (identifier(input.charCodeAt(i))) i++;
      if ((input[i] === '?' || input[i] === '!') && input[i + 1] !== '=') i++;
      if (state === 'definition') {
        if (input[i] === '=') i++;
        state = 'signature';
      } else if (state === 'member') state = 'call';
      else if (input[i] === ':' && input[i + 1] !== ':') {
        if (parameters || bareParameters) locals?.bind(input.slice(start, i));
        i++;
        state = 'start';
      } else if (c >= '0' && c <= '9') state = 'value';
      else {
        const name = input.slice(start, i);
        const local = locals?.word(input, name, i, state === 'start', parameters > 0 || bareParameters);
        if (name === 'def') state = 'definition';
        else if (beforeValue.has(name)) state = 'start';
        else if (local || values.has(name)) state = 'value';
        else state = 'call';
      }
      continue;
    }

    const next = input[i];
    const argument = state === 'call' && (input[start - 1] === ' ' || input[start - 1] === '\t') && !/[\s=]/.test(next);
    const value = state === 'start' || argument;
    if (state === 'definition' || state === 'member' || (c === ':' && value && next !== ':')) {
      method.lastIndex = c === ':' ? i : start;
      if (method.test(input)) {
        i = method.lastIndex;
        if (state === 'definition') state = 'signature';
        else state = c === ':' ? 'value' : 'call';
        continue;
      }
    }

    if (c === '"' || c === "'" || c === '`') {
      text = literal(c, c !== "'");
    } else if (c === '/') {
      multiline.lastIndex = start;
      division.lastIndex = i;
      const regex = value || (state === 'call' && multiline.test(input));
      if (regex && !(argument && division.test(input))) text = literal('/', true, true, start);
      else state = 'start';
    } else if (c === '%' && value) {
      percent.lastIndex = start;
      const match = percent.exec(input);
      remainder.lastIndex = i + 1;
      if (match && !(argument && match[1] && match[2] === '#' && remainder.test(input))) {
        i = percent.lastIndex;
        text = literal(match[2], !/[qwis]/.test(match[1]), match[1] === 'r');
      } else state = 'start';
    } else if (c === '?' && value) {
      char.lastIndex = start;
      ternary.lastIndex = i;
      if (char.test(input) && !(argument && next === '#' && ternary.test(input))) {
        i = char.lastIndex;
        state = 'value';
      } else state = 'start';
    } else if (c === '$' || c === '@') {
      variable.lastIndex = start;
      if (variable.test(input)) i = variable.lastIndex;
      state = 'value';
    } else if (c === '<' && next === '<') {
      heredoc.lastIndex = start;
      const tag = value && heredoc.exec(input);
      if (tag) {
        const body = literal('', tag[2] !== "'");
        body.close = tag[3] ?? tag[4];
        body.heredoc = tag[1] ? 'indent' : 'plain';
        pending.push(body);
        i = heredoc.lastIndex;
        state = 'value';
      } else {
        i++;
        state = 'start';
      }
    } else if (c === '<' && next === '%') {
      erb.lastIndex = start;
      if (erb.test(input)) i = erb.lastIndex;
      state = 'start';
    } else if (c === '{') {
      if (next === '{') {
        section.lastIndex = closeSection.lastIndex = start;
        if (section.test(input) || closeSection.test(input)) {
          i = section.lastIndex || closeSection.lastIndex;
          continue;
        }
      }
      locals?.enterBlock(input, i);
      braces++;
      state = 'start';
    } else if (c === '}') {
      if (suspended.length && suspended[suspended.length - 1].braces === braces) text = suspended.pop();
      else if (braces) {
        locals?.leave();
        braces--;
      }
      state = 'value';
    } else if (c === '(') {
      if (parameters || state === 'signature') parameters++;
      state = 'start';
    } else if (c === ')') {
      state = parameters === 1 ? 'start' : 'value';
      if (parameters) parameters--;
    } else if (c === ']') state = 'value';
    else if (c === '.' && next === '.') {
      i += input[i + 1] === '.' ? 2 : 1;
      state = 'start';
    } else if (c === '.' || (c === ':' && next === ':')) {
      if (c === ':') i++;
      state = state === 'signature' ? 'definition' : 'member';
    } else {
      if (c === ';') bareParameters = false;
      if (c === '|') locals?.endParams(i);
      state = 'start';
    }
  }
  return found;
}
