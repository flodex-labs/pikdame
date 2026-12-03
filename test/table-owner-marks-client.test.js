// jsdom, real index.html + client.js: each opponent's meld block leads with the chip's own face;
// a toast stands on the melds' bottom edge at the table, at the top in the lobby, else in the middle.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const pub = path.join(__dirname, '..', 'public');
const html = fs.readFileSync(path.join(pub, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(pub, 'style.css'), 'utf8');

function boot() {
  const dom = new JSDOM(html, { url: 'https://play.example/', runScripts: 'outside-only', pretendToBeVisual: true });
  const { window } = dom;
  const errors = [];
  const frames = [];
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  window.navigator.vibrate = () => true;
  window.scrollTo = () => {};
  window.Element.prototype.scrollIntoView = () => {};
  window.requestAnimationFrame = (f) => frames.push(f); // run by hand: only the toast's own frame
  window.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({}), text: () => Promise.resolve('') });
  let ws = null;
  window.WebSocket = class {
    constructor() { this._ls = {}; ws = this; this.readyState = 1; setTimeout(() => this._emit('open', {}), 0); }
    addEventListener(t, f) { (this._ls[t] = this._ls[t] || []).push(f); }
    removeEventListener() {}
    _emit(t, ev) { if (typeof this['on' + t] === 'function') this['on' + t](ev); for (const f of this._ls[t] || []) f(ev); }
    send() {}
    close() {}
  };
  window.WebSocket.OPEN = 1;
  window.onerror = (msg) => errors.push(String(msg));
  window.addEventListener('error', (e) => errors.push(String(e.message || e.error)));
  window.localStorage.setItem('pikdame_player_name', 'Flo');
  for (const src of ['i18n.js', 'client.js']) window.eval(fs.readFileSync(path.join(pub, src), 'utf8'));
  window.document.dispatchEvent(new window.Event('DOMContentLoaded', { bubbles: true }));
  return { window, errors, frames, ws: () => ws };
}

async function setup(t) {
  const ctx = boot();
  t.after(() => ctx.window.close());
  await new Promise((r) => setTimeout(r, 10));
  const msg = (m) => ctx.ws()._emit('message', { data: JSON.stringify(m) });
  msg({ type: 'joined', playerId: 'p1', playerToken: 't', sessionCode: 'ABCD' });
  return { ...ctx, doc: ctx.window.document, msg, feed: (s) => msg({ type: 'state', state: s }) };
}

const PLAYERS = [
  { id: 'p1', name: 'Flo', isBot: false, connected: true, handCount: 9, hand: [] },
  { id: 'b1', name: 'Klaus', isBot: true, connected: true, handCount: 5, botDifficulty: 'medium' },
  { id: 'p2', name: 'Oma Gerda', isBot: false, connected: true, handCount: 3 },
  { id: 'b2', name: 'Horst', isBot: true, connected: true, handCount: 7, botDifficulty: 'medium' },
];
const set = (id, ownerId, rank) => ({ id, ownerId, type: 'set', rank, slots: ['H', 'D', 'S'].map((s) => ({ real: { id: `${rank}${s}`, suit: s, rank } })) });
const TABLE = {
  phase: 'playing', roundNumber: 2, currentPlayerId: 'b1', turnPhase: 'draw', dealerId: 'b2', isHost: true, maxSeats: 4,
  discardTop: { id: 'dt', suit: 'C', rank: '10' }, drawPileCount: 38, discardPileCount: 5, log: [],
  lobbyReady: [], nextRoundReady: [], houseRules: {}, players: PLAYERS,
  totals: { p1: 240, b1: 420, p2: 310, b2: 180 },
  tableMelds: [set(1, 'p2', '7'), set(2, 'p1', '9'), set(3, 'b1', '5'), set(4, 'b2', 'K')],
};
// The header's words without the face (its glyph is decoration, the name says who it is).
const words = (h) => [...h.childNodes].filter((n) => !(n.classList && n.classList.contains('meldFace'))).map((n) => n.textContent).join('').trim();

test('meld blocks: each opponent\'s header leads with the chip\'s own face, in the blocks\' own order; mine has none', async (t) => {
  const { doc, feed, errors } = await setup(t);
  feed(TABLE);
  const headers = [...doc.querySelectorAll('.meldOwnerGroup > .meldOwnerHeader')];
  assert.deepEqual(headers.map(words), ['Deine Auslagen', 'Auslagen von Horst', 'Auslagen von Oma Gerda', 'Auslagen von Klaus'],
    'mine first, then the player before me (not the chips\' turn order)');
  assert.equal(headers[0].querySelector('.meldFace'), null, 'my seat has no face at the table, my block neither');
  const paint = (n) => n.querySelector('.opFace') || n.querySelector('.opAvatar'); // a breathing bot paints its inner face
  for (const p of PLAYERS.slice(1)) {
    const face = headers.find((h) => words(h).endsWith(p.name)).querySelector('.meldFace');
    const chip = doc.querySelector(`#opponents .opponent[data-player-id="${p.id}"]`);
    assert.ok(face && chip, `${p.name}: face and chip`);
    assert.equal(face.getAttribute('aria-hidden'), 'true', 'the name is said once');
    assert.equal(face.querySelector('.opAvatar').style.background, paint(chip).style.background, `${p.name}: the chip's colour, from the one source`);
    assert.equal(face.textContent, paint(chip).textContent, `${p.name}: the chip's glyph (a bot's face, a person's initial)`);
  }
  assert.equal(doc.querySelectorAll('.meldOwnerHeader .meldFace .breathing').length, 0, 'the header face holds still');
  assert.deepEqual(errors, []);
});

test('toasts: on the melds\' bottom edge at the table, at the top in the lobby, in the middle under a sheet or the update banner', async (t) => {
  const { doc, feed, msg, frames, errors } = await setup(t);
  const toast = doc.getElementById('toastContainer');
  const at = () => ['atSeam', 'atTop'].filter((c) => toast.classList.contains(c)).join() || 'middle';
  const refuse = (text) => msg({ type: 'error', error: text }); // a priority toast: each one shows

  // Lobby: over the logo. The next state switches to the table in the same task; the toast's frame
  // places it again, on the felt (round 1's line came before the render that showed the table).
  feed({ ...TABLE, phase: 'lobby', tableMelds: [] });
  refuse('Noch nicht.');
  assert.equal(at(), 'atTop');
  feed(TABLE);
  doc.getElementById('melds').getBoundingClientRect = () => ({ left: 20, top: 146, width: 380, height: 453, right: 400, bottom: 599 });
  const own = frames.filter((f) => f.name === 'replaceToast');
  assert.ok(own.length > 0, 'the toast asked for a frame');
  own.forEach((f) => f());
  assert.equal(at(), 'atSeam');
  assert.ok(toast.classList.contains('visible'), 'still showing, at its new place');

  refuse('Diese Karte kannst du nicht anlegen.');
  assert.equal(at(), 'atSeam');
  assert.equal(toast.style.getPropertyValue('--toast-x'), '210px', 'centred on the melds, not the screen');
  assert.equal(toast.style.getPropertyValue('--toast-y'), '593px', 'its bottom edge just inside the melds');
  assert.equal(toast.style.getPropertyValue('--toast-w'), '348px', 'never wider than the melds');

  // A sheet over the table: the middle, as before (the sheet's content is what matters then).
  const sheet = doc.querySelector('.overlay');
  sheet.classList.remove('hidden');
  refuse('Noch einmal.');
  assert.equal(at(), 'middle');
  sheet.classList.add('hidden');

  // The lobby's top edge belongs to the update banner while it shows.
  feed({ ...TABLE, phase: 'lobby', tableMelds: [] });
  doc.getElementById('updateBanner').classList.remove('hidden');
  refuse('Noch nicht.');
  assert.equal(at(), 'middle');
  assert.deepEqual(errors, []);
});

test('css: the placed toast reads the vars the client writes; the raid offset is for the middle only', () => {
  const rule = (sel) => (css.match(new RegExp(`${sel.replace(/[.#]/g, '\\$&')}\\s*\\{([^}]*)\\}`)) || [])[1] || '';
  const seam = rule('#toastContainer.atSeam');
  for (const v of ['--toast-x', '--toast-y', '--toast-w']) assert.match(seam, new RegExp(`var\\(${v}\\)`), `atSeam uses ${v}`);
  // left:50%/left:<x> alone caps a shrink-to-fit box at the room right of it (half a phone).
  assert.match(seam, /width:\s*max-content/);
  assert.match(rule('#toastContainer.atTop'), /width:\s*max-content/);
  assert.match(css, /body\.raidActive #toastContainer\.atSeam\s*\{\s*margin-top:\s*0;/, 'the seam lies below the raid panel already');
});
