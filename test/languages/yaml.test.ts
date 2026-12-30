import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { it } from 'vitest';
import strip from '../../index.js';
import { comments } from '../support/comments.mts';
import { read } from '../support/read.mts';

const options = { language: 'yaml' };

it('strips YAML comments around a script', () => {
  assert.equal(strip(read('languages/fixtures/yaml.txt'), options), read('expected/other/yaml.txt'));
});

it.each([
  'UserData: !Sub |',
  'key: !!str |',
  'key: !<tag:example.com,2000:app/foo> |',
  'key: &anchor |',
  '- !tag &id |2-',
  '? >+',
  '--- |',
])('keeps the block scalar after %s', (header) => {
  const body = '\n  #!/bin/bash\n\n  # text\n  echo hi # text\n';
  assert.equal(strip(header + ' # header' + body + '# c', options), header + ' ' + body);
});

it('ends a scalar at the sibling key of a compact mapping', () => {
  const code = '- run: |\r\n    # text\r\n  name: x ';
  assert.equal(strip(code + '# c', options), code);
});

it.each(['|', '|4', '>'])('keeps text deeper than the parent of %s', (header) => {
  const code = `config: ${header}\n  {{ banner }}\n    details\n  # keep\n`;
  assert.equal(strip(code + '# remove', options), code);
});

it.each([
  "key: it's plain",
  'key: plain "text',
  'key: https://example.org/#hash',
  "key: 'it''s\n  # text'",
  'key: "a \\"\n  # text"',
  'list: [a, " # text", {"b":" # text"}]',
  'key: prefix {{ default " # value" .Values.key }}',
  'key: prefix <%= " # value" %>',
  'key: {{ default " # value" .Values.key }}',
  '{% if x == " # value" %}',
  '{{- /* # {{ var }}\n# keep */}}',
  'name: <%= "Category #{i}" %>',
  '<%= "- #{path}/app\\n" %>',
  `<%\n  std_opts = "--format #{ENV['X']}"\n%>`,
  'key: <% unclosed',
])('only strips a trailing comment from %s', (code) => {
  assert.equal(strip(code + ' # c', options), code + ' ');
});

it('ends ERB at the first %> even inside a Ruby string', () => {
  assert.equal(strip('key: <%= " %> # c" %>', options), 'key: <%= " %> ');
});

it('ignores ERB openers inside YAML comments', () => {
  assert.equal(strip('a: 1 # <%\nb: 2 # %>', options), 'a: 1 \nb: 2 ');
});

it('keeps block scalar text when an ERB tag precedes a dash', () => {
  const input = '<% if x %>- run: |\n    # keep\n<% end %>';
  assert.equal(strip(input, options), input);
});

it('scans long scalars and repeated headers in linear time', () => {
  const input = 'x: |\n  # text\n'.repeat(50000) + 'end: "' + ' #'.repeat(50000);
  assert.equal(strip(input, options), input);
});

it('keeps hashes inside single-quoted values', async () => {
  await fc.assert(
    fc.property(fc.string(), (text) => {
      const code = "key: '" + text.replace(/'/g, "''") + " # kept' ";
      return strip(code + '# c', options) === code;
    }),
  );
});

it('matches Python line options and ranges for hash comments', () => {
  const input = '#!/bin/sh\n#* note\n# end';
  for (const fn of [strip, strip.block, strip.line, strip.first]) {
    const flags = { safe: true, keepProtected: true, preserveNewlines: true };
    assert.equal(fn(input, { ...options, ...flags }), fn(input, { language: 'python', ...flags }));
  }
  assert.deepEqual(comments(input, { ...options, line: true }), comments(input, { language: 'python', line: true }));
});

it.each(['{{- if .Values.x }}', '{% if x %}'])('keeps block text across %s', (start) => {
  const end = start.startsWith('{{') ? '{{- end }}' : '{% endif %}';
  for (const first of ['', '    foo\n']) {
    const code = `config: |\n${first}${start}\n    # keep\n    bar\n${end}\nother: 1 `;
    assert.equal(strip(code + '# c', options), code);
  }
});

it('keeps Jinja comments intact', () => {
  assert.equal(strip('{# note #}\na: 1 # c', options), '{# note #}\na: 1 ');
});

it('treats unmatched template delimiters as text in linear time', () => {
  const input = 'a: date +{%Y}\n'.repeat(30000) + 'b: 1 ';
  assert.equal(strip(input + '# c', options), input);
});

it('keeps an apostrophe after a template action from shifting later quotes', () => {
  const input = "m: {{ .Release.Name }}'s thing # c\nn: \"x # y\" # c\no: 'p # q'\n";
  assert.equal(strip(input, options), "m: {{ .Release.Name }}'s thing \nn: \"x # y\" \no: 'p # q'\n");
});

it.each([
  'a: {{ if .x }}"b # c"{{ end }}',
  'x: {{ "}} # keep" }}',
  '{{ "{{" }} $labels.pod {{ "}}" }}',
  'x: {{ "a \\" }} # keep" }}',
  'x: {{ `}} # keep` }}',
  "x: {% set x = '%} # keep' %}",
])('ignores hashes and closing delimiters in %s', (code) => {
  assert.equal(strip(code + ' # d', options), code + ' ');
});

it('scans repeated template openers with quoted closers in linear time', () => {
  const input = 'x: {{ "}}" # c\n'.repeat(30000);
  assert.equal(strip(input, options), 'x: {{ "}}" \n'.repeat(30000));
});

it.each([
  "key: {{ 'say \"hi # there' }}",
  "key: {{ 'a }} # b' }}",
  "msg: {{ 'use }} then # stop' }}\nname: x",
  "a: {{/* don't # x */}} b",
  "a: {{ x }}'s",
  'a: {{ printf "it\'s # x" }}',
  "a: {{ 'it''s # x' }}",
  "a: {{ 'it\\'s # x' }}",
  'a: {{ salt[\'x\']("y # z") }}',
  "a: {{ ' }}",
  "a: {{ don't }}",
  'a: {{ "}}" }}',
])('reads apostrophes in %s', (code) => {
  assert.equal(strip(code + ' # strip', options), code + ' ');
});

it.each(['{# comment #}', '{# comment\nmore text\n#}'])('keeps script text after %s', (comment) => {
  const input = `script: |\n  echo start\n${comment}\n  # body line\n  echo end\n`;
  assert.equal(strip(input + '# remove', options), input);
});

it.each(['|', '  |'])('keeps unindented root scalar text after a more indented line in %s', (header) => {
  const input = header + '\ntext\n  details\n# keep';
  assert.equal(strip(input, options), input);
});

it('does not restart a failed template string search at escaped apostrophes', () => {
  const code = "{{ '" + "\\'".repeat(50000) + ' }} ';
  assert.equal(strip(code + '# remove', options), code);
});
