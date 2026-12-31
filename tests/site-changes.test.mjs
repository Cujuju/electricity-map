import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { siteChanges } from '../scripts/site-changes.mjs';

function withRepo(check) {
  const root = mkdtempSync(join(tmpdir(), 'electricity-site-'));
  const git = (...args) => {
    const result = spawnSync('git', ['-c', 'user.name=test', '-c', 'user.email=test@example.invalid', ...args], {
      cwd: root,
      encoding: 'utf8',
    });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  const write = (path, text) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  const commit = (path, text) => {
    write(path, text);
    git('add', '.');
    git('commit', '--quiet', '--no-gpg-sign', '-m', path);
    return git('rev-parse', 'HEAD');
  };
  try {
    git('init', '--quiet', '--initial-branch', 'main');
    write('data/monthly.json', '1');
    check({ root, write, commit, live: commit('src/App.tsx', '1') });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test('a data refresh on the live commit is not a site change', () =>
  withRepo(({ root, write, live }) => {
    write('data/monthly.json', '2');
    const result = siteChanges(root, live);
    assert.equal(result.changed, false);
    assert.equal(result.commit, live);
  }));

test('committed data, docs, unit tests and deploy scripts are not site changes', () =>
  withRepo(({ root, commit, live }) => {
    commit('data/monthly.json', '2');
    commit('README.md', '2');
    commit('tests/data.test.mjs', '2');
    const head = commit('scripts/local-deploy/runner.mjs', '2');
    const result = siteChanges(root, live);
    assert.equal(result.changed, false);
    assert.equal(result.commit, head);
  }));

test('source, dependency, build and UI test changes are site changes', () => {
  for (const path of ['src/App.tsx', 'package-lock.json', 'scripts/build-pages.mjs', 'tests/ui.spec.ts'])
    withRepo(({ root, commit, live }) => {
      commit(path, '2');
      assert.equal(siteChanges(root, live).changed, true, path);
    });
});

test('uncommitted or untracked site files are changes and leave no commit to record', () => {
  for (const path of ['src/App.tsx', 'src/New.tsx'])
    withRepo(({ root, write, live }) => {
      write(path, '2');
      const result = siteChanges(root, live);
      assert.equal(result.changed, true, path);
      assert.equal(result.commit, null, path);
    });
});

test('an unknown live commit counts as a site change', () =>
  withRepo(({ root }) => {
    for (const verified of [undefined, null, 'main', 'f'.repeat(40)])
      assert.equal(siteChanges(root, verified).changed, true, String(verified));
  }));
