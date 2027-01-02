import type { StripOptions } from '../../../index.js';
import type { Scan } from '../comments.js';
import { languages } from '../languages.js';
import { jsxByName } from '../scanner/scan.js';
import { scanBatch } from './batch.js';
import { scanDockerfile } from './dockerfile.js';
import { hcl } from './hcl.js';
import { scanMakefile } from './makefile.js';
import { tokenizeMarkup } from './markup.js';
import { scanMatlab } from './matlab.js';
import { nix } from './nix.js';
import { scanPerl } from './perl.js';
import { scanPowershell } from './powershell.js';
import { tokenizePython } from './python.js';
import { tokenizeRuby } from './ruby.js';
import { scanSass } from './sass.js';
import { scanShell } from './shell.js';
import { tokenizeSql } from './sql.js';
import { type Strings, strings } from './strings.js';
import { scanYaml } from './yaml.js';

type Language = (typeof languages)[string];
export type TableReader = (input: string, profile: Profile, end: number) => number[];
interface Rules {
  tokenize?: (input: string, profile: Profile, end: number, table: TableReader) => number[];
  sfc?: 'vue' | 'svelte';
  separateTokens?: boolean;
  separateWords?: boolean;
  extraText?: string;
  hashbang?: boolean;
  escapeOutside?: boolean;
  longBrackets?: string;
  multilineLine?: boolean;
}
type Markers = Rules & { outside: string[]; inside: string[]; strings?: Strings };

// Prefixes to probe for line and block comments outside a block, and for
// closing or nested delimiters inside one. Aliases share a language object.
const markers = new Map<Language, Markers>();
function register(language: Language, outside: string[], inside: string[] = [], strings?: Strings, rules: Rules = {}) {
  markers.set(language, { outside, inside, strings, hashbang: outside.includes('#'), ...rules });
}
register(languages.sql, ['--', '/*'], [], strings.sql, {
  tokenize: tokenizeSql,
  separateTokens: true,
  extraText: '[',
});
register(languages.ada, ['--'], [], strings.ada, { escapeOutside: false });
register(languages.apl, ['⍝'], [], strings.apl, { escapeOutside: false });
const parenBlocks = { escapeOutside: false, separateWords: false };
register(languages.applescript, ['(*'], ['*)', '(*'], strings.applescript, parenBlocks);
register(languages.pascal, ['(*'], ['*)', '(*'], strings.pascal, parenBlocks);
register(languages.ocaml, ['(*'], ['*)', '(*'], strings.ocaml, parenBlocks);
register(languages.haskell, ['--', '{-'], ['-}', '{-'], strings.haskell, {
  hashbang: true,
  escapeOutside: false,
});
for (const lang of [languages.html, languages.xml]) {
  register(lang, ['<!--'], [], undefined, { tokenize: tokenizeMarkup });
}
for (const sfc of ['vue', 'svelte'] as const) {
  register(languages[sfc], ['<!--'], [], undefined, { tokenize: tokenizeMarkup, sfc });
}
register(languages.lua, ['--'], [']'], strings.lua, { longBrackets: '--' });
register(languages.matlab, ['%', '...'], ['%}', '%{'], undefined, { hashbang: true });
register(languages.perl, ['#', '=']);
register(languages.php, ['#', '//', '/*'], ['*/'], strings.php);
register(languages.python, ['#', '"""', "'''"], [], strings.python, {
  tokenize: tokenizePython,
  separateWords: false,
  extraText: '()[]{}\n',
});
register(languages.ruby, ['#', '=begin'], [], undefined, { tokenize: tokenizeRuby });
register(languages.shell, ['#']);
register(languages.yaml, ['#']);
register(languages.shebang, ['#!'], [], strings.shebang);
register(languages.go, ['//', '/*'], ['*/'], strings.go);
register(languages.c, ['//', '/*'], ['*/'], strings.c);
register(languages.css, ['/*'], ['*/'], strings.css);
register(languages.sass, ['//', '/*'], ['*/'], strings.sass, { multilineLine: true });
register(languages.scss, ['//', '/*'], ['*/'], strings.sass);
register(languages.less, ['//', '/*'], ['*/'], strings.less);
register(languages.java, ['//', '/*'], ['*/'], strings.java);
register(languages.csharp, ['//', '/*'], ['*/'], strings.csharp);

for (const name of ['rust', 'kotlin', 'dart', 'swift'] as const) {
  register(languages[name], ['//', '/*'], ['*/', '/*'], strings[name]);
}

register(languages.elixir, ['#'], [], strings.elixir);
register(languages.toml, ['#'], [], strings.toml);
register(languages.dockerfile, ['#']);
register(languages.makefile, ['#'], [], undefined, { multilineLine: true });
register(languages.cmake, ['#'], [']'], strings.cmake, { longBrackets: '#' });
register(languages.hcl, ['#', '//', '/*'], ['*/'], hcl);
register(languages.nix, ['#', '/*'], ['*/'], nix);

register(languages.graphql, ['#'], [], strings.graphql);

register(languages.zig, ['//'], [], strings.zig, { hashbang: true, escapeOutside: false });

register(languages.scala, ['//', '/*'], ['*/', '/*'], strings.scala, {
  hashbang: true,
  escapeOutside: false,
});

register(languages.groovy, ['//', '/*'], ['*/'], strings.groovy, {
  hashbang: true,
  escapeOutside: false,
});

register(languages.r, ['#'], [], strings.r);
register(languages.batch, ['R', 'r', '::'], [], undefined, { hashbang: true });
register(languages.powershell, ['#']);

const scanners = new Map<Language, Scan>([
  [languages.shell, scanShell],
  [languages.yaml, scanYaml],
  [languages.dockerfile, scanDockerfile],
  [languages.makefile, scanMakefile],
  [languages.perl, scanPerl],
  [languages.powershell, scanPowershell],
  [languages.matlab, scanMatlab],
  [languages.batch, scanBatch],
  [languages.sass, scanSass],
]);

// Fold character codes into 128 buckets, including APL's ⍝. A collision
// only adds a probe: the tokenizer still checks the original character.
export const MASK = 127;
function table(prefixes: string[], extra: string) {
  const chars = new Uint8Array(MASK + 1);
  let pattern = '';
  let paren = '';
  for (const prefix of [...prefixes, ...extra]) {
    const code = prefix.charCodeAt(0);
    chars[code & MASK] = 1;
    // Skip ordinary parentheses in OCaml and Pascal.
    // The bounded text ends just after the ( of the final opener.
    if (prefix === '(*') paren += '\\((?=\\*|$)|';
    else if (prefix === '*)') paren += '\\*(?=\\))|';
    else pattern += `\\u${code.toString(16).padStart(4, '0')}`;
  }
  return { chars, next: new RegExp(`${paren}[${pattern}]`, 'g') };
}

function sticky(regex?: RegExp) {
  return regex && new RegExp(regex.source.replace(/^\^/, ''), 'y');
}

function setup(lang: Language) {
  const known = markers.get(lang);
  if (!known) throw new Error('Missing language profile');
  const { outside, inside } = known;
  const markup = lang === languages.php ? { start: '<?', end: '?>' } : undefined;
  const text = `\\${Object.keys(known.strings ?? {}).join('')}`;
  return {
    hashbang: known.hashbang,
    escapeOutside: known.escapeOutside ?? true,
    sfc: known.sfc,
    longBrackets: known.longBrackets,
    multilineLine: known.multilineLine,
    scan: scanners.get(lang),
    tokenize: known.tokenize,
    open: sticky(lang.BLOCK_OPEN_REGEX),
    close: sticky(lang.BLOCK_CLOSE_REGEX),
    line: sticky(lang.LINE_REGEX),
    protectedLines: lang.PROTECTED_LINE_COMMENTS,
    nested: lang.NESTED_BLOCK_COMMENTS,
    strings: known.strings,
    separateTokens: known.separateTokens,
    separateWords: known.separateWords ?? (!!known.strings && !!lang.BLOCK_OPEN_REGEX),
    markup,
    customProperties: lang === languages.scss || lang === languages.less,
    xml: lang === languages.xml,
    markers: outside,
    text: table(outside, text + (known.extraText ?? '') + (markup?.end[0] ?? '')),
    block: table(inside, lang === languages.ocaml ? text : '\\'),
  };
}

export type Profile = ReturnType<typeof setup>;
const cache = new Map<Language, Profile>();

export function languageName({ language }: StripOptions) {
  if (language === undefined || language === null) return 'javascript';
  if (typeof language !== 'string') throw new TypeError('Expected options.language to be a string');
  return language.toLowerCase();
}

export function profile(options: StripOptions) {
  const name = languageName(options);
  if (jsxByName.has(name)) return null;
  const lang = languages[name];
  if (typeof lang === 'undefined') throw new Error(`Language "${name}" is not supported by strip-comments`);
  let value = cache.get(lang);
  if (!value) {
    value = setup(lang);
    cache.set(lang, value);
  }
  return value;
}
