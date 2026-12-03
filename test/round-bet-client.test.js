/** Round bet, client side: the bet card in the meld area while the window is open
 *  (`state.bet.open`), one chip per seat plus "Niemand". A tap sends `roundBet` and folds the
 *  card to "Dein Tipp: X"; its close button takes it off for the round; "Rundenwette" in
 *  "Optionen" switches it off. The round-start quote waits while the card is unfolded.
 *  Boots the REAL markup and client in jsdom on a virtual clock. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM, VirtualConsole } = require('jsdom');
const GameManager = require('../game/GameManager');

const pub = path.join(__dirname, '..', 'public');
const html = fs.readFileSync(path.join(pub, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(pub, 'style.css'), 'utf8');
const client = fs.readFileSync(path.join(pub, 'client.js'), 'utf8');
const i18n = fs.readFileSync(path.join(pub, 'i18n.js'), 'utf8');

function boot({ storage = {} } = {}) {
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', (e) => errors.push(e));
  const { window } = new JSDOM(html, { url: 'https://play.example/', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole });
  // Timers never fire by themselves: a toast stays until the test ends.
  window.setTimeout = window.setInterval = () => 0;
  window.clearTimeout = window.clearInterval = () => {};
  window.matchMedia = (q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  window.navigator.vibrate = () => true;
  window.requestAnimationFrame = () => 0;
  window.scrollTo = () => {};
  window.HTMLElement.prototype.scrollIntoView = () => {};
  window.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ ok: true }), text: () => Promise.resolve('') });
  const sockets = [];
  class FakeSocket {
    constructor() { this.readyState = 0; this.listeners = {}; this.sent = []; sockets.push(this); }
    addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); }
    removeEventListener() {}
    send(data) { this.sent.push(JSON.parse(data)); }
    close() {}
    fire(type, payload) {
      if (type === 'open') this.readyState = 1;
      for (const fn of this.listeners[type] || []) fn(payload === undefined ? {} : { data: JSON.stringify(payload) });
    }
  }
  FakeSocket.CONNECTING = 0;
  FakeSocket.OPEN = 1;
  window.WebSocket = FakeSocket;
  window.console.error = (...a) => errors.push(a.map(String).join(' '));
  window.sessionStorage.setItem('pikdame_splash_seen', '1');
  window.localStorage.setItem('pikdame_player_name', 'Flo');
  window.localStorage.setItem('pikdame_tip_seen', '9'); // no how-to tip in the way
  for (const [k, v] of Object.entries(storage)) window.localStorage.setItem(k, v);
  for (const src of [i18n, client]) window.eval(src);
  const doc = window.document;
  const ws = () => sockets[sockets.length - 1];
  const msg = (m) => ws().fire('message', m);
  ws().fire('open');
  msg({ type: 'joined', playerId: 'p1', playerToken: 'tok-flo', sessionCode: 'ABC123' });
  const card = () => doc.getElementById('betCard');
  const choices = () => [...doc.querySelectorAll('#betCard .betChoice')];
  const bets = () => ws().sent.filter((m) => m.type === 'roundBet');
  const toast = () => {
    const box = doc.getElementById('toastContainer');
    return box.classList.contains('visible') ? box.textContent : null;
  };
  const click = (node) => node.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  return { window, doc, ws, msg, card, choices, bets, toast, click, errors };
}

/** A table right after the deal, seen by Flo (p1): nobody moved yet, three bots. */
function roundStart(extra = {}) {
  const g = new GameManager(() => {}, { deckSeed: 7 });
  g.maybeRunBotTurn = () => {};
  g.addOrReconnectPlayer('p1', 'Flo');
  g.fillWithBots();
  g.startNewRound();
  if (g.phase === 'cutting') g.performCut(g.cutterId, 0.5);
  const st = JSON.parse(JSON.stringify(g.publicState('p1')));
  g.destroy();
  return { ...st, ...extra };
}
const OPEN = { open: true, target: null };
const text = (node) => node.textContent.replace(/\s+/g, ' ').trim();

test('shows the card for an open window', (t) => {
  const c = boot();
  t.after(() => c.window.close());
  const st = roundStart({ bet: OPEN });
  c.msg({ type: 'state', state: st });
  const card = c.card();
  assert.ok(card, 'the card is there');
  assert.strictEqual(card.tagName, 'SECTION');
  assert.strictEqual(card, c.doc.getElementById('melds').firstElementChild, 'first in the meld area');
  assert.ok(!card.classList.contains('folded'));
  // One chip per other seat (in table order), then my own seat as "Ich", then "Niemand".
  const others = st.players.filter((p) => p.id !== 'p1');
  assert.deepStrictEqual(c.choices().map((b) => b.dataset.target), [...others.map((p) => p.id), 'p1', 'nobody']);
  assert.deepStrictEqual(c.choices().map((b) => text(b.querySelector('.betName'))), [...others.map((p) => p.name), 'Ich', 'Niemand']);
  assert.ok(c.choices().slice(0, -1).every((b) => b.querySelector('.opAvatar')), 'every seat with its face');
  assert.ok(c.choices().every((b) => b.tagName === 'BUTTON' && b.getAttribute('aria-pressed') === 'false'), 'nothing picked yet');
  assert.strictEqual(text(card.querySelector('.betEye')), 'Dein Tipp für diese Runde');
  assert.strictEqual(text(card.querySelector('.betAsk')), 'Wer wird mit der Pik Dame erwischt?');
  assert.strictEqual(text(card.querySelector('.betNote')), 'Richtig getippt: +10 EP. Der Tipp bleibt bis zum Rundenende geheim.');
  const close = card.querySelector('.betClose');
  assert.strictEqual(close.getAttribute('aria-label'), 'Schließen');
  assert.ok(close.querySelector('svg use[href="#i-close"]'), 'an icon from the sprite, not a glyph');
  assert.deepStrictEqual(c.errors, []);
});

test('the card speaks English too, the reward from XP_RULES', (t) => {
  const c = boot({ storage: { pikdame_lang: 'en' } });
  t.after(() => c.window.close());
  c.msg({ type: 'state', state: roundStart({ bet: OPEN }) });
  const card = c.card();
  assert.strictEqual(text(card.querySelector('.betEye')), 'Your bet for this round');
  assert.strictEqual(text(card.querySelector('.betAsk')), 'Who gets caught with the Queen of Spades?');
  assert.strictEqual(text(card.querySelector('.betNote')), 'A correct guess: +10 XP. Your bet stays secret until the round ends.');
  assert.deepStrictEqual(c.choices().slice(-2).map((b) => text(b.querySelector('.betName'))), ['Me', 'Nobody']);
  assert.strictEqual(card.querySelector('.betClose').getAttribute('aria-label'), 'Close');
  assert.match(client, /\+\$\{XP_RULES\.betHit\} EP\. Der Tipp bleibt/, 'the number comes from XP_RULES, never a literal');
});

test('a tap sends roundBet and folds', (t) => {
  const c = boot();
  t.after(() => c.window.close());
  const st = roundStart({ bet: OPEN });
  c.msg({ type: 'state', state: st });
  const target = st.players.find((p) => p.id !== 'p1');
  c.click(c.choices().find((b) => b.dataset.target === target.id));
  assert.deepStrictEqual(c.bets(), [{ type: 'roundBet', target: target.id }]);
  assert.ok(c.card().classList.contains('folded'), 'folded at once, before the server answers');
  assert.strictEqual(c.choices().length, 0, 'the choices are away');
  const fold = c.card().querySelector('.betFold');
  assert.strictEqual(fold.tagName, 'BUTTON');
  assert.strictEqual(text(fold), `Dein Tipp: ${target.name}`);
  assert.strictEqual(fold.getAttribute('aria-expanded'), 'false');

  // The server's answer keeps it folded; a tap on the line unfolds it with the pick marked.
  c.msg({ type: 'state', state: { ...st, bet: { open: true, target: target.id } } });
  assert.ok(c.card().classList.contains('folded'));
  c.click(c.card().querySelector('.betFold'));
  assert.ok(!c.card().classList.contains('folded'));
  const picked = c.choices().filter((b) => b.classList.contains('sel'));
  assert.deepStrictEqual(picked.map((b) => b.dataset.target), [target.id]);
  assert.deepStrictEqual(c.choices().map((b) => b.getAttribute('aria-pressed') === 'true'), c.choices().map((b) => b === picked[0]));

  // The guess may change within the window: "Niemand", then my own seat.
  c.click(c.choices().find((b) => b.dataset.target === 'nobody'));
  assert.deepStrictEqual(c.bets()[1], { type: 'roundBet', target: 'nobody' });
  assert.strictEqual(text(c.card().querySelector('.betFold')), 'Dein Tipp: Niemand');
  c.click(c.card().querySelector('.betFold'));
  c.click(c.choices().find((b) => b.dataset.target === 'p1'));
  assert.deepStrictEqual(c.bets()[2], { type: 'roundBet', target: 'p1' });
  assert.strictEqual(text(c.card().querySelector('.betFold')), 'Dein Tipp: Ich');
  assert.deepStrictEqual(c.errors, []);
});

test('a bet made before a reload comes back folded', (t) => {
  const c = boot({ storage: { pikdame_lang: 'en' } });
  t.after(() => c.window.close());
  const st = roundStart();
  const target = st.players.find((p) => p.id !== 'p1');
  c.msg({ type: 'state', state: { ...st, bet: { open: true, target: target.id } } });
  assert.ok(c.card().classList.contains('folded'));
  assert.strictEqual(text(c.card().querySelector('.betFold')), `Your bet: ${target.name}`);
});

test('without a connection nothing is picked', (t) => {
  const c = boot();
  t.after(() => c.window.close());
  c.msg({ type: 'state', state: roundStart({ bet: OPEN }) });
  c.ws().readyState = 3; // closed
  c.click(c.choices()[0]);
  assert.deepStrictEqual(c.bets(), []);
  assert.ok(c.card() && !c.card().classList.contains('folded'), 'the card stays open: no bet was made');
});

test('option off hides the card', (t) => {
  const off = boot({ storage: { pikdame_round_bet: '0' } });
  t.after(() => off.window.close());
  off.msg({ type: 'state', state: roundStart({ bet: OPEN }) });
  assert.strictEqual(off.card(), null);
  assert.ok(!off.doc.getElementById('roundBetCheckbox').checked, 'the stored choice shows in the sheet');

  // The switch in "Optionen" -> "Spielhilfen": on by default, takes the card off at once.
  const c = boot();
  t.after(() => c.window.close());
  c.msg({ type: 'state', state: roundStart({ bet: OPEN }) });
  const box = c.doc.getElementById('roundBetCheckbox');
  assert.ok(box.checked, 'on by default');
  const row = box.closest('.prefRow');
  assert.ok(row.closest('.prefGroup').querySelector('.prefGroupTitle').textContent === 'Spielhilfen');
  assert.strictEqual(row.querySelector('.prefLabel').textContent, 'Rundenwette');
  assert.ok(row.querySelector('svg.prefIcon use'), 'an icon from the sprite');
  box.checked = false;
  box.dispatchEvent(new c.window.Event('change', { bubbles: true }));
  assert.strictEqual(c.window.localStorage.getItem('pikdame_round_bet'), '0');
  assert.strictEqual(c.card(), null, 'off at once');
  box.checked = true;
  box.dispatchEvent(new c.window.Event('change', { bubbles: true }));
  assert.strictEqual(c.window.localStorage.getItem('pikdame_round_bet'), '1');
  assert.ok(c.card(), 'on again');
  assert.deepStrictEqual([...off.errors, ...c.errors], []);
});

test('closed window removes it', (t) => {
  const c = boot();
  t.after(() => c.window.close());
  const st = roundStart({ bet: OPEN });
  c.msg({ type: 'state', state: st });
  c.click(c.choices()[0]);
  assert.ok(c.card().classList.contains('folded'));
  // My first draw: the server closes the window, the folded line goes too.
  c.msg({ type: 'state', state: { ...st, bet: { open: false, target: c.bets()[0].target } } });
  assert.strictEqual(c.card(), null);

  const fresh = boot();
  t.after(() => fresh.window.close());
  fresh.msg({ type: 'state', state: roundStart({ bet: { open: false, target: null } }) });
  assert.strictEqual(fresh.card(), null);
});

test('the close button takes the card off for this round, the next round asks again', (t) => {
  const c = boot();
  t.after(() => c.window.close());
  const st = roundStart({ bet: OPEN });
  c.msg({ type: 'state', state: st });
  c.click(c.card().querySelector('.betClose'));
  assert.strictEqual(c.card(), null);
  assert.deepStrictEqual(c.bets(), [], 'closing bets nothing');
  c.msg({ type: 'state', state: st });
  assert.strictEqual(c.card(), null, 'a later state of the same round does not bring it back');
  c.msg({ type: 'state', state: { ...st, roundNumber: st.roundNumber + 1 } });
  assert.ok(c.card(), 'the next round asks again');
  assert.ok(!c.card().classList.contains('folded'));
});

test('no bet field, no card', (t) => {
  const c = boot();
  t.after(() => c.window.close());
  const st = roundStart();
  delete st.bet; // a team table, the Kartenhaus, an older server
  c.msg({ type: 'state', state: st });
  assert.strictEqual(c.card(), null);
  assert.ok(c.doc.querySelector('#melds .meldsEmptyState'), 'the meld area as before');
  assert.deepStrictEqual(c.errors, []);
});

test('the round quote waits for the card', (t) => {
  // Without a card the quote comes with the round's first state, as before.
  const plain = boot();
  t.after(() => plain.window.close());
  const none = roundStart();
  delete none.bet;
  plain.msg({ type: 'state', state: none });
  const quote = plain.toast();
  assert.ok(quote && quote.length > 10, 'this round has a quote');

  // With the card open it waits; the close button lets it through.
  const c = boot();
  t.after(() => c.window.close());
  const st = roundStart({ bet: OPEN });
  c.msg({ type: 'state', state: st });
  assert.ok(c.card());
  assert.strictEqual(c.toast(), null, 'held while the card is open');
  c.msg({ type: 'state', state: st });
  assert.strictEqual(c.toast(), null, 'still held on the next state');
  c.click(c.card().querySelector('.betClose'));
  assert.strictEqual(c.toast(), quote, 'shown once the card is closed');

  // A guess folds the card: the quote follows.
  const pick = boot();
  t.after(() => pick.window.close());
  pick.msg({ type: 'state', state: st });
  assert.strictEqual(pick.toast(), null);
  pick.click(pick.choices()[0]);
  assert.strictEqual(pick.toast(), quote);
  pick.click(pick.card().querySelector('.betFold'));
  assert.strictEqual(pick.toast(), null, 'reopened: the quote makes room again');
  pick.click(pick.choices()[1]);
  assert.strictEqual(pick.toast(), null, 'and is not said twice');

  // My first move takes the card away: the quote follows.
  const move = boot();
  t.after(() => move.window.close());
  move.msg({ type: 'state', state: st });
  assert.strictEqual(move.toast(), null);
  move.msg({ type: 'state', state: { ...st, bet: { open: false, target: null } } });
  assert.strictEqual(move.toast(), quote);

  // The round ended meanwhile: its quote is dropped, not shown over the result.
  const over = boot();
  t.after(() => over.window.close());
  over.msg({ type: 'state', state: st });
  over.msg({ type: 'state', state: { ...st, phase: 'roundEnd', bet: { open: false, target: null } } });
  assert.strictEqual(over.toast(), null);

  // A card that comes back folded (bet made, page reloaded) holds nothing.
  const folded = boot();
  t.after(() => folded.window.close());
  folded.msg({ type: 'state', state: { ...st, bet: { open: true, target: 'nobody' } } });
  assert.strictEqual(folded.toast(), quote);
  assert.deepStrictEqual([...plain.errors, ...c.errors, ...pick.errors, ...move.errors, ...over.errors, ...folded.errors], []);
});

test('the card is glass of the theme, its targets reach the tap floor, nothing of it loops', () => {
  const rule = (sel) => {
    const at = css.indexOf(`\n${sel} {`);
    assert.ok(at >= 0, `${sel} has a rule`);
    return css.slice(at, css.indexOf('}', at));
  };
  const card = rule('#betCard');
  assert.match(card, /background: var\(--glass-strong\)/);
  assert.match(card, /border: 1px solid var\(--glass-border\)/);
  assert.match(rule('.betChoice'), /min-height: var\(--tap-min\)/);
  assert.match(rule('.betFold'), /min-height: var\(--tap-min\)/);
  assert.match(rule('.betClose'), /width: var\(--tap-min\); height: var\(--tap-min\)/);
  assert.match(rule('.betChoice.sel'), /var\(--accent\)/, 'the accent marks the selection');
  const all = css.split('\n').filter((line) => /\.bet[A-Z]|#betCard/.test(line)).join('\n');
  assert.ok(!/animation|transition|infinite/.test(all), 'no animation of its own');
  assert.ok(!/font-size: [\d.]+(rem|px)/.test(all), 'sizes from the scale only');
  // One thing at a time: the meld hint waits while the card asks (with both, the meld area scrolled).
  assert.match(css, /\n#betCard:not\(\.folded\) ~ \.meldsEmptyState \{ display: none; \}/);
  assert.match(css, /\n@media \(orientation: landscape\) and \(max-height: 380px\), \(orientation: portrait\) and \(max-height: 700px\) \{ \.betNote \{ display: none; \} \}/,
    'low screens: the small print goes before the card outgrows the meld area');
  // Landscape (~400 px): the meld area holds one low card; its rules sit in the LAST landscape block.
  const land = css.slice(css.lastIndexOf('@media (orientation: landscape) and (max-height: 540px) {'));
  assert.match(land, /#betCard \{ --bet-w: 100%;/, 'across the meld area: five choices in one row');
  assert.match(land, /#betCard:has\(~ \.meldOwnerGroup\) :is\(\.betEye, \.betNote\) \{ display: none; \}/, 'over melds: the question and the choices only');
  assert.match(land, /#betCard\.folded \{ justify-content: flex-start; \}/, 'folded: left of the toast in the middle');
  assert.match(land, /#betCard ~ \.meldsEmptyState \{ display: none; \}/);
});

test('focus on a choice survives an incoming state, focus elsewhere is not taken', (t) => {
  const c = boot();
  t.after(() => c.window.close());
  const st = roundStart({ bet: OPEN });
  c.msg({ type: 'state', state: st });
  const target = c.choices()[1].dataset.target;
  c.choices()[1].focus();
  c.msg({ type: 'state', state: { ...st, log: [...(st.log || []), 'another seat moved'] } });
  const now = c.doc.activeElement;
  assert.ok(now && now.closest('#betCard'), 'focus stays inside the card');
  assert.strictEqual(now.dataset.target, target);
  // The close button keeps its focus too.
  c.card().querySelector('.betClose').focus();
  c.msg({ type: 'state', state: st });
  assert.ok(c.doc.activeElement.classList.contains('betClose'));
  // Focus outside the card stays where it was.
  const outside = c.doc.getElementById('statsBtn') || c.doc.querySelector('button:not(#betCard button)');
  outside.focus();
  c.msg({ type: 'state', state: st });
  assert.strictEqual(c.doc.activeElement, outside);
  assert.deepStrictEqual(c.errors, []);
});

test('a public server promises no XP on the card', (t) => {
  const c = boot();
  t.after(() => c.window.close());
  c.msg({ type: 'profiles', players: [], publicMode: true });
  c.msg({ type: 'state', state: roundStart({ bet: OPEN }) });
  assert.strictEqual(text(c.card().querySelector('.betNote')), 'Der Tipp bleibt bis zum Rundenende geheim.');
  assert.deepStrictEqual(c.errors, []);
});
