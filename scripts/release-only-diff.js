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

if (require.main === module) {
  let ok = false;
  try { ok = releaseOnly(base, head); } catch (e) { console.error(`::warning::release-only check failed, running everything: ${e.message}`); }
  console.log(`release_only=${ok}`);
}

module.exports = { releaseOnly };
