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

test('toasts: over the hand bar at the table, at the top in the lobby, in the middle under a sheet or the update banner', async (t) => {
  const { doc, feed, msg, frames, errors } = await setup(t);
  const toast = doc.getElementById('toastContainer');
  const at = () => ['atHand', 'atTop'].filter((c) => toast.classList.contains(c)).join() || 'middle';
  const refuse = (text) => msg({ type: 'error', error: text }); // a priority toast: each one shows
  const rect = (r) => () => ({ ...r, right: r.left + r.width, bottom: r.top + r.height, x: r.left, y: r.top });
  const v = (name) => toast.style.getPropertyValue(name);

  // Lobby: over the logo. The next state switches to the table in the same task; the toast's frame
  // places it again, in the hand bar (round 1's line came before the render that showed the table).
  feed({ ...TABLE, phase: 'lobby', tableMelds: [] });
  refuse('Noch nicht.');
  assert.equal(at(), 'atTop');
  feed(TABLE);
  // iPhone portrait: the bar's row straddles the tray's top edge, fold button left, sort button right.
  doc.querySelector('.handToolbar').getBoundingClientRect = rect({ left: 10, top: 704, width: 373, height: 30 });
  doc.querySelector('.handLead').getBoundingClientRect = rect({ left: 10, top: 704, width: 44, height: 30 });
  doc.getElementById('sortToggleBtn').getBoundingClientRect = rect({ left: 305, top: 706, width: 78, height: 26 });
  doc.getElementById('handWrapper').getBoundingClientRect = rect({ left: 0, top: 707, width: 393, height: 145 });
  const bar = doc.getElementById('actionBar');
  let lines = { 201: 22 }; // the toast's height by its width (jsdom lays nothing out)
  Object.defineProperty(toast, 'offsetHeight', { configurable: true, get: () => lines[parseInt(v('--toast-w'), 10)] || 22 });
  const own = frames.filter((f) => f.name === 'replaceToast');
  assert.ok(own.length > 0, 'the toast asked for a frame');
  bar.classList.add('collapsed');
  own.forEach((f) => f());
  assert.equal(at(), 'atHand');
  assert.ok(toast.classList.contains('visible'), 'still showing, at its new place');

  // One line between the buttons: centred on the row (the hand's axis), as wide as the nearer button allows.
  bar.classList.add('collapsed');
  refuse('Ablage leer.');
  assert.equal(at(), 'atHand');
  assert.deepEqual([v('--toast-x'), v('--toast-w'), v('--toast-y')], ['197px', '201px', '730px'], 'centred on the 30 px row');
  // Two lines there are taller than the row and nothing above it is free: the whole row, one line.
  lines = { 201: 37, 373: 22 };
  bar.classList.add('collapsed');
  refuse('Klaus legt eine neue Satz-Auslage aus.');
  assert.deepEqual([v('--toast-w'), v('--toast-y')], ['373px', '730px'], 'over the buttons too, still in the row');
  // The action bar's buttons above leave 39 px: two lines fit between the buttons, standing on the row.
  bar.classList.remove('collapsed');
  doc.getElementById('actionSlots').classList.remove('hidden');
  doc.getElementById('discardBtn').classList.remove('hidden');
  doc.getElementById('discardBtn').getBoundingClientRect = rect({ left: 40, top: 651, width: 110, height: 44 });
  refuse('Die oberste Ablagekarte kannst du nur nehmen, wenn du sie sofort auslegen kannst.');
  assert.deepEqual([v('--toast-w'), v('--toast-y')], ['201px', '734px'], 'grows upward from the row, never below it');
  // Too tall for the band even across the row: shortened never, it grows upward from the row.
  lines = { 201: 70, 373: 53 };
  refuse('Tipp: 3+ Karten auswählen zum Auslegen, 1 Karte + „Abwerfen“, oder Karte wählen und auf eine grün markierte Auslage tippen.');
  assert.deepEqual([v('--toast-w'), v('--toast-y')], ['373px', '734px']);
  assert.match(toast.textContent, /grün markierte Auslage tippen\.$/, 'the text stays whole');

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
  const hand = rule('#toastContainer.atHand');
  for (const v of ['--toast-x', '--toast-y', '--toast-w']) assert.match(hand, new RegExp(`var\\(${v}\\)`), `atHand uses ${v}`);
  // left:50%/left:<x> alone caps a shrink-to-fit box at the room right of it (half a phone).
  assert.match(hand, /width:\s*max-content/);
  assert.match(rule('#toastContainer.atTop'), /width:\s*max-content/);
  // --toast-y is its bottom edge, in both states: sliding in, it brushed the cards below.
  assert.match(css, /#toastContainer\.atHand, #toastContainer\.atHand\.visible\s*\{\s*transform:\s*translate\(-50%, -100%\);/);
  assert.match(css, /body\.raidActive #toastContainer\.atHand\s*\{\s*margin-top:\s*0;/, 'the hand bar lies below the raid panel already');
});
