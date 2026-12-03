/** Every committed Kartenhaus deal stays winnable: Zen in the human seat replays
 *  each floor (deterministic) and must earn a star with the recorded game hash
 *  (test/fixtures/tower-proofs.json, from scripts/tower-seeds.js); Hard replays
 *  where it has a proof (always on floors 1-2: the easy bots' dice). Without
 *  onnxruntime only Hard on floors without a Zen bot runs here, the CI job
 *  `tower-proofs` runs all of it. The old October tower (floors 1-10) predates
 *  the rule, and the month is closed: floors 11-20 were played with the old head
 *  starts (100-160), so there too only the hashes are checked.
 *  Intended bot change: `node scripts/tower-seeds.js --prove` refreshes the hashes. */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const BotTower = require('../game/BotTower');
const OnnxPolicy = require('../game/OnnxPolicy');
const TowerSeeds = require('../game/TowerSeeds');
const proofs = require('./fixtures/tower-proofs.json');
const { playFloor, needsNet } = require('../game/TowerPlay');
const { mediumWindow, hardMin, bossMediumWindow, bossHardMin, bossHardMax, BOSS_CLEAR_MIN, BOSS_PERFECT_MIN, lowHardMin, lowHardMax, lowMediumMin, LOW_GATE_FROM } = require('../game/TowerRule');

const net = OnnxPolicy.enabled() && OnnxPolicy.available();
const legacy = (month, stage) => month === BotTower.LEGACY_MONTH && stage <= 10;
const closed = (month) => month === BotTower.LEGACY_MONTH; // past, played on the old floors 11-20

test('every committed month has its proof games', () => {
  assert.deepStrictEqual(Object.keys(proofs).sort(), Object.keys(TowerSeeds).sort());
  for (const [month, seeds] of Object.entries(TowerSeeds)) {
    assert.deepStrictEqual(proofs[month].map((f) => f.seed), seeds, `${month}: proofs belong to the committed deals`);
    proofs[month].forEach((f, i) => {
      const stage = i + 1;
      if (legacy(month, stage)) return;
      if (!closed(month)) assert.ok(f.zen[0] >= 1, `${month} floor ${stage}: picked with a star for Zen`);
      if (f.hard) assert.ok(f.hard[0] >= 1, `${month} floor ${stage}: a Hard proof is a won game`);
      if (stage <= 2) assert.ok(f.hard, `${month} floor ${stage}: Hard proves the easy bots' dice`);
      // A boss floor (BossFight.js) is picked under its own gates, and its entry says so.
      const boss = !!BotTower.bossFor(stage, month);
      assert.strictEqual(!!f.boss, boss, `${month} floor ${stage}: ${boss ? 'a boss floor needs a deal picked as one' : 'no boss floor'}`);
      // Floors 1-9: one undisturbed Hard win is not enough from LOW_GATE_FROM on (a single-line deal).
      if (stage <= 10 && !boss && month >= LOW_GATE_FROM) {
        assert.ok(f.hard10 >= lowHardMin(stage) && f.hard10 <= lowHardMax(stage), `${month} floor ${stage}: Hard wins ${f.hard10} % (outside ${lowHardMin(stage).toFixed(1)}-${lowHardMax(stage).toFixed(1)} %)`);
        assert.ok(f.medium10 >= lowMediumMin(stage), `${month} floor ${stage}: medium wins ${f.medium10} % (< ${lowMediumMin(stage).toFixed(1)} %)`);
      }
      if (stage > 10 || boss) {
        // October was played before the Hard gate and this medium window (GEN_VERSION 2/3).
        if (month === BotTower.LEGACY_MONTH) return;
        const [lo, hi] = boss ? bossMediumWindow(stage) : mediumWindow(stage);
        const gate = boss ? bossHardMin(stage) : hardMin(stage);
        assert.ok(f.medium10 >= lo && f.medium10 <= hi, `${month} floor ${stage}: medium ${f.medium10} % outside ${lo.toFixed(1)}-${hi.toFixed(1)}`);
        assert.ok(f.hard10 >= gate, `${month} floor ${stage}: Hard wins ${f.hard10} % (< ${gate.toFixed(1)} %)`);
        if (boss) assert.ok(f.hard10 <= bossHardMax(stage), `${month} floor ${stage}: Hard wins ${f.hard10} %, too easy for a boss`);
        if (boss) assert.ok(f.hard2 >= BOSS_CLEAR_MIN, `${month} floor ${stage}: Hard wins clearly in ${f.hard2} % (< ${BOSS_CLEAR_MIN} %): no second star in the deal`);
        if (boss) assert.ok(f.hard3 >= BOSS_PERFECT_MIN, `${month} floor ${stage}: Hard wins with three stars in ${f.hard3} % (< ${BOSS_PERFECT_MIN} %): no third star in the deal`);
      }
    });
  }
});

test('the CI job really has the net', { skip: process.env.PIKDAME_TOWER_PROOFS_NET !== '1' }, () => {
  assert.ok(net, 'onnxruntime-node and the model must load in the tower-proofs job');
});

for (const proxy of ['hard', 'zen']) {
  const cases = [];
  for (const month of Object.keys(proofs).sort()) {
    proofs[month].forEach((f, i) => { if (f[proxy]) cases.push({ month, stage: i + 1, seed: f.seed, want: f[proxy] }); });
  }
  // Zen plays the net in the human seat; Hard's opponents may be Zen bots.
  const runnable = cases.filter((c) => net || (proxy === 'hard' && !needsNet(c.stage)));
  const skip = runnable.length ? false : 'needs onnxruntime-node (CI job tower-proofs)';
  test(`${proxy} replays ${runnable.length}/${cases.length} floors with a star and the recorded game`, { skip }, async () => {
    const bad = [];
    for (const c of runnable) {
      const o = await playFloor({ seed: c.seed, stage: c.stage, month: c.month, proxy });
      const [stars, margin, hash] = c.want;
      if (o.hash !== hash || o.stars !== stars || o.margin !== margin) {
        bad.push(`${c.month} floor ${c.stage}: ${o.stars}*/${o.margin}/${o.hash}, recorded ${stars}*/${margin}/${hash}`);
      }
      if (!closed(c.month) && o.stars < 1) bad.push(`${c.month} floor ${c.stage}: no star`);
    }
    assert.deepStrictEqual(bad, [], 'the bots or the engine play these deals differently now');
  });
}

// A replay drives every turn itself. The game's own bot timer (700-1300 ms) once
// played a turn behind its back while the net was slow (a cold model load, CPU
// load), so a recorded proof did not replay. A slow policy must change nothing.
test('a slow net answer never lets the game play a turn behind the replay', async (t) => {
  const f = proofs['2026-11'][6]; // floor 7: Zen and Hard bots
  const play = async (stallAt) => {
    let n = 0;
    t.mock.method(OnnxPolicy, 'enabled', () => true);
    t.mock.method(OnnxPolicy, 'chooseDrawSource', async () => null); // the heuristic decides, deterministically
    t.mock.method(OnnxPolicy, 'chooseDiscardCard', async () => {
      if (++n === stallAt) await new Promise((resolve) => setTimeout(resolve, 1500));
      return null;
    });
    try {
      return (await playFloor({ seed: f.seed, stage: 7, month: '2026-11', proxy: 'hard' })).hash;
    } finally {
      t.mock.restoreAll();
    }
  };
  const calm = await play(-1);
  // Without the guard a stall at the 8th answer let the bot timer change this game.
  for (const at of [4, 8]) assert.strictEqual(await play(at), calm, `a 1.5 s pause at answer ${at} changed the game`);
});

// The CI job tower-proofs: the server's own path builds one real month (worker,
// net, full rule) and every floor replays with the stored Zen proof.
test('a real month: the server builds it end to end, Zen replays every floor', { skip: process.env.PIKDAME_TOWER_GEN_E2E !== '1' && 'CI job tower-proofs (PIKDAME_TOWER_GEN_E2E=1)', timeout: 3 * 60 * 60 * 1000 }, async () => {
  assert.ok(net, 'needs onnxruntime-node');
  const { createTowerMonths } = require('../game/TowerMonths');
  const { memoryTowerStore } = require('../game/TowerMonthStore');
  const TowerGen = require('../game/TowerGen');
  const month = process.env.PIKDAME_TOWER_GEN_MONTH || '2027-01';
  const [y, m] = month.split('-').map(Number);
  const dayBefore = `${m === 1 ? y - 1 : y}-${String(m === 1 ? 12 : m - 1).padStart(2, '0')}-20`;
  const store = memoryTowerStore();
  const lines = [];
  const tm = createTowerMonths({ store, today: () => dayBefore, log: (l) => lines.push(l), warn: (l) => lines.push(`WARN ${l}`) });
  await tm.tick();
  await tm.stop();
  const floors = store.snapshot().months[month].floors;
  console.log(lines.filter((l) => /proven|WARN/.test(l)).join('\n'));
  for (let stage = 1; stage <= 20; stage++) {
    const f = floors[stage - 1];
    assert.ok(TowerGen.proven(f), `${month} floor ${stage}: a proven deal`);
    // Floors 11-20 may miss the medium window (nearest pick), never Hard's gate.
    assert.ok(!f.relaxed || stage > 10, `${month} floor ${stage}: by the full rule`);
    const o = await playFloor({ seed: f.seed, stage, month, proxy: 'zen' });
    assert.deepStrictEqual([o.stars, o.margin, o.hash], f.zen, `${month} floor ${stage}: Zen replays the stored proof`);
    if (stage > 10) {
      const [lo, hi] = mediumWindow(stage);
      if (!f.relaxed) assert.ok(f.medium10 >= lo && f.medium10 <= hi, `${month} floor ${stage}: medium ${f.medium10} %`);
      assert.ok(f.hard10 >= hardMin(stage), `${month} floor ${stage}: Hard ${f.hard10} %`);
    }
  }
});
