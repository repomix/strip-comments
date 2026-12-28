"""Only inspect changed outputs. Never import or run code from the samples."""
import functools
import json
import subprocess
import sys
from collections import Counter
from pathlib import Path

run = Path(sys.argv[1])
scripts = Path(__file__).parent
cases = sorted((run / 'cases').glob('*.json'))
if cases:
    subprocess.run([
        sys.executable, '-m', 'pip', 'install', '-q', '--disable-pip-version-check',
        '--only-binary=:all:', '--no-cache-dir', '--target', str(run / 'parsers'),
        'tree-sitter==0.25.2', 'tree-sitter-language-pack==0.13.0', 'tree-sitter-batch==0.11.1',
        'tree-sitter-c-sharp==0.25.1', 'tree-sitter-embedded-template==0.25.0',
        'tree-sitter-yaml==0.7.2', 'pglast==8.9',
    ], check=True, cwd=run)
    sys.path.insert(0, str(run / 'parsers'))
    from pglast import parser as pg
    from tree_sitter import Language, Parser
    from tree_sitter_language_pack import get_parser
    import tree_sitter_batch


@functools.cache
def parser(language):
    if language == 'batch':
        return Parser(Language(tree_sitter_batch.language()))
    return get_parser({'shell': 'bash', 'makefile': 'make'}.get(language, language))


@functools.cache
def install_styles():
    subprocess.run([
        'npm', 'install', '--ignore-scripts', '--no-fund', '--no-audit', '--no-save',
        '--prefix', str(run), '--cache', str(run / 'cache'), 'postcss@8.5.35',
        'postcss-less@9.0.0', 'postcss-scss@4.0.9', 'postcss-sass@0.5.0',
    ], check=True, cwd=run)


def parse(language, text):
    if language == 'ruby':
        return json.loads(subprocess.check_output(
            ['ruby', str(scripts / 'ripper.rb')], input=text.encode(), cwd=run))
    if language in ('less', 'sass', 'scss'):
        install_styles()
        return json.loads(subprocess.check_output(
            ['node', str(scripts / 'styles.cjs'), language], input=text.encode(), cwd=run))
    if language == 'sql':
        try:
            pg.parse_sql(text)
            return [text[t.start:t.end + 1] for t in pg.scan(text)
                    if t.name not in ('SQL_COMMENT', 'C_COMMENT')], True
        except pg.ParseError:
            return [], False

    root = parser(language).parse(text.encode()).root_node
    if root.has_error:
        return [], False
    tokens = []
    stack = [root]
    while stack:
        node = stack.pop()
        kind = node.type.lower()
        if 'comment' in kind or kind in ('haddock', 'pod'):
            continue
        if language == 'python' and kind == 'string' and node.parent.type in ('module', 'block', 'expression_statement'):
            if node.text.startswith((b"'''", b'"""')):
                continue
        if kind == 'raw_text' and language in ('vue', 'svelte'):
            tag = node.parent.children[0].text
            nested = 'typescript' if b'script' in tag else 'css'
            for attr in ('scss', 'less', 'sass', 'tsx'):
                if attr.encode() in tag:
                    nested = attr
            inner, ok = parse(nested, node.text.decode())
            if not ok:
                return [], False
            tokens.extend(inner)
        elif node.child_count:
            stack.extend(reversed(node.children))
        elif node.text.strip():
            tokens.append('...' if language == 'matlab' and kind == 'line_continuation' else node.text.decode())
    return tokens, True


def judge(case):
    language = case['language']
    if language == 'sass' and case['file'].endswith('.scss'):
        language = 'scss'
    if language == 'typescript' and case['file'].endswith('.tsx'):
        language = 'tsx'
    source, valid = parse(language, case['source'])
    if not valid:
        return {'release': 'unreadable', 'head': 'unreadable'}
    result = {}
    for side in ('release', 'head'):
        tokens, valid = parse(language, case[side])
        if not valid:
            result[side] = 'syntax'
        elif tokens == source:
            result[side] = 'ok'
        elif ''.join(tokens) == ''.join(source):
            result[side] = 'boundary'
        else:
            result[side] = 'tokens'
    return result


counts = Counter()
with (run / 'verdicts.jsonl').open('w') as verdicts, (run / 'losses.jsonl').open('w') as losses:
    for path in cases:
        case = json.loads(path.read_text(encoding='utf8'))
        result = judge(case)
        counts[result['release'], result['head']] += 1
        row = {k: case[k] for k in ('language', 'repo', 'sha', 'file')}
        line = json.dumps({**row, 'case': path.name, **result})
        print(line, file=verdicts)
        if result['head'] not in ('ok', 'unreadable'):
            print(line, file=losses)

for (before, after), count in sorted(counts.items()):
    print(f'{before} -> {after}: {count}')
print(f'Inspect verdicts.jsonl, losses.jsonl and cases/ in {run}')
