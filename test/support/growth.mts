import type { StripOptions } from '../../index.js';
import { modes } from './release-inputs.mts';

export const sectionOpeners = ['<!--', '<script ', '<style ', '<script>', '<style>'];

export function checkRepeated(options: StripOptions, unit: string, marker: string, run: (input: string) => void) {
  // Without a marker strip can return early without visiting any literal.
  const small = unit.repeat(1025) + '\n' + marker;
  const large = unit.repeat(8193) + '\n' + marker;
  const time = (input: string) => {
    const start = performance.now();
    run(input);
    return performance.now() - start;
  };
  // Warm both sizes, then compare equal total input lengths. Retry spikes
  // before failing so a GC pause or a descheduled runner cannot decide it.
  time(small);
  time(large);
  for (let trial = 0; trial < 3; trial++) {
    let short = 0;
    for (let i = 0; i < 8; i++) short += time(small);
    const long = time(large);
    if (long < 2 || long < 3 * short) break;
    if (trial === 2)
      throw new Error(
        JSON.stringify(options) +
          ' ' +
          JSON.stringify(unit) +
          ': 8x1025 took ' +
          short.toFixed(2) +
          'ms, 8193 took ' +
          long.toFixed(2) +
          'ms',
      );
  }
}

export function checkGrowth(strip: typeof import('../../index.js').default) {
  let checked = 0;
  function check(options: StripOptions, unit: string, marker: string, prefix = '') {
    checkRepeated(options, unit, marker, (input) => strip(prefix + input, options));
    checked++;
  }

  check({ language: 'c', preserveNewlines: true }, '/*' + 'a'.repeat(64) + '*/', '');

  for (const { rules, options } of modes()) {
    const units = new Set<string>();
    for (const form of Object.values(rules.groups).flat()) {
      const [open, close] = typeof form === 'string' ? [form, form] : form;
      units.add(open);
      units.add(open + 'a' + close + '\n');
    }
    if (options.language === 'vue' || options.language === 'svelte') for (const open of sectionOpeners) units.add(open);
    for (const unit of units) check(options, unit, rules.comments[0][0]);
  }
  for (const language of ['html', 'xml', 'vue', 'svelte']) {
    for (const unit of ['<a x="', '<a x="<!-- keep -->">', '<!-->', '<script x="{', '<%=', '{{', '<?php ']) {
      check({ language }, unit, '<!-- drop -->');
    }
  }
  for (const unit of ['{{', '{% raw', '{#', '<?', '<a title="{{">']) check({ language: 'html' }, unit, '<!-- drop -->');
  for (const language of ['vue', 'svelte']) {
    for (const unit of ['{{/', '{{ /[', '{{ `${', "{{ x.replace(/['\"]/g, '') }}"])
      check({ language }, unit, '<!-- drop -->');
  }
  for (const unit of ['{#if x}a{ /if }[', '{/[}']) check({ language: 'svelte' }, unit, '<!-- drop -->');
  check({ language: 'svelte' }, '{@html /[}<script></script>', '<!-- c -->');
  check({ language: 'svelte' }, '<style x={/[}/>', '<!--c-->');
  check({ language: 'vue' }, '<docs><Title/>{{</docs><style>p{}</style>', '<!--c-->', '<template><p>x</p></template>');
  check({ language: 'vue' }, '{{ {} / 2 }}[', '<!-- drop -->');
  for (const unit of ['{%ext ', '{a|', '{|', '(* "pipe *) ', '(* {id|x} *) ', '(* \\"']) {
    check({ language: 'ocaml' }, unit, '(* drop *)');
  }
  check({ language: 'ocaml' }, '(* 5" pipe *) let y = "ok"\n', '(* drop *)');
  check({ language: 'dockerfile' }, '{# a #}', '#');
  check({ language: 'scala' }, 'path:/', '//');
  console.log(checked + ' repeated and unterminated opener checks');

  // A regex can scale well on repeated small tokens but exhaust the stack
  // on a single long token. Exercise both complete and missing delimiters.
  const body = 'a'.repeat(10 * 1024 * 1024);
  for (const [language, open, close, marker, unterminated] of [
    ['sql', '[', ']', '--'],
    ['sql', '{#', '--#}', '--'],
    ['hcl', '{# ', '#}', '#', '{\n'],
    ['hcl', '{{/*', '*/}}', '//', '{{'],
    ['lua', '[=[', ']=]', '--'],
    ['cpp', 'R"(', ')"', '//'],
    ['ruby', '%q{', '}', '#'],
  ]) {
    for (const end of [close, '']) {
      const text = open + body + end;
      const result = strip(text + '\n' + marker + ' note', { language });
      if (!result.startsWith(!end && unterminated ? unterminated : text))
        throw new Error('Changed long literal in ' + language + ' starting with ' + open);
    }
  }
}
