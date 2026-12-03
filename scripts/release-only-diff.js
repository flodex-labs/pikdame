#!/usr/bin/env node
'use strict';
// Prints `release_only=true|false` for the diff <base> <head>: true only when it is
// exactly what release-pr.yml produces (version bump, CHANGELOG.md, deleted fragments).
// Used by ci.yml to skip the heavy jobs on the release PR.
const { execFileSync } = require('child_process');

const [base, head] = process.argv.slice(2);
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 << 20 });

/** Parsed JSON file with its version fields blanked, so only a version change compares equal. */
function withoutVersion(rev, file) {
  const j = JSON.parse(git('show', `${rev}:${file}`));
  j.version = '';
  if (j.packages && j.packages['']) j.packages[''].version = '';
  return JSON.stringify(j);
}

function releaseOnly(b, h) {
  const rows = git('diff', '--name-status', '--no-renames', b, h).split('\n').filter(Boolean);
  if (!rows.length) return false;
  for (const row of rows) {
    const [status, file] = row.split('\t');
    if (file === 'CHANGELOG.md') continue;
    if (file === 'package.json' || file === 'package-lock.json') {
      if (status !== 'M' || withoutVersion(b, file) !== withoutVersion(h, file)) return false;
      continue;
    }
    if (/^changes\/[^/]+\.md$/.test(file) && status === 'D') continue;
    return false;
  }
  return true;
}

/** Verdict of the parent commit's CI from `gh run list` rows (newest first):
 *  'success' | 'pending' | 'fail'. No run counts as fail: never skip on a guess. */
function parentVerdict(runs) {
  const run = runs && runs[0];
  if (!run) return 'fail';
  if (run.status !== 'completed') return 'pending';
  return run.conclusion === 'success' ? 'success' : 'fail';
}

/** Polls until the parent's CI is decided or the budget is spent (then 'fail'). */
async function waitForParent(fetchRuns, { sleep, intervalMs = 20000, maxMs = 15 * 60000 } = {}) {
  for (let waited = 0; ; waited += intervalMs) {
    let verdict;
    try { verdict = parentVerdict(await fetchRuns()); } catch { verdict = 'pending'; } // gh hiccup: retry
    if (verdict !== 'pending') return verdict;
    if (waited + intervalMs > maxMs) return 'fail';
    await sleep(intervalMs);
  }
}

/** On push: skip only a release-only commit whose parent already passed CI. */
async function decidePush(diffIsReleaseOnly, fetchRuns, opts) {
  if (!diffIsReleaseOnly) return false;
  return (await waitForParent(fetchRuns, opts)) === 'success';
}

async function main() {
  const parentCi = process.argv.includes('--parent-ci');
  let ok = false;
  try {
    ok = releaseOnly(base, head);
    if (ok && parentCi) {
      const sha = git('rev-parse', base).trim();
      const fetchRuns = async () => JSON.parse(execFileSync('gh', ['run', 'list', '--workflow', 'CI', '--commit', sha, '--event', 'push', '--json', 'status,conclusion'], { encoding: 'utf8' }));
      ok = await decidePush(true, fetchRuns, { sleep: (ms) => new Promise((r) => setTimeout(r, ms)) });
    }
  } catch (e) { ok = false; console.error(`::warning::release-only check failed, running everything: ${e.message}`); }
  console.log(`release_only=${ok}`);
}

if (require.main === module) main();

module.exports = { releaseOnly, parentVerdict, waitForParent, decidePush };
