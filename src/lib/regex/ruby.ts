import { hashbangEnd, isWord, Kind } from '../comments.js';
import type { Profile } from './profile.js';
import { type Literal, literal, readLiteral, startBodies } from './ruby/literals.js';
import { Locals } from './ruby/locals.js';
import { section } from './templates.js';

// After a call, a space before the delimiter but none after it admits a
// command argument. A bound name is already a value, so the same token
// must be an operator. Members and definitions also admit operator names.
// A 'call' may still be a local name. A 'method' is unambiguous.
type State = 'start' | 'value' | 'call' | 'member' | 'definition' | 'signature' | 'exit' | 'method';

const beforeValue = new Set([
  'and',
  'begin',
  'case',
  'defined?',
  'do',
  'else',
  'elsif',
  'ensure',
  'for',
  'if',
  'in',
  'not',
  'or',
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
const char = /\?(?:\\(?:[CM]-\\?|c\\?){0,2}.|#(?=#)|[^\s](?![\w\x80-\uffff"'`#]))/uy;
const endBlock = /\n=end(?=[ \t\r\n\v\f]|$)(?:[ \t][^\n\r]*)?/g;
const data = /__END__(?=\r?\n|$)/y;
const closeSection = /\{\{~?\/[a-zA-Z][\w.-]*[ \t]*~?\}\}/y;
const erb = /<%(?:(?!<%)[\s\S])*?%>/y;
// In a snippet the assignment to a divisor may be missing. Do not take
// the slash from a subsequent string argument or pattern as its closer.
const division =
  /[\w.]+(?:[ \t]*[,+]|[ \t]+(?:if|unless)\b)[^/#\n]*(?:(?<!\\)\(|=~[ \t]*|(?<=[ \t([{,])["'][^"'/#\n]*)\//y;
// Destructuring can bind a name without a simple assignment. Look for
// the closer on this line. A hash or escape in the pattern, or on the
// next line before the closer, is also evidence against division.
const pattern = /[.^]|[^/\\\n]*(?:\/[imxounse]*(?![\w"'])|\\|(?<![ \t\w])#)/y;
const continuedPattern = /(?:[^/\n]*\n)?[^/"'\n#\\]*[#\\][^/\n]*(?:\n[^/"'\n]*)?\//y;

function argumentPattern(input: string, start: number) {
  division.lastIndex = pattern.lastIndex = continuedPattern.lastIndex = start;
  return !division.test(input) && (pattern.test(input) || continuedPattern.test(input));
}

// Runs that end at an unconditional literal or comment need no word lookup.
// If the delimiter depends on its left context, read the run token by token.
const special = /["'#$`%/\\]|(?<![a-zA-Z_])\?|<(?=[<%])|\{(?=\{)|=(?=begin)|_(?=_END__)/g;
const quoted = /"[^"\\#]*"|'[^'\\]*'/y;
const continuation = /\r?\n[ \t]*(?:\.(?!\.)|&\.)/y;
const afterParen = /(?<=\)[ \t]*)(?:[?/%]|<<)\S/y;
const ambiguous = /[/?]|%(?![qQwWiIrxs][[({<|!/])|<<[^\s~-]|:[/%`]/y;

function identifier(c: number) {
  return isWord(c) || c >= 128;
}

export function tokenizeRuby(input: string, profile: Profile, end: number): number[] {
  // Start without local bindings. Replay once, with scopes, only if a
  // delimiter really needs an earlier binding or a skipped method header.
  return scan(input, profile, end);
}

function scan(input: string, profile: Profile, end: number, locals?: Locals): number[] {
  const found: number[] = [];
  const suspended: Literal[] = [];
  const pending: Literal[] = [];
  const { line, open } = profile;
  let text: Literal | undefined;
  let state: State = 'start';
  let braces = 0;
  let parameters = 0;
  let bareParameters = false;
  let defaultDepth = 0;
  let through = 0;
  let lastSlash: number | undefined;
  let undef = false;
  let i = hashbangEnd(input);
  while (i < end) {
    if (text) {
      i = readLiteral(input, i, text);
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

    if (!locals && i >= through && !suspended.length && !pending.length) {
      special.lastIndex = i;
      if (!special.test(input) || special.lastIndex > end) break;
      through = special.lastIndex;
      const at = through - 1;
      const token = input[at];
      // A receiver can end in a dot followed by comments and an operator name.
      if (token === '#' && (state === 'member' || (at > i && input[at - 1] === '.'))) {
        return scan(input, profile, end, new Locals());
      }
      if (token === '"' || token === "'" || token === '#' || token === '=') {
        i = at;
        state = 'start';
      } else {
        afterParen.lastIndex = at;
        // A closing parenthesis may end a method header that we skipped.
        if (afterParen.test(input)) return scan(input, profile, end, new Locals());
        let j = at;
        while (j > i && input[j - 1] !== '\n') j--;
        if (j > i) {
          const previous = j - (input[j - 2] === '\r' ? 3 : 2);
          if (previous >= i) state = input[previous] === '.' ? 'member' : 'start';
          i = j - 1;
        }
      }
    }
    const start = i;
    const c = input[i++];
    if (c === ' ' || c === '\t' || c === '\r' || c === '\f' || c === '\v') continue;
    if (c === '\n') {
      bareParameters = undef = false;
      locals?.endStatement();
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
    if (c === '"' || c === "'") {
      quoted.lastIndex = start;
      if (!pending.length && quoted.test(input)) {
        i = quoted.lastIndex;
        state = 'value';
      } else text = literal(c, c !== "'");
      continue;
    }
    if (c === '#' && line) {
      line.lastIndex = start;
      if (line.test(input)) {
        i = line.lastIndex;
        // A blank line can end the expression before a chained call.
        continuation.lastIndex = i;
        if (!suspended.length || !continuation.test(input)) found.push(Kind.Line, start, i);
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

    // After a parameter name, ignore commas nested in its default value.
    if (!parameters && !bareParameters) defaultDepth = 0;
    else if (defaultDepth && !suspended.length) {
      if (c === ',' && defaultDepth === 1) defaultDepth = 0;
      else if ('([{'.includes(c)) defaultDepth++;
      else if (')]}'.includes(c)) defaultDepth--;
    }
    if (c >= '0' && c <= '9') {
      while (identifier(input.charCodeAt(i))) i++;
      state = 'value';
      continue;
    }
    if (identifier(input.charCodeAt(start))) {
      if (state === 'signature') bareParameters = true;
      const parameter = !suspended.length && !defaultDepth && (parameters > 0 || bareParameters);
      if (parameter) defaultDepth = 1;
      while (identifier(input.charCodeAt(i))) i++;
      if ((input[i] === '?' || input[i] === '!') && input[i + 1] !== '=') i++;
      if (state === 'definition') {
        if (input[i] === '=') i++;
        state = 'signature';
      } else if (state === 'member') state = 'method';
      else if (input[i] === ':' && input[i + 1] !== ':') {
        if (parameter) locals?.bind(input.slice(start, i));
        i++;
        state = 'start';
      } else {
        const name = input.slice(start, i);
        const local = locals?.word(input, name, i, state === 'start', parameter);
        if (name === 'def') state = 'definition';
        else if (name === 'return' || name === 'break' || name === 'next' || name === 'rescue') state = 'exit';
        else if (name === 'undef') {
          undef = true;
          state = 'start';
        } else if (beforeValue.has(name)) state = 'start';
        else if (local || values.has(name)) state = 'value';
        else state = name.endsWith('!') || name.endsWith('?') ? 'method' : 'call';
      }
      continue;
    }

    const next = input[i];
    const argument =
      (state === 'call' || state === 'method') &&
      (input[start - 1] === ' ' || input[start - 1] === '\t' || input[start - 1] === '\n') &&
      !/[\s=]/.test(next);
    const value = state === 'start' || state === 'exit' || state === 'signature' || argument;
    if (!locals && argument && state === 'call') {
      // A typed percent literal or an indented heredoc normally needs no lookup.
      ambiguous.lastIndex = start;
      if (ambiguous.test(input)) return scan(input, profile, end, new Locals());
    }
    if (state === 'definition' || state === 'member' || (undef && c === '/') || (c === ':' && value && next !== ':')) {
      method.lastIndex = c === ':' ? i : start;
      if (method.test(input)) {
        i = method.lastIndex;
        if (state === 'definition') state = 'signature';
        else state = c === ':' ? 'value' : 'method';
        continue;
      }
    }

    if (c === '`') {
      text = literal(c, true);
    } else if (c === '/') {
      if (value && (!argument || state === 'method' || argumentPattern(input, i))) text = literal('/', true, true);
      else state = 'start';
    } else if (c === '%' && value) {
      percent.lastIndex = start;
      const match = percent.exec(input);
      if (match) {
        i = percent.lastIndex;
        text = literal(match[2], !/[qwis]/.test(match[1]), match[1] === 'r');
      } else state = 'start';
    } else if (c === '?' && value) {
      char.lastIndex = start;
      if (char.test(input)) {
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
      if (parameters === 1) locals?.signature(input, i);
      if (parameters) parameters--;
    } else if (c === ']') state = 'value';
    else if (c === '.' && next === '.') {
      i += input[i + 1] === '.' ? 2 : 1;
      state = 'start';
    } else if (c === '.' || (c === ':' && next === ':')) {
      if (c === ':') i++;
      state = state === 'signature' ? 'definition' : 'member';
    } else {
      if (c === ';') {
        bareParameters = undef = false;
        locals?.endStatement();
      }
      if (c === '=' && state === 'signature') locals?.signature(input, start);
      if (state === 'signature' && (c === '*' || c === '&')) bareParameters = true;
      if (c === '|') locals?.endParams(i);
      state = 'start';
    }
  }
  return found;
}
