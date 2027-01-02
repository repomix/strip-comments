import * as fc from 'fast-check';
import type { StripOptions } from '../../index.js';
import { profiles, scannerLanguages } from '../compat/results.mts';

// Keep these independent of what the current scanner recognizes. A deleted
// or narrowed rule must still be exercised. Strings close with the same text.
type Pair = [open: string, close: string];
type Form = string | Pair;
type Groups = Record<string, Form[]>;

const line = (open: string): Pair => [open, ''];
const quotes = ['"', "'"];
const backtick = [...quotes, '`'];
const triples = ['"""', "'''"];
const blocks: Pair[] = [['/*', '*/']];
const slash = [line('//'), ...blocks];
const hash = [line('#')];
const dash = [line('--')];
const markup: Pair[] = [['<!--', '-->']];
const brackets: Record<string, string> = { '(': ')', '[': ']', '{': '}', '<': '>' };
const punctuation = Array.from({ length: 94 }, (_, i) => String.fromCharCode(33 + i)).filter(
  (c) => !/[a-z0-9]/i.test(c),
);

function prefixed(prefixes: string[], delimiters: string[], suffix = ''): Pair[] {
  return prefixes.flatMap((prefix) =>
    delimiters.map((open): Pair => [prefix + open, (brackets[open] ?? open) + suffix]),
  );
}

function heredocs(prefixes: string[], tags = ['T', '"T"', "'T'", 'tag', '文字']): Pair[] {
  return prefixes.flatMap((prefix) =>
    tags.map((tag): Pair => [prefix + tag + '\n', '\n' + tag.replace(/['"`\\]/g, '')]),
  );
}

const levels = ['', '=', '==', '='.repeat(16)];
const long = (prefix: string): Pair[] => levels.map((level) => [prefix + '[' + level + '[', ']' + level + ']']);
const tags = (...names: string[]): Pair[] => names.map((name) => ['<' + name + '>', '</' + name + '>']);
const hashes = ['#', '##', '#'.repeat(16)];
const heredocTags = ['T', '"T"', "'T'", '`T`', 'tag', '文字'];
const operator = [line('/'), line('%'), line('<<')];
const js = { quotes: backtick, regex: ['/'], jsx: tags('p') };

const jinja: Pair = ['{#', '#}'];
const erb: Pair = ['<%=', '%>'];

// Group by lexical construct, so a PR can explain each change separately.
function rules(comments: Pair[], literals: Groups, interpolation = '${x}', extra: string[] = []) {
  return { comments, groups: { ...literals, comments } as Groups, interpolation, extra };
}

const component = rules(markup, {
  quotes: backtick,
  sections: [
    ...tags('script', 'style', 'textarea'),
    ['<script lang="ts">', '</script>'],
    ['<style lang="scss">', '</style>'],
    ['<style lang="sass">', '</style>'],
  ],
});

const syntax: Record<keyof typeof profiles | 'javascript', ReturnType<typeof rules>> = {
  ada: rules(dash, { quotes }),
  apl: rules([line('⍝')], { quotes }),
  applescript: rules([['(*', '*)']], { quotes: [...backtick, '|'] }),
  pascal: rules([['(*', '*)']], { quotes: backtick }),
  ocaml: rules([['(*', '*)']], {
    quotes: backtick,
    raw: [
      ['{|', '|}'],
      ['{id|', '|id}'],
      ['{%ext|', '|}'],
    ],
  }),
  javascript: rules(slash, js),
  c: rules(slash, {
    quotes: [...quotes, ...prefixed(['u8', 'u', 'U', 'L'], quotes)],
    raw: ['R', 'u8R', 'uR', 'UR', 'LR'].flatMap((prefix) =>
      ['', 'tag'].map((tag): Pair => [prefix + '"' + tag + '(', ')' + tag + '"']),
    ),
  }),
  java: rules(slash, { quotes: [...quotes, '"""'] }),
  go: rules(slash, { quotes: backtick, directive: [line('//go:')] }),
  csharp: rules(
    slash,
    {
      quotes: [...quotes, ...prefixed(['@', '$', '@$', '$@'], ['"'])],
      raw: prefixed(['', '$', '$$', '$'.repeat(16)], ['"""', '""""', '"'.repeat(16)]),
    },
    '{x}',
  ),
  rust: rules(slash, {
    quotes: [...quotes, ...prefixed(['b', 'c'], quotes)],
    raw: ['', ...hashes].flatMap((h) =>
      prefixed(
        ['r', 'br', 'cr'].map((p) => p + h),
        ['"'],
        h,
      ),
    ),
  }),
  kotlin: rules(slash, { quotes: [...backtick, '"""'] }),
  dart: rules(slash, { quotes: [...quotes, ...triples], raw: prefixed(['r'], [...quotes, ...triples]) }),
  swift: rules(
    slash,
    {
      quotes: ['"', '"""', '`'],
      raw: hashes.flatMap((h) => prefixed([h], ['"', '"""'], h)),
      regex: ['/', ...hashes.flatMap((h) => prefixed([h], ['/'], h))],
      operator: [line('/')],
    },
    '\\(x)',
    ['in', 'try'],
  ),
  css: rules(blocks, { quotes, url: [['url(', ')']] }),
  sass: rules(slash, { quotes, url: [['url(', ')']] }, '#{x}'),
  scss: rules(slash, { quotes, url: [['url(', ')']] }, '#{x}'),
  less: rules(slash, { quotes: backtick, url: [['url(', ')']] }, '@{x}'),
  html: rules(markup, { quotes: backtick, raw: tags('script', 'style', 'textarea', 'title', 'xmp') }),
  xml: rules(markup, { quotes: backtick, raw: [['<![CDATA[', ']]>']] }),
  vue: component,
  svelte: component,
  haskell: rules([...dash, ['{-', '-}']], {
    quotes: [...quotes, '"""', ['[q|', '|]'], ['[|', '|]'], ['[||', '||]']],
    directive: [['{-#', '#-}'], ['{- stack', '-}'], line('-- stack ')],
  }),
  lua: rules([...dash, ...long('--')], { quotes: backtick, long: long('') }),
  matlab: rules(
    [line('%'), line('...'), ['%{\n', '\n%}'], line('#'), ['#{\n', '\n#}']],
    { quotes, transpose: [line("'"), line(".'")] },
    '%s',
    ['case', 'disp', '@(x)'],
  ),
  python: rules(
    hash,
    {
      quotes: [...quotes, ...triples],
      prefixed: prefixed(['r', 'b', 'u', 'br', 'rb', 'f', 't', 'fr', 'rf', 'tr', 'rt'], [...quotes, ...triples]),
    },
    '{x}',
  ),
  php: rules(
    [...hash, ...slash],
    {
      quotes: backtick,
      heredoc: heredocs(['<<<']),
      tags: [
        ['<?php ', '?>'],
        ['#[', ']'],
      ],
    },
    '{$x}',
  ),
  ruby: rules(
    [...hash, ['=begin\n', '\n=end']],
    {
      template: [
        ['{{#if ', '}}'],
        ['{{#unless ', '}}'],
        ['{{~#each ', '}}'],
      ],
      quotes: [...backtick, line('?'), line('$'), line('__END__\n')],
      regex: ['/', ['/', '/x']],
      percent: prefixed(['%'], punctuation),
      typedPercent: prefixed(
        [...'qQwWiIrxs'].map((c) => '%' + c),
        punctuation,
      ),
      heredoc: heredocs(['<<', '<<-', '<<~'], heredocTags),
      operator,
    },
    '#{x}',
    ['if', 'when', 'split', 'x?', 'x!', 'x.y', 'x1.y2', 'x =', 'x =~', 'f(', 'def f(x)', 'x:'],
  ),
  perl: rules(
    [...hash, ['=pod\n', '\n=cut']],
    {
      quotes: [...backtick, '/', line('$'), line('__END__\n'), line('__DATA__\n'), ['format =\n', '\n.']],
      quoted: prefixed(['q', 'qq', 'qw', 'qx', 'qr', 'm'], punctuation),
      replacement: prefixed(['s', 'tr', 'y'], punctuation).map(([open, close]) => [
        open,
        close + (brackets[open.slice(-1)] ? open.slice(-1) : '') + 'x' + close,
      ]),
      heredoc: heredocs(['<<', '<<~'], [...heredocTags, '\\T']),
      operator,
    },
    '$#xs',
    ['split', 'print', 'x =~'],
  ),
  sql: rules(
    [...dash, ...blocks],
    {
      template: [jinja, ['{{', '}}'], ['{%', '%}'], ['{#--', '--#}'], ["{# don't -- ", '#}']],
      quotes: [...backtick, ...prefixed(['N', 'E', 'B', 'X', 'R'], ["'"]), ["r'''", "'''"], ["ESCAPE '", "'"]],
      bracket: [['[', ']']],
      oracle: prefixed(["q'", "NQ'"], punctuation, "'"),
      dollar: ['$$', '$tag$'],
      copy: [['COPY t FROM STDIN;\n', '\n\\.']],
    },
    'x',
    ['SELECT', 'FROM', 'WHERE', 'ARRAY'],
  ),
  shebang: rules([line('#!')], { quotes: backtick }),
  shell: rules(hash, {
    template: [erb, ['<%= "$(#{', '})" %>']],
    quotes: [...backtick, ...prefixed(['$'], quotes)],
    expansion: [
      ['$(', ')'],
      ['$((', '))'],
      ['${', '}'],
    ],
    heredoc: heredocs(['<<', '<<-'], ['T', "'T'", '"T"', '\\T']),
  }),
  yaml: rules(hash, {
    quotes,
    scalar: [line('|\n  '), line('>\n  ')],
    template: [
      ['{{', '}}'],
      ['{%', '%}'],
      ['{#', '#}'],
      ['<%', '%>'],
      ['<%=', '%>'],
    ],
  }),
  elixir: rules(
    hash,
    {
      quotes: [...quotes, ['"""\n', '\n"""'], ["'''\n", "\n'''"], line('?')],
      sigil: prefixed(['~r', '~s', '~S', '~ABC'], [...quotes, '/', '|', ...Object.keys(brackets), ...triples]),
    },
    '#{x}',
  ),
  toml: rules(hash, { template: [jinja, ['<%#', '%>']], quotes: [...quotes, ...triples] }),
  dockerfile: rules(hash, { template: [jinja], quotes, heredoc: heredocs(['<<', '<<-']) }, '$x', ['RUN']),
  makefile: rules(hash, {
    template: [jinja],
    quotes,
    expansion: [['$(', ')'], ['${', '}'], ['define x\n', '\nendef'], line('\t')],
  }),
  cmake: rules([...hash, ...long('#')], { quotes: ['"'], long: long('') }),
  hcl: rules([...hash, ...slash], {
    template: [jinja, ['{%', '%}'], erb, ['"<%= "#{dir}/', '" %>"'], ['{{/*', '*/}}'], ['{{- /*', '*/ -}}']],
    quotes: ['"'],
    heredoc: heredocs(['<<', '<<-'], ['T']),
  }),
  nix: rules([...hash, ...blocks], { quotes: ['"', "''"], uri: [line('https://')] }),
  graphql: rules(hash, { template: [['{{#', '}}'], ['{{~#if ', '}}'], erb], quotes: ['"', '"""'] }),
  zig: rules([line('//')], { quotes: [...quotes, line('\\\\')] }),
  scala: rules(slash, {
    xml: [
      ['<url>https://', '</url>'],
      ['<connection>scm:git:git://', '</connection>'],
      ['<description>See https://', '</description>'],
    ],
    quotes: [...backtick, '"""', ...prefixed(['s', 'raw', 'f'], ['"', '"""'])],
    directive: [line('//>')],
  }),
  groovy: rules(
    slash,
    { quotes: [...quotes, ...triples], slashy: ['/', ['$/', '/$']], operator: [line('/')] },
    '${x}',
    ['assert', 'case', 'throw', 'in', 'x++'],
  ),
  r: rules(hash, {
    quotes: [...backtick, '%'],
    raw: quotes.flatMap((q) => ['', '--'].flatMap((d) => prefixed(['r' + q + d, 'R' + q + d], ['(', '[', '{'], d + q))),
  }),
  batch: rules(['REM ', '::', '@rem ', '@::'].map(line), { quotes: ['"'] }),
  powershell: rules(
    [...hash, ['<#', '#>']],
    {
      quotes: [...quotes, ['“', '”'], ['‘', '’'], ['@"\n', '\n"@'], ["@'\n", "\n'@"], ['$(', ')'], ['${', '}']],
    },
    '$(x)',
  ),
};

type Mode = { name: string; rules: ReturnType<typeof rules>; options: StripOptions };

export function* modes(): Generator<Mode> {
  for (const [name, aliases] of Object.entries(profiles)) {
    for (const language of [name, ...aliases]) {
      yield { name: language, rules: syntax[name as keyof typeof profiles], options: { language } };
    }
  }
  for (const language of scannerLanguages) yield { name: language, rules: syntax.javascript, options: { language } };
  for (const jsx of [true, false]) {
    for (const typescript of [true, false]) {
      yield {
        name: 'javascript jsx=' + jsx + ' typescript=' + typescript,
        rules: syntax.javascript,
        options: { language: 'javascript', jsx, typescript },
      };
    }
  }
}

const before = ['', 'x', 'x1', '@x', '$x', 'return', '42', ')', ']', '}', '=', '+', '(', ',', ':', '"a"', "'a'"];
const after = [' + x', ')', ', y', '', null];

// A file can end inside a literal, inside a comment, or after an escape.
// Use the independent release grammar even when a profile rule disappears.
export function fragments({ rules: { comments, groups, interpolation } }: Mode) {
  const pairs = Object.values(groups)
    .flat()
    .map((form): Pair => (typeof form === 'string' ? [form, form] : form));
  const [marker, end] = comments[0];
  const token = fc.constantFrom(
    ...pairs.flat(),
    interpolation,
    marker,
    '\\',
    '"',
    "'",
    '\u2028',
    '\u2029',
    '\r',
    '\r\n',
    '\n',
    '雪',
    '😀',
    '\ud800',
    '\udfff',
  );
  const codeUnit = fc.integer({ min: 0, max: 0xffff }).map((n) => String.fromCharCode(n));
  return fc
    .tuple(
      fc.constantFrom(...pairs),
      fc.constantFrom('', 'x = ', marker + ' header' + end + '\r\n'),
      fc.constantFrom('', 'x', 'é', '雪😀', '\ud800', '\udfff', '\u2028', '\u2029', '\r', '\r\n', 'x'.repeat(8192)),
      fc.array(fc.oneof({ weight: 5, arbitrary: token }, codeUnit), { maxLength: 16 }),
      fc.constantFrom('cut', 'escape', 'closed', 'next'),
    )
    .map(([[open, close], prefix, text, parts, ending]) => {
      // Always reach a marker, even when the fast path stops at the last one.
      const body = prefix + open + text + marker + parts.join('');
      if (ending === 'cut') return body;
      if (ending === 'escape') return body + '\\';
      if (ending === 'closed') return body + close;
      return body + close + '\r\n"' + marker + '" ' + marker + ' drop' + end;
    });
}

export function* inputs(
  { name, rules: { comments, groups, interpolation, extra } }: Mode,
  samples: string[] = [],
): Generator<{ group: string; input: string; flags?: StripOptions; method?: 'line' | 'block' | 'first' }> {
  if (name === 'dockerfile') yield { group: 'directives', input: '# syntax=docker/dockerfile:1\n# note' };
  if (name === 'go') yield { group: 'quotes', input: '"\\\r\n//"' };
  if (name === 'rust') yield { group: 'word boundary', input: 'a/**/b' };
  if (name === 'javascript' || name === 'c') {
    yield { group: 'line', method: 'line', input: '/* // */run()' };
    yield { group: 'line', method: 'line', input: '/*a*///b' };
    yield { group: 'block', method: 'block', input: '// /*\nrun()' };
  }
  if (name === 'ruby') {
    yield { group: 'line', method: 'line', input: '=begin\n# doc\n=end\nx # c' };
  }
  const flags = { first: true, keepProtected: true };
  // Start after a newline so a protected # comment is not a hashbang.
  const forms = name === 'python' ? [...comments, ['"""', '"""']] : comments;
  for (const [open, close] of forms) {
    for (const prefix of ['', '!']) {
      const input = `\n${open}${prefix}a${close}\n${open}b${close}\n${open}c${close}`;
      yield { group: 'first', input, flags };
    }
  }
  if (name === 'scala' || name === 'rust') {
    yield { group: 'first', input: '/*! a /* b */ */x/* c *//* d */', flags };
  }
  if (name === 'vue' || name === 'svelte') {
    yield { group: 'first', input: '<style>/*! a */</style><script>/* b *//* c */</script>', flags };
    yield { group: 'first', method: 'first', input: '<!----><script>//</script>' };
  }
  for (const input of samples) yield { group: 'fragments', input };
  yield* expressions(name);
  const [marker, end] = comments[0];
  const next = '\ny = "a ' + marker + ' b" ' + marker + ' drop' + end;
  const bodies = new Set([
    ...comments.map(([token]) => 'a ' + token + ' b'),
    marker + 'x',
    '"',
    "'",
    interpolation,
    '\n' + interpolation + ' ' + marker + ' x\n',
    '" ' + marker + ' x',
    'x\\"' + marker,
    ' 2, "a/b"',
    '2',
    'x',
  ]);
  for (const [kind, forms] of Object.entries(groups)) {
    for (const form of forms) {
      const [open, close] = typeof form === 'string' ? [form, form] : form;
      for (const prefix of [...before, ...extra]) {
        for (const space of ['', ' ']) {
          for (const body of bodies) {
            const first = prefix + space + open + body + close;
            const adjacent = name === 'haskell' && open === '"""' && body.endsWith('"');
            const group = adjacent ? 'adjacent quotes' : kind;
            for (const suffix of after) {
              yield { group, input: suffix === null ? first : first + suffix + next };
            }
          }
        }
      }
    }
  }
}

// The same punctuation can introduce a literal, occur inside another
// delimiter, or stand on its own as an operator. Exercise whole expressions
// as well as the lexical boundaries above.
function* expressions(language: string) {
  if (language === 'shell') yield { group: 'ERB or redirection', input: '<%= "$(#{x})" %>\ntrue) #data" # tail' };
  if (language === 'hcl') {
    yield { group: 'ERB or comment', input: 'begin = "<%=" # %> closes <%=\nurl = "https://example.com"\n' };
    yield { group: 'ERB or comment', input: 'x = "<%= "#{foo}" %>" /*\ny = "#" # tail' };
    yield { group: 'ERB or comment', input: 'x = "<%= "#{foo}" %>" "\ny = "#" # tail' };
  }
  if (language === 'sql') {
    for (const input of [
      'SELECT/**/a',
      'f(a/* x */, b)',
      'f(/**/a/**//**/)/**/;',
      'SELECT [x/*y*/] /* x */a; -- end',
      '/* a /* b */ SELECT 1; */ -- a\nSELECT /* next */2; -- b',
      'COPY t FROM STDIN; -- note\n/* data */\n\\.\n/* real */ SELECT 2; -- end',
      "SELECT /* ' */ $$--data$$;",
      "SELECT /*'*/2--1, 'a\n/*data*/';",
      'SELECT 1-/**/-1',
      'SELECT 1//**/*ptr',
      'a/**//**/b',
      'SELECT /* a /* b */ 1; */',
      'SELECT /* unclosed -- x\nSELECT 1',
      'SELECT /* a -- b */ 1; -- x',
      'SELECT 1 -- /* x\nSELECT 2; /* y */',
    ])
      yield { group: 'block boundaries', input };
    for (const prefix of ['!', 'M!', '+']) {
      yield { group: 'executable SQL', input: `/*${prefix} SELECT 1 -- keep\n */ /* remove */` };
    }
    yield { group: 'drive paths', input: "PRINT 'C:\\logs\\';\nPRINT '--- ready';" };
    yield { group: 'drive paths', input: "/* x */ PRINT 'dir ''D:\\Backup\\''\n-- data\nend';" };
    yield { group: 'client paths', input: "PUT file://dir/* @stage;\nSELECT '*/';" };
    for (const prefix of ['\\copy t from ', 'SPOOL ', 'HOST ls ', '!ls ', 'GET @']) {
      yield { group: 'client paths', input: prefix + 'stage/dir/*\nSELECT /* x */ 1' };
    }
    for (const input of [
      "SELECT 's3://b/*', 'it''s /* text */', N'/*', E'\\'/*'; /* x */",
      "SELECT 'a\\', '/* data */';",
      "SELECT q'[it's /* data */]'; /* x */",
      'SELECT [a/*b], "/* data */", `/* data */`; /* x */',
      'SELECT $$/* data */$$, $tag$/* data */$tag$; /* x */',
      'DO $$ BEGIN /* note */ END $$;',
      'CREATE FUNCTION f() RETURNS int AS $tag$ SELECT /* x */ 1 $tag$ LANGUAGE sql;',
      '{{ "/* data */" }} {% set s = "/*" %} {# /* data */ #} /* x */',
    ])
      yield { group: 'block or literal', input };
    yield { group: 'dbt or dollar quoting', input: "SELECT $$\n{#'--#} --'$$; -- tail" };
    yield { group: 'dbt or dollar quoting', input: "SELECT $$\n{#\n'--\n#}\n--'\n$$; -- tail" };
  }
  if (language === 'ruby') {
    yield { group: 'section or nested hash', input: '{{#if x}} "\n}=>"#"}' };
    yield { group: 'multiline section', input: '{{#if a\nb}}{{/if}}{{#if a\nb}}{{/if}}' };
    yield { group: 'section end after a stray quote', input: '"{{#if "}}{{/if}}" # drop\nx = "# literal" # remove' };
    yield { group: 'template', input: "pod 'a'{{#if v}}, 'b'{{/if}} # drop" };
  }
  if (language === 'ruby' || language === 'perl') {
    const ruby = language === 'ruby';
    const path = ruby ? '"a/b#{x}"' : '"a/b # x"';
    const names = ruby ? ['x', 'x2', 'split', 'return', 'if'] : ['x', 'x2'];
    for (const sigil of ruby ? ['', '@', '@@', '$', 'obj.'] : ['$', '$$', '@$', '%$']) {
      for (const name of names) {
        if (!sigil && ['return', 'if'].includes(name)) continue;
        const value = sigil + name;
        for (const space of ['', ' ']) {
          for (const op of ['/', '%', '<<']) {
            for (const operand of ['3', '"txt"', "'txt'"]) {
              for (const gap of ['', ' ']) {
                const expr = value + gap + op + space + operand;
                yield { group: 'infix ' + op, input: expr + '\n' + path + ' # drop' };
                if (!ruby) yield { group: 'infix ' + op, input: 'print ' + expr + ' if /a#b/;' };
              }
            }
          }
          if (!ruby) continue;
          for (const literal of ['/a#b/', '/ #x/', '"#x"', "'#x'"]) {
            yield { group: 'conditional', input: value + ' ?' + space + literal + ' : nil' };
            if (!sigil) yield { group: 'labels', input: '{' + name + ':' + space + literal + '}' };
          }
        }
      }
    }
    if (ruby) {
      yield* rubyStatements();
      for (const op of ['/', '%', '<<', '+', '*']) {
        for (const [open, close] of [
          ['[', ']'],
          ['f(', ')'],
          ['{x: ', '}'],
        ]) {
          yield { group: 'symbol', input: open + ':' + op + close + '\n' + path + ' # drop' };
        }
      }
    }
  }
  if (language === 'haskell') {
    // Two adjacent string arguments can look like one multiline string.
    for (const first of ['""', '"x"', '"" ""', '""""', '"""a"']) {
      for (const second of ['""', '"y"', '"" ""', '""""']) {
        for (const gap of ['', ' ']) {
          yield { group: 'adjacent quotes', input: 'x=f' + first + gap + second + ' "--"' };
        }
      }
    }
  }
  if (language === 'shell') {
    for (const op of [...'@?!+*']) {
      for (const pattern of ['#', '#*', '##*', '#!*', 'x#*']) {
        for (const sep of ['|', '| ']) {
          const glob = op + '(x*' + sep + pattern + ')';
          yield { group: 'patterns', input: 'case "$v" in ' + glob + ') :;; esac' };
          yield { group: 'patterns', input: '[[ $v == ' + glob + ' ]] # drop' };
        }
      }
    }
  }
  if (language === 'batch') {
    for (const flags of ['', '"usebackq" ']) {
      for (const arg of ['%0', '%~f0', '%~dpnx0', '%1']) {
        for (const q of ['', ...backtick]) {
          yield { group: 'arguments', input: ':: note\nfor /f ' + flags + '%%v in (' + q + arg + q + ') do echo %%v' };
        }
      }
    }
  }
  if (language === 'swift') {
    for (const op of ['/', '*', '+', '-']) {
      for (const lead of ['', '0, ', 'x: ']) {
        for (const tail of [' // note', ', "a/b//c"', ', "a/b/*c"']) {
          yield { group: 'arguments', input: 'f(' + lead + op + ')' + tail };
          yield { group: 'arguments', input: 'f(' + lead + op + tail + ')' };
        }
      }
    }
  }
  if (language === 'sql') {
    for (const q of quotes) {
      const quoted = (s: string) => q + s + q;
      for (const text of [']', '[x]', '/**/', '/* x */', '--', 'x']) {
        const token = quoted(text);
        yield { group: 'arrays', input: 'SELECT ARRAY[' + token + ', ' + quoted('--x') + '];' };
        yield { group: 'arrays', input: 'SELECT ARRAY[' + token + ', -- note\n' + token + '];' };
        for (const command of ['SELECT', 'DO']) {
          yield { group: 'nested', input: '/*' + token + '*/' + command + " '--'" };
        }
      }
      for (const command of ['COPY x FROM STDIN', 'COPY x TO STDOUT', 'SELECT 1']) {
        for (const trailer of [' -- note', '\nSELECT 1; -- note']) {
          yield { group: 'statements', input: 'SELECT ' + quoted(command) + ';' + trailer };
        }
      }
    }
  }
  if (language === 'matlab') {
    for (const indent of ['', ' ']) {
      for (const prefix of ['%', '%!', '%!!', '%!!!']) {
        for (const body of ['test', 'assert (x)', ' x = 1;', ' note']) {
          yield { group: 'comments', input: indent + prefix + body + '\ny = "%"; % drop' };
        }
      }
    }
    // Octave reads test and demo directives even inside block comments.
    for (const marker of ['%', '#']) {
      for (const body of ['%!test\n%! x = 1;', '%!demo\n%! disp(1)', '% note', '# note']) {
        for (const indent of ['', '  ']) {
          yield { group: 'directives', input: marker + '{\n' + indent + body + '\n' + marker + '}' };
        }
      }
    }
  }
  if (language === 'sass') {
    // Indented syntax can end a comment at a dedent without a closing */.
    for (const open of ['/*', '//']) {
      for (const close of ['', ' */']) {
        for (const indent of ['  ', '\t']) {
          for (const comment of ['/* end */', '// end']) {
            yield {
              group: 'indentation',
              input: open + ' start' + close + '\n.x\n' + indent + 'width: 1em\n' + comment,
            };
          }
        }
      }
    }
  }
  if (language === 'sass' || language === 'scss' || language === 'less') {
    for (const space of ['', ' ']) {
      for (const text of ['x', ' x', 'a/*b', ' a/*b', 'https://a', ' https://a', ' "']) {
        for (const tail of ['', '/* end */']) {
          yield { group: 'declarations', input: '.x{width:' + space + '//' + text + '\n 1em; ' + tail + '}' };
        }
      }
    }
  }
  if (language === 'vue' || language === 'svelte') {
    const values = language === 'svelte' ? ['{a > b}', '{a < b}', '{x => x}'] : ['"a > b"', '"a < b"', '"x => x"'];
    for (const tag of ['script', 'style', 'textarea', 'Textarea', 'X']) {
      for (const value of [...values, '">"']) {
        yield { group: 'attributes', input: '<' + tag + ' v=' + value + ' /><!-- note -->' };
      }
      for (const q of quotes) {
        for (const text of ['', 'x']) {
          const content = '<' + tag + '>' + text + '</' + tag + '><!--' + text + '-->';
          yield { group: 'embedded', input: '<a b=' + q + content + q + '/>' };
        }
      }
    }
  }
}

function* rubyStatements() {
  for (const gap of ['', ' ']) {
    for (const char of ['#', ',', '/']) {
      yield { group: 'quotes', input: 'v ==' + gap + '?' + char + ' # drop' };
    }
    for (const op of ['/', '%', '+']) {
      yield { group: 'operator', input: 'f(' + gap + ':' + op + ').g("a/b#c") # drop' };
    }
  }
  for (const call of ['s.sub', 's.gsub', 'assert_equal', 'assert_match', 'refute_match', 'f']) {
    for (const literal of ['%r%a#b%', '%q;a#b;', '%q!a#b!']) {
      yield { group: 'typedPercent', input: call + ' ' + literal + ', x # drop' };
    }
  }

  // A recognized opener can change how the next literal or operator is read.
  // Follow each pair with interpolation to expose shifted quote boundaries.
  const next = '\nputs "v.#{x}"';
  for (const quote of quotes) {
    for (const delim of ['%', ';', '@']) {
      for (const replacement of ['q', 'Q']) {
        for (const pattern of ['a/b', 'a+/b']) {
          const pair = '%r' + delim + pattern + delim + ', %' + replacement + delim + 'x=' + quote + '/y' + delim;
          yield { group: 'percent arguments', input: 's.gsub(' + pair + ')' + next };
        }
      }
    }
    for (const flags of ['x', 'mx', '']) {
      for (const method of ['sub', 'gsub']) {
        const pattern = 'r = /\na=' + quote + '?b\n/' + flags;
        yield { group: 'consecutive patterns', input: pattern + '\ns.' + method + ' /[' + quote + '\\\\]/, ""' + next };
      }
    }
  }
  for (const flags of ['x', 'mx', '']) {
    for (const char of ['#', '/', ',']) {
      yield { group: 'character replacement', input: 's.gsub(/\na\n/' + flags + ', ?' + char + ')' };
    }
  }
  for (const end of [': ', ' = ', ', ', ' ']) {
    for (const dir of ['ex', 'x', 'lib']) {
      yield { group: 'pattern before path', input: 'f(/a\nb' + end + '/)\nputs "a/' + dir + '/#{x}"' };
    }
  }
  for (const char of [',', '\\,', '\\;']) {
    for (const space of ['', ' ']) {
      for (const pattern of [',', ',\\s*']) {
        yield {
          group: 'ternary separator',
          input: 's.split(x ? ?' + char + ' :' + space + '/' + pattern + '/).map { |v| "a/#{v}" }',
        };
      }
    }
  }
  for (const name of ['s', 'x', 'q', 'n']) {
    for (const gap of ['', ' ']) {
      yield { group: 'continued format', input: 'k = "%s" \\\n  %' + gap + name + '.strip' + next };
    }
  }
}
