// game/TowerRule.js - the ONE acceptance rule of Kartenhaus deals, shared by the
// server's generator (TowerGen.js), scripts/tower-seeds.js and the tests.
'use strict';

/** Bump when the rule or the candidate order changes: stored months record it. */
const GEN_VERSION = 7; // 7: floors 1-9 gated by slip rates too; 6: boss deals with three stars in reach; 5: easier boss deals (Hard 60-80 / 50-70 / 40-60 %, two stars in reach)
const MEDIUM_GAMES = 100; // games of the medium player per candidate (floors 11-20)
const HARD_GAMES = 100; // ... and of Hard
const MAX_TRIES = 20000; // candidates per floor before it is reported
const NEAREST_TRIES = 2000; // candidates for the nearest-window fallback (TowerGen.js)

/** Floors 11-20: Hard with 10 % slips earns a star in at least this share (%) of its
 *  games, 50 on floor 11 down to 30 on floor 20 - a solid player can win every floor. */
const hardMin = (stage) => 50 - ((stage - 11) * 20) / 9;

/** ... and Mittel with 10 % slips in 40-80 % (floor 11) down to 10-50 % (floor 20): wide,
 *  since gated deals' medium rates split into ~0-20 % and ~60-100 % (docs/overview.md). */
const mediumMin = (stage) => 40 - ((stage - 11) * 30) / 9;
const mediumMax = (stage) => mediumMin(stage) + 40;

/** Boss floors (10, 15, 20): Hard with 10 % slips wins 60-80 / 50-70 / 40-60 % of its fights.
 *  A deal decides most of a fight (on random deals Hard wins 39 / 43 / 20 %, +-35 points from
 *  deal to deal), so the band is the difficulty; the ceiling keeps out deals Hard wins 9 of 10 times. */
const bossHardMin = (stage) => 60 - (stage - 10) * 2;
const bossHardMax = (stage) => bossHardMin(stage) + 20;
/** ... and Mittel 40-80 / 30-70 / 20-60 %: around Hard's band, since both score alike in a duel. */
const bossMediumWindow = (stage) => [bossHardMin(stage) - 20, bossHardMax(stage)];

/** ... and Hard wins with two stars in at least this share (%) of its fights: a deal Hard only
 *  ever wins with 2 life left has no second star in it for anyone. */
const BOSS_CLEAR_MIN = 20;
/** ... and with three stars in at least this share: December's first floor 15 was a deal Hard
 *  won in 64 % of its fights and never with half its life left. */
const BOSS_PERFECT_MIN = 5;

/** Floors 1-10: Hard's star must not be a landslide (floor 10: 60 points). */
const marginCap = (stage) => 260 - 20 * stage;

/** Floors 1-9 (months from LOW_GATE_FROM): Hard with 10 % slips in a band falling 85-100 % to 60-80 %
 *  (no ceiling with easy bots, floors 1-2), Mittel >= 60-40 %; one undisturbed Hard win let a single-line deal through. */
const lowHardMin = (stage) => 85 - ((stage - 1) * 25) / 8;
const lowHardMax = (stage) => (stage <= 2 ? 100 : lowHardMin(stage) + 20);
const lowMediumMin = (stage) => 60 - ((stage - 1) * 20) / 8;
const LOW_GATE_FROM = '2026-12';

/** Accepted medium rate [lo, hi] on floors 11-20. */
const mediumWindow = (stage) => [mediumMin(stage), mediumMax(stage)];

/** FNV-1a (32 bit). */
function fnv(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

/** The i-th candidate deal of a floor: the same on every replica and after every
 *  restart. `lane` keeps separate searches (fallback, emergency) apart. */
const candidateSeed = (month, stage, i, lane = 'a') => fnv(`${month}|${stage}|${lane}|${i}`) || 1;

module.exports = {
  GEN_VERSION, MEDIUM_GAMES, HARD_GAMES, MAX_TRIES, NEAREST_TRIES,
  hardMin, mediumMin, mediumMax, mediumWindow, bossHardMin, bossHardMax, bossMediumWindow, BOSS_CLEAR_MIN, BOSS_PERFECT_MIN, marginCap, lowHardMin, lowHardMax, lowMediumMin, LOW_GATE_FROM, fnv, candidateSeed,
};
