import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { table } from './format.mjs';

const marker = '<!-- strip-comments-perf-benchmark -->';
const historyStart = '<details>\n<summary>History</summary>';
const divider = '\n\n---\n\n';
const complete = '✅ Benchmark complete!';
const { PR_NUMBER, COMMIT_SHA, WORKFLOW_RUN_URL, GH_REPO } = process.env;

function render(old, state) {
  const sha = COMMIT_SHA.slice(0, 7);
  const statuses = { pending: '⚡ Benchmark in progress...', success: complete, failure: '❌ Benchmark failed' };
  const lines = [
    marker,
    '## ⚡ Performance Benchmark',
    '',
    `**Commit:** ${sha} · ${statuses[state]} · [Workflow run](${WORKFLOW_RUN_URL})`,
  ];
  if (state !== 'pending') {
    const results = {};
    for (const [runner, label] of [['ubuntu', 'Ubuntu'], ['macos', 'macOS'], ['windows', 'Windows']]) {
      const path = `results/${runner}-latest.json`;
      if (existsSync(path)) results[label] = JSON.parse(readFileSync(path, 'utf8'));
      else if (state === 'success') throw new Error(`Missing ${runner} results`);
    }
    if (Object.keys(results).length) lines.push('', table(results));
  }

  // Reuse the rendered tables, without a second copy of the data in hidden JSON.
  const [latest, archive] = old.split(historyStart);
  const history = archive ? archive.split('</details>')[0].trim().split(divider) : [];
  if (latest.includes(complete)) history.unshift(latest.slice(latest.indexOf('**Commit:**')).trim());
  const body = lines.join('\n');
  const entries = [];
  for (const entry of history) {
    if (entry.startsWith(`**Commit:** ${sha} `)) continue;
    // Stay under GitHub's 65,536 character comment limit.
    if (body.length + entries.join(divider).length + entry.length > 64000) break;
    entries.push(entry);
  }
  return entries.length ? `${body}\n\n${historyStart}\n\n${entries.join(divider)}\n\n</details>` : body;
}

const api = (...args) => execFileSync('gh', ['api', ...args], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
const endpoint = `repos/${GH_REPO}/issues`;
const query = `.[] | select(.user.login == "github-actions[bot]" and (.body | startswith("${marker}"))) | .id`;
const id = api(`${endpoint}/${PR_NUMBER}/comments`, '--paginate', '--jq', query).trim().split('\n')[0];
const path = id ? `${endpoint}/comments/${id}` : `${endpoint}/${PR_NUMBER}/comments`;
const old = id ? api(path, '--jq', '.body') : '';
const state = process.argv[2];
const body = render(old, state);
api(path, '-X', id ? 'PATCH' : 'POST', '-f', `body=${body}`);
if (state !== 'pending') appendFileSync(process.env.GITHUB_STEP_SUMMARY, body.slice(marker.length));
