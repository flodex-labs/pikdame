/** Signed in, the account name is the player name everywhere: a guest name left in storage
 *  ("Spieler585") showed the guest's level, an open daily challenge and the guest's floors.
 *  Boots the REAL markup and client in jsdom. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM, VirtualConsole } = require('jsdom');

const pub = path.join(__dirname, '..', 'public');
const html = fs.readFileSync(path.join(pub, 'index.html'), 'utf8');

function boot({ token = 'tok', stored = 'Spieler585' } = {}) {
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', (e) => { if (!/Not implemented|navigation/.test(String(e.message))) errors.push(e.message); });
  const { window } = new JSDOM(html, { url: 'https://play.example/', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole });
  window.matchMedia = (q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  window.navigator.vibrate = () => true;
  window.requestAnimationFrame = () => 0;
  window.scrollTo = () => {};
  const fetched = [];
  const answer = (url) => {
    if (url === '/statusz') return { accountsEnabled: true };
    if (url === '/api/me') return { ok: true, username: 'Florian' };
    return { ok: true };
  };
  window.fetch = (url, opts) => { fetched.push({ url: String(url), body: opts && opts.body }); return Promise.resolve({ ok: true, json: () => Promise.resolve(answer(url)), text: () => Promise.resolve('') }); };
  const sent = [];
  let ws = null;
  window.WebSocket = class {
    constructor() { this.readyState = 0; this.listeners = {}; ws = this; }
    addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); }
    removeEventListener() {}
    send(data) { sent.push(JSON.parse(data)); }
    close() {}
    fire(type, payload) {
      if (type === 'open') this.readyState = 1;
      for (const fn of this.listeners[type] || []) fn(payload === undefined ? {} : { data: JSON.stringify(payload) });
    }
  };
  window.WebSocket.CONNECTING = 0;
  window.WebSocket.OPEN = 1;
  window.sessionStorage.setItem('pikdame_splash_seen', '1');
  if (stored) window.localStorage.setItem('pikdame_player_name', stored);
  if (token) window.localStorage.setItem('pikdame_account_token', token);
  for (const src of ['i18n.js', 'client.js']) window.eval(fs.readFileSync(path.join(pub, src), 'utf8'));
  const settle = async () => { for (let i = 0; i < 8; i++) await new Promise((r) => setImmediate(r)); };
  return { window, errors, sent, fetched, ws: () => ws, settle };
}

const namesOf = (sent, type) => sent.filter((m) => m.type === type).map((m) => m.name);

test('a guest name in storage gives way to the account name: profile and floors are asked for the account', async (t) => {
  const c = boot();
  t.after(() => c.window.close());
  c.ws().fire('open');
  await c.settle();
  assert.strictEqual(c.window.localStorage.getItem('pikdame_player_name'), 'Florian', 'the stored name is the account name');
  assert.strictEqual(namesOf(c.sent, 'listProfiles').at(-1), 'Florian', 'the profile (level, challenge) of the account');
  assert.strictEqual(namesOf(c.sent, 'getTower').at(-1), 'Florian', 'the Kartenhaus floors of the account');
  assert.deepStrictEqual(c.errors, []);
});

test('a guest keeps the stored name', async (t) => {
  const c = boot({ token: null });
  t.after(() => c.window.close());
  c.ws().fire('open');
  await c.settle();
  assert.strictEqual(c.window.localStorage.getItem('pikdame_player_name'), 'Spieler585');
  assert.strictEqual(namesOf(c.sent, 'listProfiles').at(-1), 'Spieler585');
  assert.deepStrictEqual(c.errors, []);
});
