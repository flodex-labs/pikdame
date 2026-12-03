// Round bet over the real socket: the guess reaches only its owner; junk is ignored quietly.
const test = require('node:test');
const assert = require('node:assert');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const WebSocket = require('ws');
const { freePort } = require('./helpers/free-port');
const { testDatabaseUrl } = require('./helpers/test-db');

const ROOT = path.join(__dirname, '..');

async function waitForServer(port, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const up = await new Promise((resolve) => {
      const req = http.get({ host: '127.0.0.1', port, path: '/healthz', timeout: 500 }, (res) => { res.resume(); resolve(true); });
      req.on('error', () => resolve(false));
      req.on('timeout', () => { req.destroy(); resolve(false); });
    });
    if (up) return;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`server on port ${port} did not come up`);
}

/** Socket that keeps every parsed message; `until` resolves on the first match, past or future. */
function openSocket(port) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://localhost:${port}`);
    ws.seen = [];
    const waiters = [];
    ws.on('message', (raw) => {
      let m;
      try { m = JSON.parse(raw); } catch (e) { return; }
      ws.seen.push(m);
      for (const w of waiters.slice()) if (w.test(m)) { waiters.splice(waiters.indexOf(w), 1); clearTimeout(w.timer); w.resolve(m); }
    });
    ws.until = (test, ms = 8000) => new Promise((res, rej) => {
      const hit = ws.seen.find(test);
      if (hit) return res(hit);
      const w = { test, resolve: res, timer: setTimeout(() => rej(new Error('timeout waiting for message')), ms) };
      waiters.push(w);
    });
    ws.say = (o) => ws.send(JSON.stringify(o));
    const timer = setTimeout(() => reject(new Error('socket did not open')), 5000);
    ws.once('open', () => { clearTimeout(timer); resolve(ws); });
    ws.once('error', (e) => { clearTimeout(timer); reject(e); });
  });
}

async function startTable(t, schema) {
  const port = await freePort();
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pikdame-bet-'));
  const server = spawn('node', ['server.js'], {
    cwd: ROOT,
    env: { ...process.env, PIKDAME_DATABASE_URL: testDatabaseUrl(schema), PORT: String(port), PIKDAME_DATA_DIR: dataDir },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const sockets = [];
  t.after(async () => {
    for (const s of sockets) s.close();
    const exited = new Promise((resolve) => server.once('exit', resolve));
    server.kill();
    await exited;
    fs.rmSync(dataDir, { recursive: true, force: true });
  });
  await waitForServer(port);
  const a = await openSocket(port); sockets.push(a);
  a.say({ type: 'createSession', name: 'Anna' });
  const ja = await a.until((m) => m.type === 'joined');
  const b = await openSocket(port); sockets.push(b);
  b.say({ type: 'joinSession', code: ja.sessionCode, name: 'Ben' });
  const jb = await b.until((m) => m.type === 'joined');
  a.say({ type: 'lobbyReady' });
  b.say({ type: 'lobbyReady' });
  a.say({ type: 'startGame' });
  // Get past the cut if a human is asked to cut.
  const cutFor = (sock, id) => sock.until((m) => m.type === 'state' && m.state.phase === 'cutting' && m.state.cutterId === id, 3000)
    .then(() => sock.say({ type: 'performCut', position: 0.5 }), () => {});
  cutFor(a, ja.playerId); cutFor(b, jb.playerId);
  await a.until((m) => m.type === 'state' && m.state.phase === 'playing');
  await b.until((m) => m.type === 'state' && m.state.phase === 'playing');
  return { a, b, ids: { a: ja.playerId, b: jb.playerId } };
}

test('a bet reaches only its owner', async (t) => {
  const { a, b, ids } = await startTable(t, 'round_bet_ws');
  const mark = b.seen.length;
  a.say({ type: 'roundBet', target: ids.b });
  await a.until((m) => m.type === 'state' && m.state.bet && m.state.bet.target === ids.b);
  // Frames are ordered per socket: B's pong arrives after its post-bet state.
  b.say({ type: 'ping' });
  await b.until((m) => m.type === 'pong');
  const after = b.seen.slice(mark).filter((m) => m.type === 'state' && m.state.bet);
  assert.ok(after.length > 0, 'B received a state after the bet');
  for (const m of after) assert.equal(m.state.bet.target, null, 'B never sees the guess of A');
});

test('a malformed roundBet leaves the socket alive', async (t) => {
  const { a } = await startTable(t, 'round_bet_ws_junk');
  a.say({ type: 'roundBet', target: 12345 });
  a.say({ type: 'ping' });
  await a.until((m) => m.type === 'pong');
  assert.equal(a.readyState, WebSocket.OPEN);
  assert.ok(!a.seen.some((m) => m.type === 'error'), 'no error text for a refused bet');
});
