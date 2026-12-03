'use strict';
// ci.yml skips the heavy jobs only for a diff that release-pr.yml could have produced.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const SCRIPT = path.join(__dirname, '..', 'scripts', 'release-only-diff.js');

function repo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rod-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const git = (...a) => execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', ...a], { cwd: dir, encoding: 'utf8' });
  const put = (f, c) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), c); };
  git('init', '-q');
  put('package.json', JSON.stringify({ name: 'x', version: '1.0.0', dependencies: { a: '^1' } }, null, 2) + '\n');
  put('package-lock.json', JSON.stringify({ name: 'x', version: '1.0.0', packages: { '': { version: '1.0.0' }, 'node_modules/a': { version: '1.2.3' } } }, null, 2) + '\n');
  put('CHANGELOG.md', '# c\n');
  put('changes/foo.md', '### Added\n- x\n');
  put('server.js', '// a\n');
  git('add', '.'); git('commit', '-qm', 'base');
  const run = () => {
    git('add', '-A'); git('commit', '-qm', 'change');
    return execFileSync('node', [SCRIPT, 'HEAD^1', 'HEAD'], { cwd: dir, encoding: 'utf8' }).trim();
  };
  return { dir, put, run, rm: (f) => fs.rmSync(path.join(dir, f)) };
}

test('version bump + CHANGELOG + deleted fragment is release-only', (t) => {
  const r = repo(t);
  r.put('package.json', JSON.stringify({ name: 'x', version: '1.0.1', dependencies: { a: '^1' } }, null, 2) + '\n');
  r.put('package-lock.json', JSON.stringify({ name: 'x', version: '1.0.1', packages: { '': { version: '1.0.1' }, 'node_modules/a': { version: '1.2.3' } } }, null, 2) + '\n');
  r.put('CHANGELOG.md', '# c\n## 1.0.1\n');
  r.rm('changes/foo.md');
  assert.strictEqual(r.run(), 'release_only=true');
});

test('any code change is not release-only', (t) => {
  const r = repo(t);
  r.put('CHANGELOG.md', '# c\n## 1.0.1\n');
  r.put('server.js', '// b\n');
  assert.strictEqual(r.run(), 'release_only=false');
});

test('a dependency or script change in package.json is not release-only', (t) => {
  const r = repo(t);
  r.put('package.json', JSON.stringify({ name: 'x', version: '1.0.1', dependencies: { a: '^2' } }, null, 2) + '\n');
  assert.strictEqual(r.run(), 'release_only=false');
});

test('a lockfile dependency bump is not release-only', (t) => {
  const r = repo(t);
  r.put('package-lock.json', JSON.stringify({ name: 'x', version: '1.0.0', packages: { '': { version: '1.0.0' }, 'node_modules/a': { version: '1.9.9' } } }, null, 2) + '\n');
  assert.strictEqual(r.run(), 'release_only=false');
});

test('a new or edited fragment is not release-only', (t) => {
  const r = repo(t);
  r.put('changes/foo.md', '### Added\n- y\n');
  assert.strictEqual(r.run(), 'release_only=false');
});

// Push to main: a release-only commit skips only when the parent's CI was green.
const { parentVerdict, decidePush } = require('../scripts/release-only-diff.js');

const run = (status, conclusion = '') => ({ status, conclusion });
const sleeper = () => { const s = { n: 0, fn: async () => { s.n++; } }; return s; };

test('parentVerdict: newest run decides, none is fail', () => {
  assert.strictEqual(parentVerdict([]), 'fail');
  assert.strictEqual(parentVerdict([run('completed', 'success')]), 'success');
  assert.strictEqual(parentVerdict([run('completed', 'success'), run('completed', 'failure')]), 'success');
  assert.strictEqual(parentVerdict([run('completed', 'failure'), run('completed', 'success')]), 'fail');
  assert.strictEqual(parentVerdict([run('completed', 'cancelled')]), 'fail');
  assert.strictEqual(parentVerdict([run('in_progress')]), 'pending');
});

test('decidePush: parent success skips, failure/none/timeout run everything', async () => {
  const s = sleeper();
  const opts = { sleep: s.fn, intervalMs: 10, maxMs: 30 };
  assert.strictEqual(await decidePush(true, async () => [run('completed', 'success')], opts), true);
  assert.strictEqual(await decidePush(true, async () => [run('completed', 'failure')], opts), false);
  assert.strictEqual(await decidePush(true, async () => [], opts), false);
  assert.strictEqual(await decidePush(false, async () => [run('completed', 'success')], opts), false, 'code change: never skip');
  assert.strictEqual(await decidePush(true, async () => [run('in_progress')], opts), false, 'timeout');
  assert.ok(s.n > 0);
});

test('decidePush: waits for a running parent, tolerates gh errors', async () => {
  const seq = [[run('queued')], 'boom', [run('in_progress')], [run('completed', 'success')]];
  const fetchRuns = async () => { const x = seq.shift(); if (x === 'boom') throw new Error('gh'); return x; };
  assert.strictEqual(await decidePush(true, fetchRuns, { sleep: sleeper().fn, intervalMs: 10, maxMs: 100 }), true);
});
