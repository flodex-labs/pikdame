// Round-end sheet (v2.37.0): the scores must be scannable on a phone.
//   - rows are best-first (by the round's delta) and one line each,
//   - only MY row has a breakdown and it starts folded (the summary shows
//     the two sums),
//   - the 15-emote bar is behind a button instead of taking three rows.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const pub = path.join(__dirname, '..', 'public');

function boot(storage = {}) {
  const html = fs.readFileSync(path.join(pub, 'index.html'), 'utf8');
  const dom = new JSDOM(html, { url: 'https://play.example/', runScripts: 'outside-only', pretendToBeVisual: true });
  const { window } = dom;
  const errors = [];
  const scrolledInto = [];

  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  window.navigator.vibrate = () => true;
  window.scrollTo = () => {};
  window.Element.prototype.scrollIntoView = function scrollIntoView() { scrolledInto.push(this); };
  let rafDepth = 0;
  window.requestAnimationFrame = (cb) => {
    if (rafDepth > 4) return 0;
    rafDepth += 1;
    try { cb(Date.now()); } finally { rafDepth -= 1; }
    return 0;
  };
  window.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ version: '0.0.0-test' }), text: () => Promise.resolve('') });
  window.AudioContext = function () {
    return {
      createOscillator: () => ({ connect: (x) => x, start() {}, stop() {}, type: 'sine', frequency: { setValueAtTime() {}, value: 0 } }),
      createGain: () => ({ connect: (x) => x, gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {} } }),
      destination: { connect: (x) => x }, currentTime: 0, state: 'running',
      resume: () => Promise.resolve(), suspend: () => Promise.resolve(),
    };
  };
  window.webkitAudioContext = window.AudioContext;

  let ws = null;
  window.WebSocket = class {
    constructor() { this._ls = {}; ws = this; this.readyState = 1; setTimeout(() => this._emit('open', {}), 0); }
    addEventListener(t, f) { (this._ls[t] = this._ls[t] || []).push(f); }
    removeEventListener(t, f) { this._ls[t] = (this._ls[t] || []).filter((x) => x !== f); }
    _emit(t, ev) {
      if (typeof this['on' + t] === 'function') this['on' + t](ev);
      for (const f of this._ls[t] || []) f(ev);
    }
    send() {} close() {}
  };
  // Real browsers expose the readyState constants; without them send()
  // would treat the open stub as dead and reconnect.
  window.WebSocket.OPEN = 1;
  window.WebSocket.CONNECTING = 0;
  window.onerror = (msg) => errors.push(String(msg));
  window.addEventListener('error', (e) => errors.push(String(e.message || e.error)));

  for (const [k, v] of Object.entries(storage)) window.localStorage.setItem(k, v);
  for (const src of ['i18n.js', 'client.js']) window.eval(fs.readFileSync(path.join(pub, src), 'utf8'));
  window.document.dispatchEvent(new window.Event('DOMContentLoaded', { bubbles: true }));
  return { window, errors, scrolledInto, ws: () => ws };
}


function roundEndState() {
  const mk = (id, name, score, extra = {}) => ({ roundScore: score, breakdown: { isWinner: !!extra.win, multiplier: 1 } });
  return {
    phase: 'roundEnd', roundNumber: 1, currentPlayerId: 'p1', turnPhase: 'draw', dealerId: 'b1',
    discardTop: null, drawPileCount: 30, discardPileCount: 3, log: [], tableMelds: [], lobbyReady: [],
    nextRoundReady: [], houseRules: {}, totals: { p1: -45, b1: 270, b2: 110, b3: -35 },
    lastRoundWinnerId: 'b1',
    lastRoundResult: { p1: mk('p1', 'Flo', -45), b1: mk('b1', 'Klaus', 270, { win: true }), b2: mk('b2', 'Horst', 110), b3: mk('b3', 'Maria', -35) },
    lastRoundStats: [
      { id: 'p1', name: 'Flo', laidOutCount: 3, handCount: 9, laidLines: [{ kind: 'low', count: 3, points: 15 }], handLines: [{ kind: 'low', count: 9, points: 45 }] },
      { id: 'b1', name: 'Klaus', laidOutCount: 15, handCount: 0 },
    ],
    players: [
      { id: 'p1', name: 'Flo', isBot: false, connected: true, handCount: 9, hand: [] },
      { id: 'b1', name: 'Klaus', isBot: true, connected: true, handCount: 0, botDifficulty: 'zen' },
      { id: 'b2', name: 'Horst', isBot: true, connected: true, handCount: 4, botDifficulty: 'zen' },
      { id: 'b3', name: 'Maria', isBot: true, connected: true, handCount: 6, botDifficulty: 'zen' },
    ],
  };
}

test('result sheet: best-first one-line rows, folded own breakdown, emotes behind a button', async (t) => {
  const { window, errors, ws } = boot();
  t.after(() => window.close());
  await new Promise((r) => setTimeout(r, 10));
  const sock = ws();
  sock._emit('message', { data: JSON.stringify({ type: 'joined', playerId: 'p1', playerToken: 't', sessionCode: 'ABCD' }) });
  sock._emit('message', { data: JSON.stringify({ type: 'state', state: roundEndState() }) });
  const doc = window.document;

  const names = [...doc.querySelectorAll('#resultBody .resultRow .resultName')].map((n) => n.textContent.trim());
  assert.deepEqual(names.map((n) => n.replace(/\s.*$/, '')), ['Klaus', 'Horst', 'Maria', 'Flo'], 'sorted by round delta, best first');
  assert.equal(doc.querySelectorAll('#resultBody .resultRowFoot').length, 0, 'no second text line per row any more');
  assert.ok(doc.querySelector('#resultBody .resultRow .resultTotal'), 'running total sits on the same line');

  const details = doc.querySelectorAll('#resultBody details.resultBreakdown');
  assert.equal(details.length, 1, 'breakdown only for my own row');
  assert.equal(details[0].open, false, 'folded by default');
  assert.match(details[0].querySelector('summary').textContent, /\+15.*[−-]45/, 'summary carries both sums');

  const bar = doc.getElementById('resultEmoteBar');
  const toggle = doc.getElementById('resultEmoteToggle');
  assert.ok(bar.classList.contains('hidden'), 'emote bar starts collapsed');
  toggle.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  assert.ok(!bar.classList.contains('hidden'));
  assert.equal(toggle.getAttribute('aria-expanded'), 'true');
  toggle.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  assert.ok(bar.classList.contains('hidden'));
  assert.deepEqual(errors, [], `Client-Fehler: ${errors.join(' | ')}`);
});

test('game over sheet: ranking leads, home next to rematch, personal line, chart on the result pane', async (t) => {
  const { window, errors, ws } = boot();
  t.after(() => window.close());
  await new Promise((r) => setTimeout(r, 10));
  const sock = ws();
  const st = roundEndState();
  Object.assign(st, {
    phase: 'gameOver',
    totals: { p1: 880, b1: 1045, b2: 610, b3: 320 },
    scoreHistory: [{ round: 1, totals: { p1: 100, b1: 80, b2: 0, b3: 40 } }, { round: 2, totals: st.totals }],
    gameOverInfo: { winnerId: 'b1', totalTurns: 90, totalRounds: 2, highlights: [], funTitle: { type: 'queenMagnet', name: 'Horst', count: 2 } },
  });
  sock._emit('message', { data: JSON.stringify({ type: 'joined', playerId: 'p1', playerToken: 't', sessionCode: 'ABCD' }) });
  sock._emit('message', { data: JSON.stringify({ type: 'state', state: st }) });
  sock._emit('message', { data: JSON.stringify({ type: 'progress', gainedXp: 120, xp: 500, level: { level: 4 }, record: { played: 43, won: 17 } }) });
  const doc = window.document;

  const ranks = [...doc.querySelectorAll('#resultBody .resultRank')].map((n) => n.textContent);
  assert.deepEqual(ranks, ['1.', '2.', '3.', '4.'], 'ranked by total');
  assert.equal(doc.querySelector('#resultBody .resultTotalBig').textContent, '1.045', 'total leads at game over');
  assert.equal(doc.querySelectorAll('#resultBody details.resultBreakdown').length, 0, 'no last-round breakdown at game over');
  assert.equal(doc.querySelectorAll('#resultBody .barGoal').length, 0, 'no 1000 tick at game over');
  // Leader Klaus: 1045 now, 775 before the round; the scale is 1045, not 1000.
  const solid = parseFloat(doc.querySelector('#resultBody .resultRow .barSolid').style.width);
  assert.ok(Math.abs(solid - (775 / 1045) * 100) < 0.1, `solid ${solid}% on a scale of the best total`);
  // The personal line moved into the pinned strip above the rematch button.
  assert.match(doc.getElementById('resultMe').textContent, /Platz 2 von 4.*\+120.*17\/43/);
  const panes = doc.querySelectorAll('#resultBody .resultPane');
  assert.ok(panes[0].querySelector('.scoreChart'), 'chart sits on the result pane');
  assert.ok(doc.querySelector('#resultBody .matchFacts'), 'facts as chips');
  assert.equal(doc.getElementById('resultMore').open, false, '"Mehr" stays folded');
  assert.ok(!doc.getElementById('resultHomeQuickBtn').classList.contains('hidden'), 'home button next to rematch');
  assert.ok(doc.getElementById('resultHomeBtn').classList.contains('hidden'), 'no duplicate in "Mehr"');
  assert.deepEqual(errors, [], `Client-Fehler: ${errors.join(' | ')}`);
});

test('result sheet: sort toggle switches to seat order and is remembered per device', async (t) => {
  const { window, errors, ws } = boot();
  t.after(() => window.close());
  await new Promise((r) => setTimeout(r, 10));
  const sock = ws();
  sock._emit('message', { data: JSON.stringify({ type: 'joined', playerId: 'p1', playerToken: 't', sessionCode: 'ABCD' }) });
  sock._emit('message', { data: JSON.stringify({ type: 'state', state: roundEndState() }) });
  const doc = window.document;
  const order = () => [...doc.querySelectorAll('#resultBody .resultRow .resultName')].map((n) => n.textContent.trim().replace(/\s.*$/, ''));

  assert.deepEqual(order(), ['Klaus', 'Horst', 'Maria', 'Flo'], 'points is the default');
  doc.querySelector('#resultBody .resultSortBtn[data-mode="seat"]').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  assert.deepEqual(order(), ['Flo', 'Klaus', 'Horst', 'Maria'], 'seat order = players as sent');
  assert.equal(window.localStorage.getItem('pikdame_result_sort'), 'seat');
  assert.equal(doc.querySelector('#resultBody .resultSortBtn[data-mode="seat"]').getAttribute('aria-pressed'), 'true');

  // A later re-render (next state) keeps the choice.
  sock._emit('message', { data: JSON.stringify({ type: 'state', state: roundEndState() }) });
  assert.deepEqual(order(), ['Flo', 'Klaus', 'Horst', 'Maria']);

  doc.querySelector('#resultBody .resultSortBtn[data-mode="points"]').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  assert.deepEqual(order(), ['Klaus', 'Horst', 'Maria', 'Flo']);
  assert.equal(window.localStorage.getItem('pikdame_result_sort'), 'points');
  assert.deepEqual(errors, [], `Client-Fehler: ${errors.join(' | ')}`);
});

// Round bet: the sheet says who bet on whom (state.lastRoundBets, public from the round end on).
function betState() {
  const st = roundEndState();
  // A second human at the table: Horst sits there himself.
  Object.assign(st.players[2], { isBot: false, botDifficulty: undefined });
  st.lastRoundBets = [{ playerId: 'p1', target: 'b2', hit: true }, { playerId: 'b2', target: 'nobody', hit: false }];
  return st;
}
function showSheet(sock, st, me = 'p1') {
  sock._emit('message', { data: JSON.stringify({ type: 'joined', playerId: me, playerToken: 't', sessionCode: 'ABCD' }) });
  sock._emit('message', { data: JSON.stringify({ type: 'state', state: st }) });
}
const rowOf = (doc, name) => [...doc.querySelectorAll('#resultBody .resultRow')]
  .find((r) => r.querySelector('.resultName').textContent.trim().startsWith(name));

test('round sheet shows who bet on whom', async (t) => {
  const { window, errors, ws } = boot();
  t.after(() => window.close());
  await new Promise((r) => setTimeout(r, 10));
  showSheet(ws(), betState());
  const doc = window.document;

  assert.equal(doc.querySelectorAll('#resultBody .resultBet').length, 2, 'one line per betting human, none for a bot');
  const myRow = rowOf(doc, 'Flo');
  const mine = myRow.querySelector('.resultBet');
  assert.ok(mine.classList.contains('hit') && !mine.classList.contains('miss'));
  assert.match(mine.textContent, /tippte auf Horst/);
  assert.match(mine.querySelector('.resultBetXp').textContent, /^\+10\sEP$/, 'my own hit names its XP');
  assert.equal(mine.querySelector('use').getAttribute('href'), '#i-check');
  assert.equal(mine.querySelector('svg.icon').getAttribute('aria-hidden'), 'true');
  assert.match(mine.querySelector('.visuallyHidden').textContent, /Richtig/, 'hit or miss is said in words too, not by the icon alone');
  // Inside the row, below its name line; the folded breakdown stays the row's last line.
  const kids = [...myRow.children];
  assert.ok(kids.indexOf(mine) > kids.indexOf(myRow.querySelector('.resultRowTop')));
  assert.ok(kids[kids.length - 1].matches('details.resultBreakdown'));

  const other = rowOf(doc, 'Horst').querySelector('.resultBet');
  assert.ok(other.classList.contains('miss') && !other.classList.contains('hit'));
  assert.match(other.textContent, /tippte auf niemanden/);
  assert.equal(other.querySelector('.resultBetXp'), null, 'a miss pays nothing');
  assert.equal(other.querySelector('use').getAttribute('href'), '#i-close');
  assert.match(other.querySelector('.visuallyHidden').textContent, /Daneben/);
  for (const bot of ['Klaus', 'Maria']) assert.equal(rowOf(doc, bot).querySelector('.resultBet'), null);
  // .hasBet is what the landscape layout hangs on: set exactly on the rows with a line.
  assert.deepEqual([...doc.querySelectorAll('#resultBody .resultRow.hasBet .resultName')].map((n) => n.textContent.trim()).sort(), ['Flo', 'Horst']);

  // A re-sort rebuilds the rows: the lines come back in the same rows.
  doc.querySelector('#resultBody .resultSortBtn[data-mode="seat"]').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  assert.equal(doc.querySelectorAll('#resultBody .resultBet').length, 2);
  assert.match(rowOf(doc, 'Flo').querySelector('.resultBet').textContent, /tippte auf Horst/);
  assert.match(rowOf(doc, 'Horst').querySelector('.resultBet').textContent, /tippte auf niemanden/);
  assert.deepEqual(errors, [], `Client-Fehler: ${errors.join(' | ')}`);
});

test('round sheet: XP only on my own hit, a bet on oneself says so, English copy', async (t) => {
  const seen = boot();
  t.after(() => seen.window.close());
  await new Promise((r) => setTimeout(r, 10));
  const st = betState();
  st.lastRoundBets = [{ playerId: 'p1', target: 'b1', hit: true }, { playerId: 'b2', target: 'b2', hit: true }];
  showSheet(seen.ws(), st, 'b2'); // Horst looks at the sheet
  const doc = seen.window.document;
  assert.equal(rowOf(doc, 'Flo').querySelector('.resultBetXp'), null, 'another seat\'s hit shows no XP');
  assert.match(rowOf(doc, 'Flo').querySelector('.resultBet').textContent, /tippte auf Klaus/);
  assert.match(rowOf(doc, 'Horst').querySelector('.resultBet').textContent, /tippte auf sich selbst/);
  assert.ok(rowOf(doc, 'Horst').querySelector('.resultBetXp'));
  assert.deepEqual(seen.errors, [], `Client-Fehler: ${seen.errors.join(' | ')}`);

  const en = boot({ pikdame_lang: 'en' });
  t.after(() => en.window.close());
  await new Promise((r) => setTimeout(r, 10));
  st.lastRoundBets = [{ playerId: 'p1', target: 'p1', hit: false }, { playerId: 'b2', target: 'nobody', hit: true }];
  showSheet(en.ws(), st, 'b2');
  const enDoc = en.window.document;
  assert.match(rowOf(enDoc, 'Flo').querySelector('.resultBet').textContent, /bet on themselves/);
  assert.match(rowOf(enDoc, 'Horst').querySelector('.resultBet').textContent, /bet on nobody/);
  assert.match(rowOf(enDoc, 'Horst').querySelector('.resultBetXp').textContent, /^\+10\sXP$/);
  assert.deepEqual(en.errors, [], `Client-Fehler: ${en.errors.join(' | ')}`);
});

// "You bet on me?": the seat that was bet on reads "dich", everybody else the name.
test('round sheet: a bet on the viewer reads "auf dich" / "on you", never the own name', async (t) => {
  const st = betState(); // Flo bet on Horst, Horst on nobody
  const target = boot();
  t.after(() => target.window.close());
  await new Promise((r) => setTimeout(r, 10));
  showSheet(target.ws(), st, 'b2'); // Horst, the target, looks
  const line = rowOf(target.window.document, 'Flo').querySelector('.resultBetText').textContent;
  assert.equal(line, 'tippte auf dich');
  assert.ok(!line.includes('Horst'));
  assert.deepEqual(target.errors, [], `Client-Fehler: ${target.errors.join(' | ')}`);

  const en = boot({ pikdame_lang: 'en' });
  t.after(() => en.window.close());
  await new Promise((r) => setTimeout(r, 10));
  showSheet(en.ws(), st, 'b2');
  assert.equal(rowOf(en.window.document, 'Flo').querySelector('.resultBetText').textContent, 'bet on you');

  // My own bet on myself stays "sich selbst": the bettor's self-bet comes first.
  const self = boot();
  t.after(() => self.window.close());
  await new Promise((r) => setTimeout(r, 10));
  st.lastRoundBets = [{ playerId: 'b2', target: 'b2', hit: false }, { playerId: 'p1', target: 'b1', hit: false }];
  showSheet(self.ws(), st, 'b2');
  assert.equal(rowOf(self.window.document, 'Horst').querySelector('.resultBetText').textContent, 'tippte auf sich selbst');
  // A third seat's bet on somebody else keeps the name.
  assert.equal(rowOf(self.window.document, 'Flo').querySelector('.resultBetText').textContent, 'tippte auf Klaus');
});

// jsdom loads no style.css: the landscape layout is a source contract (measured with ui-shots roundend-bets).
test('result sheets at ~400 px: the bet line sits beside the name, in the last landscape block', () => {
  const css = fs.readFileSync(path.join(pub, 'style.css'), 'utf8');
  const last = css.slice(css.lastIndexOf('@media (orientation: landscape) and (max-height: 540px)'));
  assert.ok(last.includes('.resultRow.hasBet > .resultRowTop { display: contents; }'), 'rank, name, total and delta become cells of the row');
  assert.ok(last.includes('.resultRow.hasBet > .resultBet { grid-area: 1 / 4;'), 'the line shares their line');
  // .resultBet, .resultBetText, .resultBetXp: every rule of the line.
  const betRules = css.match(/[^{}]*\.resultBet\w*[^{]*\{[^}]*\}/g) || [];
  assert.ok(betRules.length >= 6, `${betRules.length} rules for the line`);
  for (const name of ['.resultBetText', '.resultBetXp']) assert.ok(betRules.some((r) => r.includes(name)), `${name} is covered`);
  for (const rule of betRules) {
    assert.ok(!/background|#[0-9a-f]{3,8}\b|rgba?\(/i.test(rule.slice(rule.indexOf('{'))), `sheet colours only, no surface of its own: ${rule.trim()}`);
  }
});

function gameOverBetState() {
  const st = betState(); // the last round's bets are still in the state when the match ends
  return Object.assign(st, {
    phase: 'gameOver', totals: { p1: 880, b1: 1045, b2: 610, b3: 320 },
    scoreHistory: [{ round: 1, totals: { p1: 880, b1: 1045, b2: 610, b3: 320 } }],
    gameOverInfo: { winnerId: 'b1', totalTurns: 90, totalRounds: 1, highlights: [] },
  });
}

test('no bets, no line', async (t) => {
  for (const base of [betState, gameOverBetState]) {
    for (const bets of [[], undefined]) {
      const { window, errors, ws } = boot();
      t.after(() => window.close());
      await new Promise((r) => setTimeout(r, 10));
      const st = base();
      if (bets) st.lastRoundBets = bets; else delete st.lastRoundBets; // a state from a server before the feature
      showSheet(ws(), st);
      assert.equal(window.document.querySelectorAll('#resultBody .resultRow').length, 4);
      assert.equal(window.document.querySelectorAll('.resultBet').length, 0, `${st.phase}, lastRoundBets ${JSON.stringify(bets)}`);
      assert.equal(window.document.querySelectorAll('.resultRow.hasBet').length, 0);
      assert.deepEqual(errors, [], `Client-Fehler: ${errors.join(' | ')}`);
    }
  }
});

// The round that ends the match has no round sheet of its own: its bets show here.
test('game-over sheet shows the last round\'s bets', async (t) => {
  const { window, errors, ws } = boot();
  t.after(() => window.close());
  await new Promise((r) => setTimeout(r, 10));
  showSheet(ws(), gameOverBetState());
  const doc = window.document;
  assert.equal(doc.querySelectorAll('#resultBody .resultRank').length, 4, 'the game-over rows');
  assert.equal(doc.querySelectorAll('#resultBody .resultBet').length, 2, 'one line per betting human');

  const mine = rowOf(doc, 'Flo').querySelector('.resultBet');
  assert.ok(mine.classList.contains('hit') && !mine.classList.contains('miss'));
  assert.equal(mine.querySelector('.resultBetText').textContent, 'tippte auf Horst');
  assert.match(mine.querySelector('.resultBetXp').textContent, /^\+10\sEP$/);
  assert.equal(mine.querySelector('use').getAttribute('href'), '#i-check');
  const kids = [...rowOf(doc, 'Flo').children];
  assert.ok(kids.indexOf(mine) > kids.indexOf(rowOf(doc, 'Flo').querySelector('.resultRowBar')), 'below the bar, as on the round sheet');

  const other = rowOf(doc, 'Horst').querySelector('.resultBet');
  assert.ok(other.classList.contains('miss') && !other.classList.contains('hit'));
  assert.equal(other.querySelector('.resultBetText').textContent, 'tippte auf niemanden');
  assert.equal(other.querySelector('.resultBetXp'), null, 'XP only on my own hit');
  assert.equal(other.querySelector('use').getAttribute('href'), '#i-close');
  for (const bot of ['Klaus', 'Maria']) assert.equal(rowOf(doc, bot).querySelector('.resultBet'), null);
  assert.deepEqual([...doc.querySelectorAll('#resultBody .resultRow.hasBet .resultName')].map((n) => n.textContent.trim()).sort(), ['Flo', 'Horst']);

  // The sort switch rebuilds the rows here too.
  doc.querySelector('#resultBody .resultSortBtn[data-mode="seat"]').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  assert.equal(doc.querySelectorAll('#resultBody .resultBet').length, 2);
  assert.deepEqual(errors, [], `Client-Fehler: ${errors.join(' | ')}`);
});

test('identity chip: avatar opens the progress sheet, name still edits; streak sits with the daily tasks', async (t) => {
  const { window, errors, ws } = boot({ pikdame_player_name: 'Flo' });
  t.after(() => window.close());
  await new Promise((r) => setTimeout(r, 10));
  const sock = ws();
  const today = new Date().toISOString().slice(0, 10);
  sock._emit('message', { data: JSON.stringify({
    type: 'profiles', publicMode: false, globalStats: null,
    quests: { date: today, ids: ['finish_game', 'win_game', 'meld_jokers_3'] },
    players: [{ name: 'Flo', gamesPlayed: 3, gamesWon: 1, xp: 5320, dailyStreak: 6, daily: { streak: 6, best: 9, last: '2000-01-01', graceAt: null } }],
  }) });
  const doc = window.document;
  assert.equal(doc.querySelector('#identityAvatar .identityLevel').textContent, '14');
  assert.equal(doc.getElementById('questsSummary').textContent, '0/3 erledigt', 'tasks only, no level or streak');
  const flame = doc.getElementById('identityStreak');
  assert.ok(!flame.classList.contains('hidden'));
  assert.equal(flame.textContent, '6', 'streak on the chip');
  assert.ok(flame.classList.contains('pending'), 'not played today yet: outlined');

  doc.getElementById('identityAvatarBtn').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  assert.ok(!doc.getElementById('progressOverlay').classList.contains('hidden'), 'avatar opens the sheet');
  assert.match(doc.getElementById('progressContent').textContent, /Stufe 14/);
  assert.ok(doc.querySelector('#progressContent .pgLadder li.current'), 'current title marked');
  assert.match(doc.getElementById('progressContent').textContent, /Tagesserie.*6 Tage in Folge.*Rekord: 9 Tage/);
  doc.getElementById('progressCloseBtn').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  assert.ok(doc.getElementById('progressOverlay').classList.contains('hidden'));

  doc.getElementById('identityNameBtn').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  assert.ok(!doc.getElementById('nameInput').classList.contains('hidden'), 'name button still edits');
  assert.deepEqual(errors, [], `Client-Fehler: ${errors.join(' | ')}`);
});

test('progress sheet: XP rules shown in the client match game/Progression.js', () => {
  const { xpForGame, xpForTowerStage, XP_TOWER_CROWN, XP_BET_HIT } = require('../game/Progression');
  const src = fs.readFileSync(path.join(pub, 'client.js'), 'utf8');
  const m = src.match(/const XP_RULES = \{ base: (\d+), win: (\d+), perPoints: (\d+), towerFirstStar: (\d+), towerCrown: (\d+), betHit: (\d+) \};/);
  assert.ok(m, 'XP_RULES literal found in client.js');
  const rec = (won, score) => ({ winnerId: won ? 'p' : 'x', finalTotals: { p: score } });
  const base = xpForGame(rec(false, 0), 'p');
  assert.equal(Number(m[1]), base);
  assert.equal(Number(m[2]), xpForGame(rec(true, 0), 'p') - base);
  assert.equal(Number(m[3]), 1000 / (xpForGame(rec(false, 1000), 'p') - base));
  assert.equal(Number(m[4]), xpForTowerStage(0, 1), 'Kartenhaus: the first star of a floor');
  assert.equal(Number(m[5]), XP_TOWER_CROWN, 'Kartenhaus: a crowned month');
  assert.equal(Number(m[6]), XP_BET_HIT, 'round bet: a correct guess');
});

test('"Aufgaben": puzzle and challenge tiles show today\'s status; daily goals sit below', async (t) => {
  const today = new Date().toISOString().slice(0, 10);
  const { window, errors, ws } = boot({ pikdame_player_name: 'Flo' });
  t.after(() => window.close());
  window.fetch = (url) => Promise.resolve({
    ok: true,
    json: () => Promise.resolve(String(url).startsWith('/challengeboardz') ? { date: today, you: { rank: 3, score: 1120 } } : { version: '0' }),
    text: () => Promise.resolve(''),
  });
  await new Promise((r) => setTimeout(r, 10));
  ws()._emit('message', { data: JSON.stringify({
    type: 'profiles', publicMode: false, globalStats: null,
    quests: { date: today, ids: ['finish_game', 'win_game', 'meld_jokers_3'] },
    players: [{ name: 'Flo', gamesPlayed: 3, xp: 100, puzzles: { [today]: { tries: 2, solved: false } } }],
  }) });
  await new Promise((r) => setTimeout(r, 10));
  const doc = window.document;
  assert.equal(doc.getElementById('puzzleTileStatus').textContent, '2 Versuche');
  assert.equal(doc.getElementById('puzzleBtn').dataset.state, 'open');
  assert.equal(doc.getElementById('challengeTileStatus').textContent, 'Platz 3 · 1120 Pkt');
  assert.equal(doc.getElementById('challengeBtn').dataset.state, 'done');
  assert.ok(doc.getElementById('todaySection').contains(doc.getElementById('questsSection')), 'daily goals inside "Aufgaben"');
  assert.equal(doc.querySelector('#todaySection > h2').textContent, 'Aufgaben');
  assert.equal(doc.querySelector('#questsSection .questsTitle').textContent, 'Tagesziele');
  // "2 gegen 2" (a team lobby, the mode on) sits between the two.
  assert.deepEqual([...doc.querySelectorAll('.menuChips button')].map((b) => b.id), ['tutorialBtn', 'teamTableBtn', 'stammtischBtn'], 'mode row');
  assert.deepEqual(errors, [], `Client-Fehler: ${errors.join(' | ')}`);
});

test('"Meine Partien": summary, place badge, opponents with bot level, tap opens the chart', async (t) => {
  const { window, errors, ws } = boot({ pikdame_player_name: 'Flo' });
  t.after(() => window.close());
  await new Promise((r) => setTimeout(r, 10));
  const doc = window.document;
  doc.getElementById('statsBtn').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  doc.getElementById('statsTabHistoryBtn').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  ws()._emit('message', { data: JSON.stringify({ type: 'gameHistory', games: [{
    id: 'g1', finishedAt: Date.now(), startedAt: Date.now() - 42 * 60000, rounds: 2, won: false, myScore: 880, myId: 'p1',
    players: [{ id: 'p1', name: 'Flo', isBot: false }, { id: 'b1', name: 'Klaus', isBot: true, botDifficulty: 'zen' }],
    finalTotals: { p1: 880, b1: 1045 }, winnerId: 'b1', roundTotals: [{ p1: 300, b1: 200 }, { p1: 880, b1: 1045 }],
  }] }) });
  const box = doc.getElementById('historyContent');
  assert.match(box.querySelector('.histSummary').textContent, /1Partie0Siege880Ø Punkte/);
  assert.equal(box.querySelector('.histPlace').textContent, '2.');
  assert.equal(box.querySelector('.histOpp').textContent, 'gegen Klaus (Zen)');
  assert.match(box.querySelector('.histMeta').textContent, /42 min/);
  assert.match(box.querySelector('.histScore').textContent, /880.*2 Runden/);
  box.querySelector('.histCard').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  assert.ok(box.querySelector('.histDetail .scoreChart'), 'chart of the opened game');
  assert.equal(box.querySelectorAll('.histStandings li').length, 2);
  assert.deepEqual(errors, [], `Client-Fehler: ${errors.join(' | ')}`);
});

test('round sheet on a public server: no XP promised for a hit', async (t) => {
  const { window, errors, ws } = boot();
  t.after(() => window.close());
  await new Promise((r) => setTimeout(r, 10));
  ws()._emit('message', { data: JSON.stringify({ type: 'profiles', players: [], publicMode: true }) });
  showSheet(ws(), betState());
  const mine = rowOf(window.document, 'Flo').querySelector('.resultBet');
  assert.ok(mine.classList.contains('hit'));
  assert.equal(mine.querySelector('.resultBetXp'), null, 'public mode books no XP');
  assert.deepEqual(errors, [], `Client-Fehler: ${errors.join(' | ')}`);
});
