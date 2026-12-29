import assert from 'node:assert/strict';
import { it } from 'vitest';
import strip from '../../index.js';

const command = String.raw`<%= "tmpfile=$(#{"TMPDIR=\"#{tmpdir}\" " if tmpdir}mktemp)" `;
const mutation = 'mutation<%= "(#{ args.map {|name| "$#{name}" }.join(", ") })" ';
const dependency = "pod '{{this.name}}'{{#if this.version";

// The last column is the host-language reading without the closing delimiter.
it.each([
  ['hcl', "{%- set addr = 'http://' ~ ip ~ ':' ~ port ", '%}', "{%- set addr = 'http:"],
  ['hcl', 'source = "<%= "#{module_dir}/cluster/#{kind}#{branch}" ', '%>"', 'source = "<%= "'],
  ['shell', command, '%>', '<%= "tmpfile=$('],
  ['ruby', dependency, '}}', "pod '{{this.name}}'{{"],
  ['ruby', '{{~#each ios-pods', '}}', '{{~'],
  ['graphql', '{{#clrFundDeployerAddress', '}}', '{{'],
  ['graphql', mutation, '%>', 'mutation<%= "(#{ args.map {|name| "$'],
  ['hcl', '{#- server-specific ', '#}', '{'],
  ['hcl', '{# Warning\n # docs\n ', '#}', '{\n \n '],
  ['toml', '  {# set an initial indentation for uv ', '#}', '  {'],
  ['makefile', '{# TODO: Perl dependencies\n # check the handbook\n', '#}', '{\n \n'],
  ['hcl', '{{/* Default */', '}}', '{{'],
  ['hcl', '{{- /* Copyright\nLicense */', ' -}}', '{{- \n'],
  ['sql', '{#-- We must add a fake join key ', '--#}', '{#'],
  ['sql', '{# A note\n -- about temp relations ', '#}', '{# A note\n '],
  ['dockerfile', '{# Remove ovs\n# from constraints\n', '#}', '{# Remove ovs\n\n'],
  ['toml', '<%# On GitHub, keep the German abbreviations -', '%>', '<%'],
  ['scala', 'val site = <url>https://github.com/scalalandio/chimney/issues', '</url>', 'val site = <url>https:'],
])('%s respects a complete tag in %s', (language, text, close, open) => {
  const options = { language, preserveNewlines: true };
  const comment = language === 'scala' ? ' //' : language === 'sql' ? ' --' : language === 'dockerfile' ? '\n#' : ' #';
  const tag = text + close;
  assert.equal(strip(text, options), open);
  assert.equal(strip(tag + comment + ' remove', options), tag + comment[0]);
});

it.each(['powershell', 'python'])('%s distinguishes Jinja from a block starting with a comment', (language) => {
  const tag = language === 'python' ? "{#- set kws = keywords|replace(' ','_') " : '{# TODO ';
  const next = '\r\n{% if enabled %}';
  assert.equal(strip(tag + '#} # remove' + next, { language }), tag + '#} ' + next);
  assert.equal(strip(tag + next, { language }), '{' + next);
  assert.equal(strip('{# note #}\n}', { language }), '{\n}');
});

it('keeps the rest of a Podfile line after a Handlebars condition', () => {
  const line = dependency + "}}, '{{this.version}}'{{/if}}{{/each}}";
  assert.equal(strip(line + ' # remove', { language: 'ruby' }), line + ' ');
});

it.each([
  ['graphql', '{{#a}}{{#b}} # remove', '{{#a}}{{#b}} '],
  ['graphql', 'type T {#field}}\n id: ID\n}', 'type T {\n id: ID\n}'],
  ['hcl', 'x = [{# note\n a = "#} #"\n}]', 'x = [{\n a = "#} #"\n}]'],
  ['hcl', 'x = [\n{#\na=<<A\n#}\n# data\nA\n}\n]', 'x = [\n{\na=<<A\n#}\n# data\nA\n}\n]'],
  ['hcl', 'x = "<%= "#{foo}" %>" /*\ny = "#" # tail', 'x = "<%= "\ny = "#" '],
  ['hcl', 'x = "<%= "#{foo}" %>"', 'x = "<%= "'],
  ['hcl', 'x = [\n{#x #}\na = "#"\n}\n]', 'x = [\n{\na = "#"\n}\n]'],
  ['ruby', '{{#if x}} "\n}=>"#"}', '{{\n}=>"#"}'],
  ['ruby', '{{#if x}}\n}=>"#"}', '{{\n}=>"#"}'],
  ['shell', '<%= "x=$(#{ "%> # remove %>', '<%= "x=$(#{ "%> '],
  ['shell', 'cat <%="%> #" # tail', 'cat <%="%> #" '],
  ['shell', '<%= "$(#{x})" %>\ntrue) #data" # tail', '<%= "$(\ntrue) #data" '],
  ['shell', 'cat <%=x <<E\n%>\n# data\nE\n# tail', 'cat <%=x <<E\n%>\n# data\nE\n'],
  ['dockerfile', 'RUN echo \\\n{# #} <<E\n# data\nE\n# tail', 'RUN echo \\\n{# #} <<E\n# data\nE\n'],
  ['makefile', 'x = \\\n{#\ndefine A\n#}\n# data\nendef', 'x = \\\n{\ndefine A\n#}\n# data\nendef'],
  ['toml', 'x = {# note #}\n a = 1 }', 'x = {\n a = 1 }'],
  ['sql', "SELECT $$\n{#\n'--\n#}\n--'$$; -- tail", "SELECT $$\n{#\n'--\n#}\n--'$$; "],
  ['sql', '{#unclosed\n-- real\n{#-- second --#} -- tail', '{#unclosed\n\n{#-- second --#} '],
  ['scala', 'val site = <url>http://a</url> // tail', 'val site = <url>http://a</url> '],
  ['scala', 'x<url>https://a</url>', 'x<url>https:'],
  ['scala', 'val x: // note </url>\n String', 'val x: \n String'],
])('%s handles nearby host syntax in %s', (language, input, expected) => {
  assert.equal(strip(input, { language, preserveNewlines: true }), expected);
});
