import type { StripOptions } from '../../../index.js';
import { languages } from '../languages.js';
import { scanBatch } from './batch.js';
import { scanDockerfile } from './dockerfile.js';
import { scanMakefile } from './makefile.js';
import { scanMatlab } from './matlab.js';
import { scanPerl } from './perl.js';
import { scanPowershell } from './powershell.js';
import { scanShell } from './shell.js';
import { type Strings, strings } from './strings.js';
import { scanYaml } from './yaml.js';

type Language = (typeof languages)[string];
interface Rules {
  hashbang?: boolean;
  escapeOutside?: boolean;
  // Older profiles give preserveNewlines precedence over keepProtected.
  respectBlockOptions?: boolean;
  longBrackets?: string;
  scanLine?: RegExp;
  multilineLine?: boolean;
}
type Markers = Rules & { outside: string[]; inside: string[]; strings?: Strings };

// Prefixes to probe for line and block comments outside a block, and for
// closing or nested delimiters inside one. Aliases share a language object.
const markers = new Map<Language, Markers>();
function register(language: Language, outside: string[], inside: string[] = [], strings?: Strings, rules: Rules = {}) {
  markers.set(language, { outside, inside, strings, hashbang: outside.includes('#'), ...rules });
}
register(languages.sql, ['--'], [], strings.sql);
register(languages.ada, ['--']);
register(languages.apl, ['⍝']);
register(languages.applescript, ['(*'], ['*)', '(*']);
register(languages.haskell, ['--', '{-'], ['-}', '{-'], strings.haskell, {
  hashbang: true,
  escapeOutside: false,
});
register(languages.html, ['<!--'], ['-->']);
register(languages.xml, ['<!--'], ['-->']);
register(languages.javascript, ['//', '/*'], ['*/']);
register(languages.lua, ['--'], [']'], strings.lua, { longBrackets: '--' });
register(languages.matlab, ['%', '...'], ['%}', '%{'], undefined, { hashbang: true });
register(languages.perl, ['#', '=']);
register(languages.php, ['#', '//', '/*'], ['*/'], strings.php);
register(languages.python, ['#', '"""', "'''"], ['"""', "'''"], strings.python);
register(languages.ruby, ['#', '=begin'], ['=end'], strings.ruby);
register(languages.shell, ['#'], [], undefined, { scanLine: /^#.*/s });
register(languages.yaml, ['#'], [], undefined, { scanLine: /^#.*/s });
register(languages.shebang, ['#!']);
register(languages.go, ['//', '/*'], ['*/'], strings.go);
register(languages.c, ['//', '/*'], ['*/'], strings.c);
register(languages.css, ['/*'], ['*/'], strings.css);
register(languages.sass, ['//', '/*'], ['*/'], strings.sass);
register(languages.less, ['//', '/*'], ['*/'], strings.less);
register(languages.java, ['//', '/*'], ['*/'], strings.java);
register(languages.csharp, ['//', '/*'], ['*/'], strings.csharp);

for (const name of ['rust', 'kotlin', 'dart', 'swift'] as const) {
  register(languages[name], ['//', '/*'], ['*/', '/*'], strings[name]);
}

register(languages.elixir, ['#'], [], strings.elixir);
register(languages.toml, ['#'], [], strings.toml);
register(languages.dockerfile, ['#'], [], undefined, { scanLine: /^#(!?).*/s });
register(languages.makefile, ['#'], [], undefined, { scanLine: /^#(!?).*/s, multilineLine: true });
register(languages.cmake, ['#'], [']'], strings.cmake, { longBrackets: '#', respectBlockOptions: true });
register(languages.hcl, ['#', '//', '/*'], ['*/'], strings.hcl, { respectBlockOptions: true });
register(languages.nix, ['#', '/*'], ['*/'], strings.nix, { respectBlockOptions: true });

register(languages.graphql, ['#'], [], strings.graphql);

register(languages.zig, ['//'], [], strings.zig, { hashbang: true, escapeOutside: false });

register(languages.scala, ['//', '/*'], ['*/', '/*'], strings.scala, {
  hashbang: true,
  escapeOutside: false,
  respectBlockOptions: true,
});

register(languages.groovy, ['//', '/*'], ['*/'], strings.groovy, {
  hashbang: true,
  escapeOutside: false,
  respectBlockOptions: true,
});

register(languages.r, ['#'], [], strings.r, { respectBlockOptions: true });
register(languages.batch, ['R', 'r', '::'], [], undefined, { hashbang: true, respectBlockOptions: true });
register(languages.powershell, ['#'], [], undefined, { respectBlockOptions: true });

export type Scan = (
  input: string,
  offset: number,
  comment: (start: number, end: number, openEnd?: number, closeStart?: number) => void,
) => void;
const scanners = new Map<Language, Scan>([
  [languages.shell, scanShell],
  [languages.yaml, scanYaml],
  [languages.dockerfile, scanDockerfile],
  [languages.makefile, scanMakefile],
  [languages.perl, scanPerl],
  [languages.powershell, scanPowershell],
  [languages.matlab, scanMatlab],
  [languages.batch, scanBatch],
]);

const AFTER_DOCSTRING = /[ \t]*(?:[;#\r\n]|$)/y;

/** A triple-quoted string that is a statement of its own, not an argument or operand. */
function isDocstring(input: string, pos: number, end: number) {
  if (!input.startsWith('"""', pos) && !input.startsWith("'''", pos)) return false;
  AFTER_DOCSTRING.lastIndex = end;
  return AFTER_DOCSTRING.test(input);
}

// Preserve the original parser's probe characters for custom languages.
function legacyMarkers(lang: Language) {
  const chars = [...'/*-#({%=]⍝<>\r\n\'"`'];
  for (const regex of [lang.BLOCK_OPEN_REGEX, lang.LINE_REGEX]) {
    if (!regex) continue;
    const first = regex.source.replace(/^\^/, '')[0];
    if (first && first !== '\\' && first !== '[') chars.push(first);
  }
  return chars;
}

// Fold character codes into 128 buckets, including APL's ⍝. A collision
// only adds a probe: the tokenizer still checks the original character.
export const MASK = 127;
function table(prefixes: string[], extra: string) {
  const chars = new Uint8Array(MASK + 1);
  let pattern = '';
  for (const prefix of [...prefixes, ...extra]) {
    const code = prefix.charCodeAt(0);
    chars[code & MASK] = 1;
    pattern += `\\u${code.toString(16).padStart(4, '0')}`;
  }
  return { chars, next: new RegExp(`[${pattern}]`, 'g') };
}

function sticky(regex?: RegExp) {
  return regex && new RegExp(regex.source.replace(/^\^/, ''), 'y');
}

const xmlText = { open: /<!\[CDATA\[/, section: /<!\[CDATA\[[\s\S]*?(?:\]\]>|$)/y };
const htmlText = {
  open: /<(?:script|style|textarea|title|xmp)(?=[\s/>])/i,
  section: /<(script|style|textarea|title|xmp)(?=[\s/>])[^>]*(?:>[\s\S]*?(?:<\/\1\s*>|$)|$)/iy,
};

function setup(lang: Language) {
  const known = markers.get(lang);
  const outside = known ? known.outside : legacyMarkers(lang);
  const inside = known ? known.inside : outside;
  const sources = [lang.BLOCK_OPEN_REGEX, lang.BLOCK_CLOSE_REGEX].filter(Boolean);
  const lineStart = !!lang.BLOCK_REQUIRES_LINE_START;
  const newline = lineStart ? '\n' : '';
  const markup = lang === languages.php ? { start: '<?', end: '?>' } : undefined;
  const brackets = lang === languages.python ? '()[]{}' : '';
  const text = `${brackets}\\${known?.strings ? Object.keys(known.strings).join('') : '\'"`'}`;
  return {
    hashbang: known?.hashbang,
    escapeOutside: known?.escapeOutside ?? true,
    respectBlockOptions: known?.respectBlockOptions,
    sfc: lang === languages.vue,
    longBrackets: known?.longBrackets,
    scanLine: known?.scanLine,
    multilineLine: known?.multilineLine,
    scan: scanners.get(lang),
    open: sticky(lang.BLOCK_OPEN_REGEX),
    close: sticky(lang.BLOCK_CLOSE_REGEX),
    line: sticky(lang.LINE_REGEX),
    nested: lang.NESTED_BLOCK_COMMENTS,
    lineStart,
    strings: known?.strings,
    separateWords: !!known?.strings && !!lang.BLOCK_OPEN_REGEX && lang !== languages.python && lang !== languages.ruby,
    markup,
    rawText: lang === languages.xml ? xmlText : lang === languages.html ? htmlText : undefined,
    isDocstring: lang === languages.python ? isDocstring : undefined,
    triple: sources.length > 0 && sources.every((regex) => regex && /"""|'''/.test(regex.source)),
    markers: known && outside,
    legacy: known ? undefined : new Set([...outside, '\\']),
    text: table(outside, text + newline + (markup?.end[0] ?? '')),
    block: table(inside, `\\${newline}`),
    textTree: table(outside, `${text}${markup?.end[0] ?? ''}\r\n`),
    blockTree: table(inside, '\\\r\n'),
  };
}

export type Profile = ReturnType<typeof setup>;
const cache = new Map<Language, Profile>();

export function profile(options: StripOptions) {
  const name = (options.language || 'javascript').toLowerCase();
  if (name === 'js-scanner') return null;
  const lang = languages[name];
  if (typeof lang === 'undefined') throw new Error(`Language "${name}" is not supported by strip-comments`);
  let value = cache.get(lang);
  if (!value) {
    value = setup(lang);
    cache.set(lang, value);
  }
  return value;
}
