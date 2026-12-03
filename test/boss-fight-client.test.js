// The boss floors at the table (public/boss-fight.js): the rules as words, the last
// turn's events as effects, and the client's wiring. The module decides no rule.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
const Boss = require('../public/boss-fight.js');
const BossFight = require('../game/BossFight');
const BotTower = require('../game/BotTower');
const GameManager = require('../game/GameManager');

const pub = path.join(__dirname, '..', 'public');
const DE = (de) => de;
const EN = (de, en) => en;
const viewOf = (stage, play = () => {}) => {
  const boss = BossFight.BOSSES[stage];
  const s = BossFight.start(boss);
  play(s, boss);
  return BossFight.publicView(s, boss);
};

test('every boss of the engine has a face, a name and an entrance line in both languages', () => {
  for (const stage of Object.keys(BossFight.BOSSES)) {
    const view = viewOf(stage);
    assert.ok(Boss.known(view), `floor ${stage}`);
    assert.match(Boss.portraitSvg(view.id), /^<svg[^>]*aria-hidden="true"/);
    for (const L of [DE, EN]) {
      assert.ok(Boss.nameOf(view.id, L).length > 3);
      assert.ok(Boss.introLine(view, L).length > 10);
      assert.ok(Boss.lifeRule(view, L).text.includes('25'));
    }
  }
  assert.strictEqual(Boss.known({ id: 'dragon' }), false, 'an unknown boss draws nothing');
  assert.deepStrictEqual(Boss.traits({ id: 'dragon' }, DE), []);
});

test('every rule the server sends becomes a chip with an explanation; none is invented', () => {
  const keys = (stage) => Boss.traits(viewOf(stage), DE).map((t) => t.key);
  assert.deepStrictEqual(keys(10), ['ambush', 'combo']);
  assert.deepStrictEqual(keys(15), ['armor', 'combo']);
  assert.deepStrictEqual(keys(20), ['scratch', 'curse', 'crit', 'combo']);
  for (const stage of [10, 15, 20]) {
    for (const L of [DE, EN]) {
      for (const t of Boss.traits(viewOf(stage), L)) {
        assert.ok(t.label && t.title && t.text.length > 20 && t.icon, `${stage}/${t.key}`);
      }
    }
  }
  const de = Boss.traits(viewOf(10), DE).find((t) => t.key === 'ambush');
  assert.ok(de.label.includes('1,5') && Boss.traits(viewOf(10), EN)[0].label.includes('1.5'), 'the decimal mark follows the language');
});

test('the chips follow the fight: the ambush is spent after its hit, rage shows only when enraged', () => {
  const spent = viewOf(10, (s, boss) => BossFight.bossTurn(s, boss, { points: 40, newMelds: 1 }));
  assert.strictEqual(Boss.traits(viewOf(10), DE)[0].cls, 'armed');
  assert.strictEqual(Boss.traits(spent, DE)[0].cls, 'spent');
  const raging = viewOf(10, (s, boss) => {
    BossFight.playerTurn(s, boss, { points: 300, newMelds: 1 });
    BossFight.roundEnd(s, boss, {});
  });
  assert.strictEqual(raging.enraged, true);
  assert.strictEqual(Boss.traits(raging, DE)[0].key, 'rage');
  const catsDown = viewOf(20, (s, boss) => BossFight.playerTurn(s, boss, { points: 200, newMelds: 1 }));
  assert.strictEqual(Boss.traits(catsDown, DE).find((t) => t.key === 'scratch').cls, 'spent');
});

test('effects: my strike is one effect with its reason, then what struck me, each event once', () => {
  const view = viewOf(20, (s, boss) => BossFight.playerTurn(s, boss, { points: 80, newMelds: 2, holdsQueen: true }));
  const fx = Boss.effectsOf(view, 0, DE);
  assert.deepStrictEqual(fx.map((f) => [f.fx, f.amount]), [['strike', 120], ['claws', 3], ['curse', 10]]);
  assert.deepStrictEqual(fx[0].adds, [{ add: 0, amount: 100 }, { add: 1, amount: 20 }]);
  assert.strictEqual(fx[0].boss, 0, 'the cats took it all');
  assert.match(fx[0].label, /KOMBO ×1,5/);
  assert.deepStrictEqual(Boss.effectsOf(view, 99, DE), [], 'nothing twice');

  const hit = viewOf(10, (s, boss) => BossFight.bossTurn(s, boss, { points: 40, newMelds: 1 }));
  const [slash] = Boss.effectsOf(hit, 0, EN);
  assert.deepStrictEqual([slash.fx, slash.amount, slash.heavy], ['slash', 60, true]);
  assert.match(slash.label, /AMBUSH ×1\.5/);

  const armour = viewOf(15, (s, boss) => BossFight.playerTurn(s, boss, { points: 40, newMelds: 1 }));
  assert.match(Boss.effectsOf(armour, 0, DE)[0].label, /RÜSTUNG −10/);
});

test('the round end tells what the hand cards cost each side', () => {
  const view = viewOf(10, (s, boss) => BossFight.roundEnd(s, boss, { myHand: 35, bossHand: 20 }));
  assert.deepStrictEqual(Boss.handDamage(view), { me: 35, boss: 20 });
  assert.deepStrictEqual(Boss.handDamage(viewOf(10)), { me: 0, boss: 0 });
});

test('client contract: the module is loaded before client.js, switchable, and never a second rule', () => {
  const html = fs.readFileSync(path.join(pub, 'index.html'), 'utf8');
  const client = fs.readFileSync(path.join(pub, 'client.js'), 'utf8');
  const css = fs.readFileSync(path.join(pub, 'style.css'), 'utf8');
  const src = fs.readFileSync(path.join(pub, 'boss-fight.js'), 'utf8');
  assert.ok(html.indexOf('/boss-fight.js') > 0 && html.indexOf('/boss-fight.js') < html.indexOf('/client.js'));
  assert.match(html, /id="bossFxCheckbox"/, 'new animations can be switched off (CLAUDE.md 2c)');
  assert.match(html, /<symbol id="i-heart"/);
  assert.match(client, /window\.PikdameBoss \|\| null/, 'a stale cached page without the module still boots');
  assert.match(client, /fx: \(\) => bossFxOn/);
  // Life points are the server's: the module only reads them.
  assert.doesNotMatch(src, /\.(hp|me)\s*[-+]?=[^=]/, 'the table never changes a life');
  // Effects stay under every dialog; nothing shakes the whole table.
  assert.match(css, /#bossFx \{[^}]*z-index: var\(--z-table-fx\)/);
  assert.doesNotMatch(css, /#table\.bossFight[^{]*\{[^}]*animation/);
  // Reduced motion: no vortex, no pulse.
  const reduced = css.slice(css.lastIndexOf('.bossPanel.rage::before, .bossPanel.rage .bossPortrait, .biSpin'));
  assert.match(reduced, /animation: none/);
  assert.ok(Boss.FX_MS <= 400);
});

test('the entrance takes about 4.5 s and stages its beats, so the whole picture holds a second before it fades', () => {
  const css = fs.readFileSync(path.join(pub, 'style.css'), 'utf8');
  const intro = css.slice(css.indexOf('/* --- The entrance:'), css.indexOf('/* --- Result sheet:'));
  const fade = Number(/\.bossIntro\.leave \{ animation: biOut ([\d.]+)s/.exec(intro)[1]) * 1000;
  assert.ok(Boss.INTRO_MS + fade >= 4200 && Boss.INTRO_MS + fade <= 4800, `about 4.5 s (${Boss.INTRO_MS + fade} ms)`);
  // Each beat is a custom property on .bossIntro; an animation waits for its beat.
  const beats = Object.fromEntries([...intro.matchAll(/(--bi-[\w-]+):\s*([\d.]+)s/g)].map((m) => [m[1], Number(m[2]) * 1000]));
  const staged = [...intro.matchAll(/animation:\s*(bi\w+)\s+([\d.]+)s\s[^;]*?var\((--bi-[\w-]+)\)/g)]
    .map((m) => ({ beat: m[3], end: beats[m[3]] + Number(m[2]) * 1000 }));
  assert.deepStrictEqual([...new Set(staged.map((s) => s.beat))].sort(), Object.keys(beats).sort(), 'every beat is used, none is missing');
  const order = ['--bi-card', '--bi-name', '--bi-line', '--bi-vs'];
  for (let i = 1; i < order.length; i++) {
    assert.ok(beats[order[i]] - beats[order[i - 1]] >= 500, `${order[i]} comes a moment after ${order[i - 1]}`);
  }
  const allIn = Math.max(...staged.map((s) => s.end));
  assert.ok(allIn <= Boss.INTRO_MS - 1000, `everything is in by ${allIn} ms: a calm second before ${Boss.INTRO_MS}`);
  // The alarm pulses while the boss arrives and ends lit (an odd count); the vortex turns to the end.
  const pulse = /\.biAlert \{[^}]*animation: biPulse ([\d.]+)s ease-in-out (\d+) alternate both/.exec(intro);
  assert.ok(pulse && Number(pulse[1]) * Number(pulse[2]) * 1000 <= allIn && Number(pulse[2]) % 2 === 1, 'the alarm settles before the hold');
  const spin = /animation: biSpin ([\d.]+)s linear (\d+);/.exec(intro);
  assert.ok(spin && Number(spin[1]) * Number(spin[2]) * 1000 >= Boss.INTRO_MS + fade, 'the vortex turns until the entrance is gone');
  assert.doesNotMatch(intro, /infinite/, 'no endless loop (CLAUDE.md 2c)');
  for (const [, name, body] of intro.matchAll(/@keyframes (bi\w+) \{((?:[^{}]*\{[^{}]*\})*[^{}]*)\}/g)) {
    const props = [...body.matchAll(/([a-z-]+)\s*:/g)].map((m) => m[1]);
    assert.ok(props.length && props.every((p) => p === 'transform' || p === 'opacity'), `${name}: transform and opacity only (${props})`);
  }
  // Reduced motion: the whole picture at once, as long.
  assert.match(intro, /\.bossIntro\.still :is\(\.bossPortrait, \.biFloor, h2, \.biLine, \.biVs > \*\) \{ animation: none; \}/);
});

/** The table part on a bare page: the module reads `document` as a global; the clock is the test's. */
function introTable(t, { motion = true, fx = true } = {}) {
  const dom = new JSDOM('<!DOCTYPE html><body></body>');
  globalThis.document = dom.window.document;
  t.after(() => { delete globalThis.document; dom.window.close(); });
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const ends = [];
  const table = Boss.createTable({ L: DE, esc: String, motion: () => motion, fx: () => fx, onIntroEnd: () => ends.push('end') });
  const overlay = () => dom.window.document.querySelector('.bossIntro');
  return { table, overlay, ends, tick: (ms) => t.mock.timers.tick(ms) };
}

test('the entrance runs its full length on every appearance; a tap skips it at any moment', (t) => {
  const { table, overlay, ends, tick } = introTable(t);
  const view = viewOf(20);
  // A retry meets the same boss again: as long as the first time (no "seen" key).
  for (const n of [1, 2]) {
    assert.strictEqual(table.playIntro(view, { stage: 20 }), true);
    assert.strictEqual(overlay().querySelectorAll('.biRing').length, 9, 'the vortex');
    assert.strictEqual(overlay().querySelectorAll('.biSpin').length, 2, 'painted into two discs, never a layer per ring');
    assert.ok(overlay().querySelector('.biCats'), 'her cats in the face-off');
    assert.strictEqual(overlay().querySelector('.biSkip').textContent, 'Tippen zum Überspringen');
    assert.strictEqual(table.playIntro(view, { stage: 20 }), false, 'never two at once');
    tick(Boss.INTRO_MS - 1);
    assert.ok(table.introOpen() && !overlay().classList.contains('leave'), `appearance ${n}: still there just before its end`);
    assert.strictEqual(ends.length, n - 1, 'what waits for it keeps waiting');
    tick(1);
    assert.ok(!table.introOpen() && overlay().classList.contains('leave'), `appearance ${n}: ends after ${Boss.INTRO_MS} ms`);
    assert.strictEqual(ends.length, n);
    tick(240);
    assert.strictEqual(overlay(), null, 'gone after the fade');
  }
  for (const at of [0, 1200, Boss.INTRO_MS - 10]) {
    table.playIntro(view, { stage: 20 });
    tick(at);
    const before = ends.length;
    overlay().click();
    assert.ok(overlay().classList.contains('leaveFast') && !table.introOpen(), `a tap at ${at} ms skips it`);
    assert.strictEqual(ends.length, before + 1, 'what waited follows the tap');
    overlay().click(); // a second tap while it fades does nothing more
    tick(140);
    assert.strictEqual(overlay(), null);
    tick(Boss.INTRO_MS);
    assert.strictEqual(ends.length, before + 1, 'its own timer does not end it a second time');
  }
});

test('diagnostics: the entrance notes when it opens and why it closes (debug report)', (t) => {
  const dom = new JSDOM('<!DOCTYPE html><body></body>');
  globalThis.document = dom.window.document;
  t.after(() => { delete globalThis.document; dom.window.close(); });
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const notes = [];
  const table = Boss.createTable({ L: DE, esc: String, motion: () => true, fx: () => true, note: (s) => notes.push(s) });
  const view = viewOf(10);
  table.playIntro(view, { stage: 10 });
  t.mock.timers.tick(Boss.INTRO_MS);
  table.playIntro(view, { stage: 10 });
  dom.window.document.querySelector('.bossIntro:not(.leave)').click();
  table.playIntro(view, { stage: 10 });
  assert.strictEqual(table.playIntro(view, { stage: 10 }), false);
  assert.match(notes.at(-1), /^boss intro refused open=true known=true fx=true$/, 'a refused start says why');
  notes.pop();
  table.closeIntro(true, 'left table phase=playing boss=false fx=true');
  assert.match(notes[0], /^boss intro open \w+ floor 10$/);
  assert.match(notes[1], /^boss intro close timer \d+ms( hidden)?$/);
  assert.match(notes[3], /^boss intro close tap \w+ synthetic \d+ms( hidden)?$/, 'a tap says so, and whether the browser made it');
  assert.match(notes[5], /^boss intro close left table phase=playing boss=false fx=true \d+ms( hidden)?$/);
  const noNote = Boss.createTable({ L: DE, esc: String, motion: () => true, fx: () => true });
  assert.doesNotThrow(() => { noNote.playIntro(view, { stage: 10 }); noNote.closeIntro(false); }, 'no note hook: nothing breaks');
});

test('reduced motion: one still picture, as long', (t) => {
  const { table, overlay, tick } = introTable(t, { motion: false });
  assert.strictEqual(table.playIntro(viewOf(10), { stage: 10 }), true);
  assert.ok(overlay().classList.contains('still'));
  assert.strictEqual(overlay().querySelectorAll('.biRing').length, 0, 'no vortex');
  tick(Boss.INTRO_MS - 1);
  assert.ok(table.introOpen());
  tick(1);
  assert.ok(!table.introOpen());
});

test('"Boss-Effekte" off: no entrance', (t) => {
  const { table, overlay } = introTable(t, { fx: false });
  assert.strictEqual(table.playIntro(viewOf(15), { stage: 15 }), false);
  assert.strictEqual(overlay(), null);
});

/** The first state of a December boss floor, as the wire carries it: my draw, nobody moved. */
function bossFloorStart(stage) {
  const cfg = BotTower.stageConfig(stage, '2026-12');
  const g = new GameManager(() => {}, { deckSeed: cfg.seed, towerStage: stage, towerMonth: '2026-12' });
  g.maybeRunBotTurn = () => {};
  g.addOrReconnectPlayer('me', 'Ben');
  g.syncLobbyBots();
  g.startTowerRound();
  const state = JSON.parse(JSON.stringify(g.publicState('me')));
  g.destroy();
  return state;
}

/** The real client with the boss module in jsdom, joined to `code`. */
function bootClient(t, code, storage = {}) {
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', (e) => { if (!/Not implemented|navigation/.test(String(e.message))) errors.push(e.message); });
  const { window } = new JSDOM(fs.readFileSync(path.join(pub, 'index.html'), 'utf8'), {
    url: 'https://play.example/', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole,
  });
  t.after(() => window.close());
  window.matchMedia = (q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  window.navigator.vibrate = () => true;
  window.requestAnimationFrame = () => 0;
  window.scrollTo = () => {};
  window.Element.prototype.scrollIntoView = function scrollIntoView() {};
  window.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({}), text: () => Promise.resolve('') });
  let ws = null;
  window.WebSocket = class {
    constructor() { this.readyState = 0; this.listeners = {}; ws = this; }
    addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); }
    removeEventListener() {}
    send() {}
    close() {}
    fire(type, payload) {
      if (type === 'open') this.readyState = 1;
      for (const fn of this.listeners[type] || []) fn(payload === undefined ? {} : { data: JSON.stringify(payload) });
    }
  };
  window.WebSocket.CONNECTING = 0;
  window.WebSocket.OPEN = 1;
  window.sessionStorage.setItem('pikdame_splash_seen', '1');
  window.localStorage.setItem('pikdame_player_name', 'Ben');
  for (const [k, v] of Object.entries(storage)) window.localStorage.setItem(k, v);
  for (const src of ['i18n.js', 'boss-fight.js', 'client.js']) window.eval(fs.readFileSync(path.join(pub, src), 'utf8'));
  ws.fire('open');
  ws.fire('message', { type: 'joined', playerId: 'me', playerToken: 't', sessionCode: code });
  const doc = window.document;
  return { window, doc, errors, state: (st) => ws.fire('message', { type: 'state', state: st }), toast: () => doc.getElementById('toastContainer') };
}

test('at the table: what comes at the round start waits for the entrance and follows it; each try opens it again', (t) => {
  const state = bossFloorStart(10);
  assert.ok(state.bossFight && state.phase === 'playing' && state.currentPlayerId === 'me' && state.turnPhase === 'draw',
    'the player moves first on a boss floor: nothing of the boss plays under the entrance');
  assert.strictEqual(state.turnDeadline, null, 'and no turn clock runs down behind it');

  const first = bootClient(t, 'BOSS01');
  first.state(state);
  const intro = first.doc.querySelector('.bossIntro');
  assert.ok(intro, 'the entrance opens before the first card');
  assert.ok(!first.toast().classList.contains('visible'), "the round's line waits behind it");
  assert.strictEqual(first.doc.getElementById('cutReveal'), null, 'the cut card waits too');
  first.state(state); // any further broadcast
  assert.strictEqual(first.doc.querySelectorAll('.bossIntro').length, 1, 'opened once per try');
  intro.click();
  assert.ok(intro.classList.contains('leaveFast'));
  assert.ok(first.toast().classList.contains('visible') && first.toast().textContent.length > 10, 'the round\'s line follows the tap');
  assert.match(first.doc.querySelector('#cutReveal .cutRevealTitle').textContent, /Abhebekarte/, 'so does the cut card');
  assert.strictEqual(first.window.localStorage.getItem('pikdame_tower_intro'), 'BOSS01');
  assert.deepStrictEqual(first.errors, []);

  // "Nochmal": a new try is a new session, and the boss enters at full length again.
  const retry = bootClient(t, 'BOSS02', { pikdame_tower_intro: 'BOSS01' });
  retry.state(state);
  assert.ok(retry.doc.querySelector('.bossIntro:not(.leave):not(.leaveFast)'), 'a retry meets the boss again');

  // A reload inside the same try never replays it: the line shows at once.
  const resumed = bootClient(t, 'BOSS01', { pikdame_tower_intro: 'BOSS01' });
  resumed.state(state);
  assert.strictEqual(resumed.doc.querySelector('.bossIntro'), null);
  assert.ok(resumed.toast().classList.contains('visible'));
});

test('after a reload ("Nochmal", "Nächste Etage") the entrance waits for the studio intro instead of running out under it', async (t) => {
  const state = bossFloorStart(10);
  const c = bootClient(t, 'BOSS03', { pikdame_studio_logo: 'always' });
  assert.ok(c.doc.getElementById('studioSplash'), 'the studio intro plays on this load');
  c.state(state);
  assert.strictEqual(c.doc.querySelector('.bossIntro'), null, 'no entrance under the studio intro');
  assert.strictEqual(c.doc.getElementById('cutReveal'), null, 'the cut card waits as well');
  c.doc.getElementById('studioSplash').remove();
  await new Promise((r) => setTimeout(r, 650));
  assert.ok(c.doc.querySelector('.bossIntro:not(.leave):not(.leaveFast)'), 'it enters once the studio intro is gone');
  assert.deepStrictEqual(c.errors, []);
});
