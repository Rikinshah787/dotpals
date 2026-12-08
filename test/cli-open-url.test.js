import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../bin/dotpals.js', import.meta.url));

// `dotpals dashboard` falls back to a browser tab when there is no desktop runtime. On a
// machine with no opener on PATH (a headless Linux box, a container, WSL) that spawn fails
// asynchronously; it must print the URL instead of crashing with an unhandled 'error'.
test('dashboard: no browser opener on PATH prints the URL instead of crashing', { skip: process.platform === 'win32' }, async () => {
  const bridge = createServer((req, res) => { res.setHeader('content-type', 'application/json'); res.end('{"version":"1.0.0"}'); });
  await new Promise((r) => bridge.listen(0, '127.0.0.1', r));
  const dir = mkdtempSync(join(tmpdir(), 'dotpals-open-'));
  try {
    const child = spawn(process.execPath, [cli, 'dashboard'], {
      env: { PATH: dir, DOTPALS_HOME: dir, DOTPALS_PORT: String(bridge.address().port) },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let out = '';
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { out += d; });
    const code = await new Promise((r) => child.on('close', r));
    assert.equal(code, 0, out);
    assert.doesNotMatch(out, /ENOENT|Unhandled 'error'/);
    assert.match(out, /\/dashboard/);
  } finally {
    bridge.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
