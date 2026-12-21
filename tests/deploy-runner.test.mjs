import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const runner = fileURLToPath(new URL('../scripts/local-deploy/runner.mjs', import.meta.url));
// Port 9 (discard) refuses connections, so the live-site freshness check fails fast and offline.
const unreachableSite = 'http://127.0.0.1:9/';

// A stand-in for release-pages.mjs: a nested step throws, as `npm run data:refresh` does.
const failingRelease = `
import { spawnSync } from 'node:child_process';
const step = spawnSync(process.execPath, ['-e', "throw new Error('Incomplete EIA quarter: IND/2026-Q3')"], { stdio: 'inherit' });
if (step.status !== 0) throw new Error('npm run data:refresh exited with ' + step.status);
`;

function git(cwd, ...args) {
  const result = spawnSync('git', ['-c', 'user.name=test', '-c', 'user.email=test@example.invalid', ...args], {
    cwd,
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stderr);
}

function fakeRemote(root) {
  const remote = join(root, 'remote');
  mkdirSync(join(remote, 'scripts'), { recursive: true });
  const pkg = { name: 'fake-map', version: '1.0.0', private: true };
  writeFileSync(join(remote, 'package.json'), JSON.stringify(pkg));
  writeFileSync(
    join(remote, 'package-lock.json'),
    JSON.stringify({ ...pkg, lockfileVersion: 3, requires: true, packages: { '': pkg } }),
  );
  writeFileSync(join(remote, 'scripts/release-pages.mjs'), failingRelease);
  git(remote, 'init', '--quiet', '--initial-branch', 'main');
  git(remote, 'add', '.');
  git(remote, 'commit', '--quiet', '--no-gpg-sign', '-m', 'fake release');
  return remote;
}

function runRunner(root) {
  const home = join(root, 'home');
  const result = spawnSync(process.execPath, [runner, '--force'], {
    encoding: 'utf8',
    env: {
      ...process.env,
      ELECTRICITY_MAP_DEPLOY_HOME: home,
      ELECTRICITY_MAP_REMOTE: fakeRemote(root),
      ELECTRICITY_MAP_BRANCH: 'main',
      SITE_URL: unreachableSite,
    },
  });
  const resultLine = result.stdout.split('\n').find((line) => line.includes('RESULT:')) ?? '';
  const state = JSON.parse(readFileSync(join(home, 'state.json'), 'utf8'));
  return { result, resultLine, state };
}

test('deploy runner reports the thrown error of a failed release step', () => {
  const root = mkdtempSync(join(tmpdir(), 'electricity-runner-'));
  try {
    const { result, resultLine, state } = runRunner(root);
    assert.equal(result.status, 1);
    assert.match(resultLine, /RESULT: failed\. .*Error: Incomplete EIA quarter: IND\/2026-Q3/);
    assert.match(state.lastError, /Error: Incomplete EIA quarter: IND\/2026-Q3/);
    // The child's stderr still reaches the run log.
    assert.match(result.stderr, /npm run data:refresh exited with 1/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
