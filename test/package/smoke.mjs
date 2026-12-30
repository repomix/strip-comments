import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { Worker } from 'node:worker_threads';

// Each entry loads the installed package first, both directly and in a fresh worker.
if (process.argv[2]) {
  const worker = new Worker(new URL(process.argv[2], import.meta.url));
  const [code] = await once(worker, 'exit');
  assert.equal(code, 0);
} else {
  for (const entry of ['import.mjs', 'require.cjs']) {
    for (const args of [[entry], ['smoke.mjs', entry]]) {
      const child = spawnSync(process.execPath, args, { cwd: import.meta.dirname, encoding: 'utf8' });
      assert.ifError(child.error);
      assert.equal(child.status, 0, child.stderr);
      assert.equal(child.stderr, '');
    }
  }
}
