// Decides whether a release changes the site itself or only refreshes its EIA data.
import { spawnSync } from 'node:child_process';

// Paths that cannot change how the site renders. Anything unlisted counts as a site change.
const notSite = ['data', '*.md', 'scripts/local-deploy', '.github', 'tests/*.test.mjs'];
const sitePaths = ['--', '.', ...notSite.map((path) => `:(exclude,glob)${path}`)];
const fullSha = /^[0-9a-f]{40}$/;

function git(root, ...args) {
  const result = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  return result.status === 0 ? result.stdout.trim() : null;
}

/**
 * Compares the checkout with `verifiedCommit`, the live site's last UI-tested commit.
 * `commit` is HEAD, or null when uncommitted site changes mean HEAD does not describe the build.
 */
export function siteChanges(root, verifiedCommit) {
  const clean = git(root, 'status', '--porcelain', '--untracked-files=all', ...sitePaths) === '';
  const commit = clean ? git(root, 'rev-parse', 'HEAD') : null;
  if (!commit) return { commit: null, changed: true, reason: 'the checkout has uncommitted site changes' };
  if (!fullSha.test(verifiedCommit ?? ''))
    return { commit, changed: true, reason: 'the live site does not report a UI-tested commit' };
  const files = git(root, 'diff', '--name-only', verifiedCommit, commit, ...sitePaths);
  if (files === null)
    return { commit, changed: true, reason: `live commit ${verifiedCommit.slice(0, 7)} is not in this clone` };
  const range = `since live commit ${verifiedCommit.slice(0, 7)}`;
  if (files === '') return { commit, changed: false, reason: `no site changes ${range}` };
  return { commit, changed: true, reason: `${files.split('\n').length} site file(s) changed ${range}` };
}
