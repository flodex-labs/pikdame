#!/usr/bin/env node
// Screenshots of the real client with mock data, in every layout.
// Starts its own server on a temp data dir (never touches data/), routes the
// WebSocket through Playwright and rewrites/injects messages per scene.
//
//   node .claude/skills/ui-shots/scripts/ui-shots.js [--out DIR] [--views a,b] [--scenes a,b] [--port N] [--audit] [--signed-in] [--reduced-motion]
//
// --signed-in mocks a signed-in account (the /api/* answers below), season
// finale included: the start-up hint shows on the first start-screen shot.
// --email <address> gives it another address (a long one tests the ellipsis),
// --unconfirmed marks that address as not confirmed.
// --stammtische N (0-3, default 1): remembered Stammtische on the start screen.
//
// --audit also checks every shot for truncated or off-screen text, tap targets < 44 px,
// icon buttons without a name and (start screen) content below the fold;
// the report goes to <out>/audit.md.
//
// Views: phone (393x852), land (874x402), desk (1440x900), se (375x667), max (440x956), lap (1366x657), nar (1100x680).
// team-tile: a real tap on the start screen's "2 gegen 2" tile, then what opens.
// Scenes: lobby, lobby-open, progress, stats, stats-badges (trophy cabinet + a favourite's
// detail, then a rare badge's; favourites show with --signed-in), history, roundend, roundend-stats, gameover,
// gameover-stats (its Statistik tab: game totals open, new achievements),
// gameover-chart / gameover-chart-team (the score chart drawing itself, frozen at --film ms, then its end),
// table (needs --state <file>: a GameManager.publicState('p1') JSON in the playing phase),
// turns (an engine game turn by turn: an opponent on turn, the turn light mid-glide, then me; --perf <ms>: what the turns cost),
// table-stammtisch (an engine table at the mock Stammtisch, seen by a guest: Oma Gerda organizes, bots on Mittel),
// puzzle / puzzle-turn / puzzle-out (one meld laid), puzzle-refused (two melds laid at once: refused), puzzle-solved (3 stars + the tile),
// challenge (intro, attempt used),
// gamelobby (seats + house rules), botdiff (the strength picker), gameover-challenge,
// settings / settings-aids / settings-music (the start screen's "Optionen" sheet: top / play aids / music),
// settings-celebration (its "Siegesjubel" preview playing; --celebration <id> picks it),
// opp-moves / opp-moves-take: another player's turn in flight (engine states: a stock draw, a meld
// and the discard / a pile take instead of the draw), frames frozen at --film ms, then the end,
// own-meld / own-layoff / own-swap: my own cards in flight from the hand into my melds (a new
// meld, a lay-off, a joker swapped out), the same way; own-perf: what those moves cost the page
// (CDP Performance.getMetrics, no shots),
// game-settings (the gear at a live engine table: the sheet on top, then scrolled to its end),
// game-settings-debug (that sheet with the debug view on), table-debug (the debug view at a live
// table: its pages layout/net/render/game, then folded), home (the home dialog at the table, then
// its forfeit button armed by a first tap),
// sheet-reopen (settings sheet scrolled, closed, reopened), cardback (the card-back gallery, then a locked back tapped: its toast),
// tablemark (the table motif gallery, then a locked motif tapped: its toast; --mark <id> stores and unlocks that motif,
// so the table scenes show it),
// toast-goal (a daily goal completed by the finished match: its toast), account-saved (the account status after saving a password),
// music-hint (first click: music starts, one-time hint),
// account (the account sheet: level, season ladder; needs --signed-in),
// account-top (the same sheet as it opens: name, address, its status; needs --signed-in),
// account-setup (just confirmed, no sign-in method yet: the "Passkey or password" choice; needs --signed-in),
// account-admin (the sheet scrolled to its end: the admin link; needs --signed-in --admin),
// account-mail (its year-review mail switch; needs --signed-in),
// tower (the Kartenhaus sheet via its tile in "Aufgaben"), tower-detail (a tapped
// locked floor 14), tower-motion (frames: month change, a dealt card and a
// wobble), tower-film (the month change frozen at --film ms, then its end),
// tower-skip (a real tap during the month change), gameover-tower (a floor verdict).
// --tower mid|new|half|high|crowned|full picks the month in the mock (default mid:
// floors 1-8 built, 9 next); --closed '{"13":"building"}' closes floors; --tag names the shot.
// tower-start / tower-play / tower-sheet / tower-lock: a live Kartenhaus floor from the
// engine (its deal, bots, head start): the start card before the first move, the floor
// card mid-game, its rules sheet, a tap on the locked discard pile. --floor queen|goOut|
// noDiscard|all (the floor with exactly that handicap, looked up in BotTower.js) or a number;
// --take stock|pile: tower-play in my meld phase (action bar; after a pile take the undo chip).
// --fold full|compact: the floor card as the player chose it (stored); without it the automatic
// fold (in full for the first own turn, folded from the second); hidden: taken off the table by its ✕.
// --plain: the same deal and turns as a normal table (no Kartenhaus fields), to --measure against.
// --tap <selector>: tapped before the shot ('a;b' taps in order); --tag names the variant in the file name;
// --tap-freeze <ms> holds every animation at that moment (a frame of a fold mid-glide).
// --measure writes <out>/measure.json: the table regions (melds, hand, piles ...) per shot.
// unlock-pet (--signed-in): the one-time "a cat is waiting" card on the start screen, then tapped.
// unlock / unlock-lobby / unlock-roundend / unlock-gameover / unlock-queue: the badge unlock card
// on a running table (--badge <id>), the start screen, the result sheets, and its "+N" fold.
// gameover-win (I win the match, a new badge), stats-empty (a brand-new name: statistics
// empty state, then "Meine Partien" empty).
// "2 gegen 2": gamelobby-team (a real team lobby, a second socket joins, both teams named;
// -edit while I type, then -partners and botdiff-team), table-team (an engine team table;
// -named with my team's name, -rivals/-many both named, -b from team B), roundend-team,
// gameover-team(-win, -rivals: both named), history-team; at the mock Stammtisch:
// stammtisch-lobby-team, gameover-team-stammtisch, gameover-stammtisch.
// --lang en: the English client (text length). --ui-scale large|xlarge: the larger type. SHOTS_ROOT=<checkout>: shoot another
// checkout with this script (before/after pictures from one set of scenes).
// --light morning|noon|evening|night|HH:MM|now: the table light at that Berlin time
// (default noon = the table without the light; now = the real clock).
// --december: the client clock stands on 28 December and the server's year review
// is mocked - adds the "Aufgaben" chip and the scenes year / year-mid / year-bots /
// year-end (story cards), year-image (the share PNG, via the download fallback)
// and mail (the review mail's HTML). --settle <ms> waits before the lobby shot
// (the December snow starts at load and needs a few seconds to fall into view).
// Start-screen scenes may follow table or result scenes in any order: the page
// is reloaded to the start screen first.
// --name <name>: the mock player's name (default Flo). --scale <n>: device pixel ratio (default 2).
// --celebration <id>: my seat and profile carry that victory celebration (gameover-win plays it,
// settings-celebration previews it), its rain seeded: before and after shots show the same pieces.
// --freeze <ms> (with --celebration): the band's animations held at that moment.
// --safe-area: the installed web app's iPhone insets (status bar and home indicator zones).
// --occasion <id>|none: /statusz answers with that holiday as today (halloween, christmas, ...),
// or with none, whatever the real date; without it the server's real day decides.
// table-queen: the table of --state, then an opponent lays out the Queen of Spades: her announcement.
// --birthday: every table state carries the server's flag (someone seated has a birthday today):
// the cake in the felt; with --occasion <holiday> too, it shows which mark wins.
// bet: the round bet card on a round just dealt (engine state, the bet window open), then folded by a
// real tap on a seat (the round quote follows), then reopened: the pick marked. bet-melds: the card
// over melds the bots laid before my first move. --bet-case crowd: three humans with long names;
// --bet-case off: "Rundenwette" switched off (the same table without the card, to compare the regions).
// roundend-bets / gameover-bets: the round sheet and the game-over sheet with the last round's bets revealed
// (--bet-case crowd: four humans, every form of the line).
'use strict';
// The tower scenes play engine games with a human seat: those are no human moves for training.
process.env.PIKDAME_LOG_GAMES = '0';
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');

function loadPlaywright() {
  const tries = [process.env.PLAYWRIGHT_MODULE, 'playwright', '/opt/node-tools/node_modules/playwright'].filter(Boolean);
  for (const t of tries) { try { return require(t); } catch (e) { /* next */ } }
  throw new Error('playwright not found - set PLAYWRIGHT_MODULE to its path');
}

const arg = (name, def) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : def;
};
const ROOT = path.resolve(process.env.SHOTS_ROOT || path.resolve(__dirname, '../../../..'));
const OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'pikdame-shots')));
// 0: a free port, so several runs (and the views of one run) work side by side.
let PORT = Number(arg('port', 0));
const freePort = () => new Promise((resolve, reject) => {
  const srv = require('net').createServer();
  srv.on('error', reject);
  srv.listen(0, '127.0.0.1', () => { const { port } = srv.address(); srv.close(() => resolve(port)); });
});
const VIEWS = {
  phone: { width: 393, height: 852, mobile: true },
  land: { width: 874, height: 402, mobile: true },
  desk: { width: 1440, height: 900, mobile: false },
  se: { width: 375, height: 667, mobile: true },
  max: { width: 440, height: 956, mobile: true }, // iPhone Pro Max: 15 cards still fit one row
  lap: { width: 1366, height: 657, mobile: false }, // 1366x768 laptop minus browser chrome
  nar: { width: 1100, height: 680, mobile: false }, // the narrowest desktop layout
  fhd: { width: 1920, height: 1080, mobile: false }, // full-HD monitor, browser fullscreen (F11)
  fhd125: { width: 1536, height: 864, mobile: false }, // the same at 125 % OS scaling
};
const views = arg('views', 'phone,land,desk').split(',');
const scenes = arg('scenes', 'lobby,stats,history,roundend,gameover').split(',');
const AUDIT = process.argv.includes('--audit');
const SIGNED_IN = process.argv.includes('--signed-in');
const OCCASION = arg('occasion', ''); // a holiday id of game/Holidays.js, or none
const BIRTHDAY = process.argv.includes('--birthday'); // state.birthdayToday at the table
// With --signed-in: the mock account holds the admin role (the link in the account sheet).
const ADMIN = process.argv.includes('--admin');
const STILL = process.argv.includes('--reduced-motion'); // prefers-reduced-motion: reduce
const DECEMBER = process.argv.includes('--december');
const MEASURE = process.argv.includes('--measure');
// --report: the client's debug report (window.pikdameDebug.report()) per shot, as <shot>.debug.json.
const REPORT = process.argv.includes('--report');
const TOWER_MOCK = arg('tower', 'mid');
const CELEBRATION = arg('celebration', '');
const celebrating = CELEBRATION ? { celebration: CELEBRATION } : {};
const TAP_MIN = 44; // CLAUDE.md --tap-min
// --light: the table light follows the Berlin clock (public/table-light.js). Pinned to
// noon by default, so table shots compare across the day; morning|evening|night|HH:MM|now.
function lightCss(which) {
  if (which === 'now') return '';
  const hhmm = { morning: '08:30', noon: '13:00', evening: '20:00', night: '00:30' }[which] || which;
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm);
  if (!m) throw new Error(`--light ${which}: morning|noon|evening|night|HH:MM|now`);
  let w = { m: 0, d: 1, e: 0, n: 0 };
  try { w = require(path.join(ROOT, 'public', 'table-light.js')).phaseWeights(Number(m[1]) * 60 + Number(m[2])); } catch (e) { /* checkout without the light */ }
  return `#table { ${['m', 'd', 'e', 'n'].map((k) => `--tod-${k}: ${w[k].toFixed(4)} !important;`).join(' ')} }`;
}
const LIGHT_CSS = lightCss(arg('light', 'noon'));
// --safe-area: an iPhone 15's insets for the installed web app (viewport-fit=cover), set through
// the client's own --safe-* variables (Chromium has no insets of its own). Phone views only.
const SAFE_AREA_CSS = process.argv.includes('--safe-area')
  ? ':root { --safe-top: 59px !important; --safe-bottom: 34px !important; } @media (orientation: landscape) { :root { --safe-top: 0px !important; --safe-left: 59px !important; --safe-right: 59px !important; --safe-bottom: 21px !important; } }'
  : '';
// A normal UA: the server treats headless defaults as a crawler (no WebSocket).
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

// --- mock data ---------------------------------------------------------------
// "Today" is the server's game day (Europe/Berlin), not UTC.
const TODAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(new Date());
const NOW = Date.now();
const ME = arg('name', 'Flo');
const me = ME.toLowerCase(); // the Stammtisch summary keys players by lowercased name
// --mark <id>: my own table motif (client.js TABLE_MARKS), stored and unlocked (level 30, its badges).
const MARK = arg('mark', '');
const markUnlocks = MARK ? { xp: 23200, badges: { night_owl: NOW - 8e8, pd_hunter_50: NOW - 7e8, tower_crowned_1: NOW - 6e8 } } : { badges: {} };
const PROFILES = [
  { name: ME, gamesPlayed: 43, gamesWon: 17, totalScore: 31000, bestGameScore: 1385, xp: markUnlocks.xp || 5320, dailyStreak: 6,
    daily: { streak: 6, best: 11, last: '2000-01-01', graceAt: null },
    badges: { first_win: NOW - 9e8, pd_laid: NOW - 5e8, royal_flush: NOW - 3e8, marathon_10: NOW - 2e8, ...markUnlocks.badges }, favoriteBadges: ['games', 'wins'],
    puzzles: { [TODAY]: { tries: 1, solved: false } },
    towerStars: 17, towerCleared: 8, ...celebrating },
  { name: 'Oma Gerda', gamesPlayed: 120, gamesWon: 61, totalScore: 99000, bestGameScore: 1610, xp: 18000, badges: { first_win: 1 } },
  { name: 'Klaus', gamesPlayed: 15, gamesWon: 3, totalScore: 8000, bestGameScore: 1040, xp: 1200, badges: {} },
];
// The start-screen Stammtisch chip and its sheet (answered by the script, see below).
const dayBack = (n) => new Date(Date.parse(`${TODAY}T12:00:00Z`) - n * 864e5).toISOString().slice(0, 10);
const STAMMTISCH = {
  name: 'Familie Muster', gamesPlayed: 7, teamGames: 1, today: TODAY,
  // The newest first: today's "2 gegen 2" (Flo + Oma Gerda as "Die Löwen" against Klaus + a bot), two solo matches.
  // A bot's level names it in "Letzte Partien" (migrations/012; an older client says "Bot").
  recent: [
    { day: TODAY, teamMode: true, teamNames: ['Die Löwen', null], players: [
      { name: ME, isBot: false, score: 1150, won: true, team: 0 }, { name: 'Klaus', isBot: false, score: 960, won: false, team: 1 },
      { name: 'Oma Gerda', isBot: false, score: 930, won: true, team: 0 }, { name: 'Inge', isBot: true, score: 950, won: false, team: 1, botDifficulty: 'medium' }] },
    { day: dayBack(1), players: [{ name: 'Oma Gerda', isBot: false, score: 1040, won: true }, { name: ME, isBot: false, score: 905, won: false },
      { name: 'Klaus', isBot: false, score: 760, won: false }] },
    { day: dayBack(3), players: [{ name: ME, isBot: false, score: 1015, won: true }, { name: 'Oma Gerda', isBot: false, score: 880, won: false },
      { name: 'Uwe', isBot: true, score: 610, won: false, botDifficulty: 'hard' }] },
  ],
  series: { no: 3, games: 2, wins: { 'oma gerda': 1, [me]: 1 }, bestOf: 3, needed: 2 },
  goals: { level: 3, into: 40, need: 100, xp: 165, week: { start: '2026-10-12', games: 3, goal: 5, reached: false }, streak: 2, weeksReached: 4 },
  members: [
    { name: 'Oma Gerda', wins: 4, games: 7, avg: 612 }, { name: ME, wins: 2, games: 7, avg: 540 },
    { name: 'Klaus', wins: 1, games: 6, avg: 455 },
  ],
  pairwise: {
    'oma gerda': { [me]: { ahead: 5, behind: 2 }, klaus: { ahead: 4, behind: 2 } },
    [me]: { 'oma gerda': { ahead: 2, behind: 5 }, klaus: { ahead: 3, behind: 3 } },
    klaus: { 'oma gerda': { ahead: 2, behind: 4 }, [me]: { ahead: 3, behind: 3 } },
  },
};
// --signed-in: account answers by path. Seasons are months counted back from today.
const monthsBack = (n) => {
  const d = new Date(`${TODAY.slice(0, 7)}-15T12:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() - n);
  return d.toISOString().slice(0, 7);
};
const SEASON_RESULT = { season: monthsBack(1), place: 2, award: 'silver', seasonXp: 640, ranked: 14 };
const SEASON_AWARDS = [SEASON_RESULT,
  { season: monthsBack(2), place: 7, award: 'top10', seasonXp: 310, ranked: 12 },
  { season: monthsBack(3), place: 11, award: 'participant', seasonXp: 95, ranked: 12 }];
const ACCOUNT_API = {
  '/api/me': { ok: true, username: ME, email: arg('email', `${me.replace(/[^a-z0-9]/g, '') || 'player'}@example.org`), emailVerified: !process.argv.includes('--unconfirmed'),
    isAdmin: ADMIN, seasonResult: SEASON_RESULT, lastSeason: SEASON_RESULT, seasonAwards: SEASON_AWARDS },
  '/api/ladder': { ok: true, season: TODAY.slice(0, 7), lastSeason: SEASON_RESULT, seasonAwards: SEASON_AWARDS,
    me: { username: ME, xp: 5320, seasonXp: 410, season: TODAY.slice(0, 7), games: 43, wins: 17, rank: 2 },
    board: [{ username: 'Oma Gerda', seasonXp: 520 }, { username: ME, seasonXp: 410 }, { username: 'Klaus', seasonXp: 150 }] },
  '/api/account/methods': { ok: true, hasPassword: false, passkeys: [{ id: 'pk1', name: 'iPhone', createdAt: NOW - 9e8, lastUsedAt: NOW - 3e6 }], reviewMail: false },
};
const GLOBAL_STATS = { games: 8123, rounds: 61234, pikDamesLaidOut: 9001, pikDamesCaught: 4521, handAusRounds: 777 };
// Badge rarity as game/BadgeRarity.js sends it: common, rare (< rareBelow) and "< 1 %" (0), earned and locked.
const RARITY_MOCK = {
  first_win: 71, pd_laid: 64, pd_hunter_10: 23, pd_hunter_50: 4, marathon_10: 41, marathon_50: 12, marathon_100: 6,
  wins_10: 19, wins_50: 3, pd_caught: 88, royal_flush: 4, pik_royal: 0, run_13: 1, zen_trio: 0, streak_10: 2,
  score_500: 35, tower_3: 27, tower_crowned_12: 0, daily_7: 18, daily_30: 5, purple_heart_10: 33, puzzle_perfect_100: 0,
};
const BADGE_RARITY = { rareBelow: 10, percent: Object.fromEntries(require(path.join(ROOT, 'game', 'Badges')).BADGE_IDS
  .map((id, i) => [id, RARITY_MOCK[id] !== undefined ? RARITY_MOCK[id] : 11 + ((i * 23) % 58)])) };
const HISTORY = [
  { id: 'g1', finishedAt: NOW - 3600e3, startedAt: NOW - 3600e3 - 41 * 60e3, rounds: 3, won: true, myScore: 1040, myId: 'p1', stammtisch: true,
    players: [{ id: 'p1', name: ME }, { id: 'p2', name: 'Oma Gerda' }, { id: 'b1', name: 'Klaus', isBot: true, botDifficulty: 'zen' }],
    finalTotals: { p1: 1040, p2: 760, b1: 905 },
    roundTotals: [{ p1: 300, p2: 250, b1: 330 }, { p1: 700, p2: 500, b1: 720 }, { p1: 1040, p2: 760, b1: 905 }] },
  { id: 'g2', finishedAt: NOW - 30 * 3600e3, startedAt: NOW - 30 * 3600e3 - 55 * 60e3, rounds: 8, won: false, myScore: 880, myId: 'p1', challengeDate: TODAY,
    players: [{ id: 'p1', name: ME }, { id: 'b1', name: 'Horst', isBot: true, botDifficulty: 'medium' }],
    finalTotals: { p1: 880, b1: 1010 }, roundTotals: [] },
  // Older games, so "Letzte Partien" on the statistics sheet has ten to show.
  ...[[2, true, 1120, 905, 760], [3, false, 760, 1030, 610], [5, true, 1015, 880, 940], [9, true, 1050, 700, 985],
    [12, false, 640, 1005, 820], [15, false, 905, 990, 1040], [18, true, 1210, 980, 400], [21, false, 455, 1000, 870]].map(([days, won, me, a, b], i) => ({
    id: `gx${i}`, finishedAt: NOW - days * 86400e3, startedAt: NOW - days * 86400e3 - 48 * 60e3, rounds: 6, won, myScore: me, myId: 'p1',
    players: [{ id: 'p1', name: ME }, { id: 'p2', name: 'Oma Gerda' }, { id: 'b1', name: 'Klaus', isBot: true, botDifficulty: 'medium' }],
    finalTotals: { p1: me, p2: a, b1: b }, roundTotals: [] })),
];
const mk = (s, win) => ({ roundScore: s, breakdown: { isWinner: !!win, multiplier: 1 } });
const PLAYERS = [
  { id: 'p1', name: ME, isBot: false, connected: true, handCount: 9, hand: [], ...celebrating },
  { id: 'b1', name: 'Klaus', isBot: true, connected: true, handCount: 0, botDifficulty: 'zen' },
  { id: 'b2', name: 'Horst', isBot: true, connected: true, handCount: 4, botDifficulty: 'zen' },
  { id: 'b3', name: 'Maria', isBot: true, connected: true, handCount: 6, botDifficulty: 'zen' },
];
const SCORE_HISTORY = [
  { round: 1, totals: { p1: 120, b1: 60, b2: -20, b3: 40 } },
  { round: 2, totals: { p1: 250, b1: 330, b2: 90, b3: 75 } },
  { round: 3, totals: { p1: 205, b1: 600, b2: 200, b3: 40 } },
];
const BASE_STATE = {
  roundNumber: 3, currentPlayerId: 'p1', turnPhase: 'draw', dealerId: 'b1', discardTop: null, drawPileCount: 30,
  discardPileCount: 3, log: [], tableMelds: [], lobbyReady: [], nextRoundReady: [], houseRules: {}, players: PLAYERS,
  lastRoundWinnerId: 'b1', scoreHistory: SCORE_HISTORY,
  lastRoundStats: [
    { id: 'p1', name: ME, laidOutCount: 3, handCount: 9, pikDameLaidOut: 0, jokersLaidOut: 1,
      laidLines: [{ kind: 'joker', count: 1, points: 20 }, { kind: 'low', count: 2, points: 10 }],
      handLines: [{ kind: 'face', count: 3, points: 30 }, { kind: 'low', count: 6, points: 30 }, { kind: 'ace', count: 1, points: 20 }] },
    { id: 'b1', name: 'Klaus', laidOutCount: 15, handCount: 0, pikDameLaidOut: 1, jokersLaidOut: 2 },
    { id: 'b2', name: 'Horst', laidOutCount: 11, handCount: 4, pikDameLaidOut: 0, jokersLaidOut: 0 },
    { id: 'b3', name: 'Maria', laidOutCount: 9, handCount: 6, pikDameLaidOut: 0, jokersLaidOut: 1 },
  ],
};
const ROUND_END = { ...BASE_STATE, phase: 'roundEnd', totals: SCORE_HISTORY[2].totals,
  lastRoundResult: { p1: mk(-45), b1: mk(270, true), b2: mk(110), b3: mk(-35) } };
// roundend-bets / gameover-bets: a result sheet with the last round's bets revealed. Oma Gerda sits in Horst's
// seat; I hit, she missed (on me: "auf dich"). --bet-case crowd: four humans, a long name, all four bet (every
// form of the line) and I was caught with the Queen myself: her chip, the bet and its XP share my row.
const withBets = (base, crowd) => {
  const names = crowd ? { b1: 'Oma Gerda', b2: 'Maximilian-Alexan', b3: 'Wilhelmine' } : { b2: 'Oma Gerda' };
  const human = (p) => (names[p.id] ? { ...p, name: names[p.id], isBot: false, botDifficulty: undefined } : p);
  return { ...base, players: PLAYERS.map(human),
    lastRoundStats: BASE_STATE.lastRoundStats.map((s) => (names[s.id] ? { ...s, name: names[s.id] } : crowd ? { ...s, pikDameCount: 1 } : s)),
    lastRoundBets: crowd
      ? [{ playerId: 'p1', target: 'b2', hit: true }, { playerId: 'b1', target: 'nobody', hit: false },
        { playerId: 'b2', target: 'b2', hit: true }, { playerId: 'b3', target: 'p1', hit: true }]
      : [{ playerId: 'p1', target: 'b3', hit: true }, { playerId: 'b2', target: 'p1', hit: false }] };
};
const GAME_OVER = { ...BASE_STATE, phase: 'gameOver', roundNumber: 6, totals: { p1: 880, b1: 1045, b2: 610, b3: 320 },
  scoreHistory: [...SCORE_HISTORY, { round: 4, totals: { p1: 480, b1: 700, b2: 380, b3: 190 } },
    { round: 5, totals: { p1: 700, b1: 820, b2: 500, b3: 260 } }, { round: 6, totals: { p1: 880, b1: 1045, b2: 610, b3: 320 } }],
  lastRoundResult: { p1: mk(180), b1: mk(225, true), b2: mk(110), b3: mk(60) },
  gameStatsTotals: { p1: { pikDames: 1, jokers: 4 }, b1: { pikDames: 2, jokers: 7 } }, hasExportableGame: true,
  gameOverInfo: { winnerId: 'b1', finalTotals: {}, totalTurns: 214, totalRounds: 6,
    highlights: [{ type: 'queenCaught', round: 2, name: 'Horst' }, { type: 'bestRound', round: 3, name: 'Klaus', score: 270 }],
    funTitle: { type: 'queenMagnet', name: 'Horst', count: 2 } } };

// gameover-win: I win the match (and earn a badge, injected in the scene).
const GAME_OVER_WIN = { ...GAME_OVER, totals: { p1: 1045, b1: 880, b2: 610, b3: 320 },
  scoreHistory: GAME_OVER.scoreHistory.map((h, i, a) => (i === a.length - 1 ? { round: h.round, totals: { p1: 1045, b1: 880, b2: 610, b3: 320 } }
    : i === a.length - 2 ? { round: h.round, totals: { p1: 820, b1: 700, b2: 500, b3: 260 } } : h)),
  lastRoundResult: { p1: mk(225, true), b1: mk(180), b2: mk(110), b3: mk(60) },
  gameOverInfo: { ...GAME_OVER.gameOverInfo, winnerId: 'p1' } };

// gameover-chart: a match with three lead changes (rounds 2, 4 and the last one).
const GAME_OVER_SWING = { ...GAME_OVER,
  scoreHistory: [SCORE_HISTORY[0], SCORE_HISTORY[1], { round: 3, totals: { p1: 300, b1: 520, b2: 200, b3: 40 } },
    { round: 4, totals: { p1: 610, b1: 580, b2: 380, b3: 190 } }, { round: 5, totals: { p1: 800, b1: 760, b2: 500, b3: 260 } },
    { round: 6, totals: GAME_OVER.totals }],
  lastRoundResult: { p1: mk(80), b1: mk(285, true), b2: mk(110), b3: mk(60) } };

// "2 gegen 2" (roundend-team, gameover-team, gameover-team-win): Flo and Oma Gerda
// (team A, seats 0+2) against the bots Klaus and Horst (team B, seats 1+3).
const TEAMS = [['p1', 'p2'], ['b1', 'b2']];
const TEAM_PLAYERS = [
  { id: 'p1', name: ME, isBot: false, connected: true, handCount: 9, hand: [], ...celebrating },
  { id: 'b1', name: 'Klaus', isBot: true, connected: true, handCount: 0, botDifficulty: 'medium' },
  { id: 'p2', name: 'Oma Gerda', isBot: false, connected: true, handCount: 4 },
  { id: 'b2', name: 'Horst', isBot: true, connected: true, handCount: 6, botDifficulty: 'medium' },
];
const teamSums = (t) => TEAMS.map((ids) => ids.reduce((s, id) => s + (t[id] || 0), 0));
const teamHist = (rows) => rows.map((totals, i) => ({ round: i + 1, totals, teamTotals: teamSums(totals) }));
const TEAM_ROUNDS = [
  { p1: 120, b1: 60, p2: 150, b2: 40 }, { p1: 130, b1: 330, p2: 420, b2: 270 }, { p1: 240, b1: 600, p2: 375, b2: 245 },
];
const TEAM_BASE = { ...BASE_STATE, teamMode: true, teams: TEAMS, players: TEAM_PLAYERS, targetScore: 2000, teamNames: [null, null],
  lastRoundStats: BASE_STATE.lastRoundStats.map((s) => (s.id === 'b2' ? { ...s, id: 'p2', name: 'Oma Gerda' } : s.id === 'b3' ? { ...s, id: 'b2', name: 'Horst' } : s)) };
const TEAM_ROUND_END = { ...TEAM_BASE, phase: 'roundEnd', totals: TEAM_ROUNDS[2], teamTotals: teamSums(TEAM_ROUNDS[2]),
  scoreHistory: teamHist(TEAM_ROUNDS),
  lastRoundResult: { p1: mk(110), b1: mk(270, true), p2: mk(-45), b2: mk(-25) } };
// A team plays to 2000: eight rounds, team B ends at 2080 against 1910.
const TEAM_FINAL = [...TEAM_ROUNDS, { p1: 420, b1: 720, p2: 510, b2: 380 }, { p1: 560, b1: 850, p2: 640, b2: 520 },
  { p1: 700, b1: 980, p2: 780, b2: 640 }, { p1: 850, b1: 1040, p2: 930, b2: 760 }, { p1: 960, b1: 1150, p2: 950, b2: 930 }];
// My team named itself in the lobby; the bots' team has no name.
const teamOver = (rows, winnerTeam, out) => ({ ...TEAM_BASE, teamNames: ['Die Löwen', null], phase: 'gameOver', roundNumber: rows.length, totals: rows[rows.length - 1],
  teamTotals: teamSums(rows[rows.length - 1]), scoreHistory: teamHist(rows), lastRoundWinnerId: out,
  lastRoundResult: Object.fromEntries(Object.keys(rows[0]).map((id) => [id, mk(rows[rows.length - 1][id] - rows[rows.length - 2][id], id === out)])),
  gameStatsTotals: GAME_OVER.gameStatsTotals, hasExportableGame: true,
  gameOverInfo: { ...GAME_OVER.gameOverInfo, winnerId: null, teamMode: true, teams: TEAMS, winnerTeam,
    winnerIds: TEAMS[winnerTeam], teamTotals: teamSums(rows[rows.length - 1]), teamNames: ['Die Löwen', null], targetScore: 2000, totalTurns: 236 } });
const TEAM_GAME_OVER = teamOver(TEAM_FINAL, 1, 'b1');
// gameover-team-win: the same match the other way round, Flo went out last.
const swapTeams = (t) => ({ p1: t.b1, b1: t.p1, p2: t.b2, b2: t.p2 });
const TEAM_GAME_OVER_WIN = teamOver(TEAM_FINAL.map(swapTeams), 0, 'p1');
// gameover-team-rivals: both teams named - Klaus plays himself here and named his team.
const RIVAL_NAMES = ['Die Löwen', 'Kaffeeklatsch'];
const TEAM_GAME_OVER_RIVALS = { ...TEAM_GAME_OVER, teamNames: RIVAL_NAMES,
  players: TEAM_PLAYERS.map((p) => (p.id === 'b1' ? { id: 'b1', name: 'Klaus', isBot: false, connected: true, handCount: 0 } : p)),
  gameOverInfo: { ...TEAM_GAME_OVER.gameOverInfo, teamNames: RIVAL_NAMES } };

// history-team: today's "2 gegen 2" with Oma Gerda, won (the place is the team's).
const TEAM_HISTORY_GAME = { id: 'gteam', finishedAt: NOW - 1800e3, startedAt: NOW - 1800e3 - 52 * 60e3, rounds: 8, won: true, myScore: 1150, myId: 'p1',
  teamMode: true, teams: TEAMS, winnerIds: TEAMS[0], winnerTeam: 0, teamTotals: [2080, 1910], teamNames: ['Die Löwen', null], targetScore: 2000,
  players: TEAM_PLAYERS.map(({ id, name, isBot, botDifficulty }) => ({ id, name, isBot, botDifficulty })),
  finalTotals: TEAM_FINAL.map(swapTeams)[TEAM_FINAL.length - 1], roundTotals: TEAM_FINAL.map(swapTeams) };

// Kartenhaus months for --tower (best stars per floor), and the archive behind them.
const TOWER_BEST = {
  mid: { 1: 3, 2: 3, 3: 3, 4: 2, 5: 2, 6: 2, 7: 1, 8: 1 },
  new: {},
  half: { 1: 3, 2: 3, 3: 3, 4: 2, 5: 3, 6: 2, 7: 3, 8: 2, 9: 3, 10: 2, 11: 2, 12: 2 }, // 30 of 60 stars, 13 next
  high: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 2, 6: 2, 7: 2, 8: 1, 9: 1, 10: 1, 11: 2, 12: 1, 13: 1 },
  crowned: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 2, 7: 3, 8: 2, 9: 2, 10: 2, 11: 1, 12: 2, 13: 1, 14: 1, 15: 2, 16: 1, 17: 1, 18: 1, 19: 1, 20: 1 },
  full: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i + 1, 3])), // all 60 stars
};
// --closed '{"13":"building","17":"locked"}': floors the server has no proven deal for yet.
const TOWER_CLOSED = JSON.parse(arg('closed', '{}'));
const TOWER_ARCHIVE = [
  { month: monthsBack(1), best: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i + 1, i < 6 ? 3 : i < 14 ? 2 : 1])) },
  { month: monthsBack(2), best: { 1: 3, 2: 2, 3: 2, 4: 1, 5: 1, 6: 1, 7: 1 } },
];
// Kartenhaus: a floor-6 verdict (handicap 20) on a one-round game over.
const TOWER_STATE = { ...BASE_STATE, phase: 'gameOver', roundNumber: 1, towerStage: 6, scoreHistory: [],
  players: [PLAYERS[0], { ...PLAYERS[1], botDifficulty: 'hard' }, { ...PLAYERS[2], botDifficulty: 'hard' }, { ...PLAYERS[3], botDifficulty: 'medium' }],
  totals: { p1: 235, b1: 150, b2: 90, b3: -20 }, lastRoundWinnerId: 'p1',
  lastRoundResult: { p1: mk(235, true), b1: mk(150), b2: mk(90), b3: mk(-20) },
  gameOverInfo: { winnerId: 'p1', finalTotals: {}, totalTurns: 41, totalRounds: 1, highlights: [], funTitle: null } };
const TOWER_RESULT = { type: 'towerResult', month: TODAY.slice(0, 7), stage: 6, stars: 1, myScore: 235, bestBot: 150, handicap: 20, margin: 65, wentOut: true,
  clearMargin: 100, progress: { best: { 1: 3, 2: 3, 3: 3, 4: 2, 5: 2, 6: 1 }, improved: true, stars: 14, cleared: 6, unlocked: 7, crowned: false, crownedNow: false },
  xp: 10, level: { level: 14, into: 145, need: 750, total: PROFILES[0].xp + 10 } }; // the floor's first star
// --december: the admin preview's example numbers, under the mock name.
const DEC_NOW = Date.parse('2026-12-28T10:00:00Z');
const YEAR_REVIEW = { ...require(path.join(ROOT, 'game', 'YearReviewMail')).sampleReview('2026'), name: ME };

// Rewrite server -> client messages so the lobby shows the mock profile.
// --puzzle-kind turn|out: today's puzzle message carries a puzzle of that kind.
let puzzleKind = null;
let betScene = null; // scenes bet*: the state on the table; a roundBet is answered as the server would
let mockToday = null; // the server's day, to answer a re-dated meld check as 'today'
let puzzleSolved = false; // scene puzzle-solved: today solved first try, a perfect run of 4
function kindPuzzle(kind) {
  const DP = require(path.join(ROOT, 'game', 'DailyPuzzle'));
  const { addDays } = require(path.join(ROOT, 'game', 'GameDay'));
  let date = DP.ROTATION_START;
  while (DP.kindForDate(date).kind !== kind) date = addDays(date, 1);
  return DP.puzzleForDate(date);
}
// stammtisch-lobby: the next join is shown as a seat at the mock Stammtisch.
let bindStammtisch = false;
let emptyMe = false; // scene stats-empty: a brand-new name (no games, no history)
let teamHistory = false; // scene history-team: a won "2 gegen 2" on top of "Meine Partien"
let towerSceneBest = null; // tower-* scenes: one star already on the floor being played
let lastSessionCode = null; // gamelobby-team: a second socket joins the table I just opened
function rewrite(msg) {
  if (msg.type === 'joined' && msg.sessionCode) lastSessionCode = msg.sessionCode;
  if (msg.type === 'state' && BIRTHDAY && msg.state) msg.state.birthdayToday = true;
  if (msg.type === 'joined' && bindStammtisch) msg.stammtisch = { code: 'STMOCK1', name: STAMMTISCH.name };
  if (msg.type === 'profiles') { msg.players = emptyMe ? PROFILES.slice(1) : PROFILES; msg.globalStats = GLOBAL_STATS; msg.badgeRarity = BADGE_RARITY; }
  if (msg.type === 'gameHistory') msg.games = emptyMe ? [] : teamHistory ? [TEAM_HISTORY_GAME, ...HISTORY] : HISTORY;
  if (msg.type === 'towerInfo') {
    const BT = require(path.join(ROOT, 'game', 'BotTower'));
    const best = { ...(TOWER_BEST[TOWER_MOCK] || TOWER_BEST.mid), ...(towerSceneBest || {}) };
    const archive = TOWER_ARCHIVE.map((m) => ({ month: m.month, best: m.best, ...BT.summarize(m.best) }));
    Object.assign(msg, { best }, BT.summarize(best), { archive, totalStars: BT.summarize(best).stars + archive.reduce((n, m) => n + m.stars, 0) });
    // --boss: the month has its boss floors (the scratch server's switch is off).
    if (process.argv.includes('--boss')) { BT.setBossFrom(msg.month); msg.stages = BT.publicStages(msg.month); }
    // The mock month is complete unless --closed says otherwise: from 2027 a fresh data dir has no built months.
    msg.closed = TOWER_CLOSED;
  }
  // Like the server: favourite opponent and Stammtisch only for the signed-in owner.
  if (msg.type === 'yearReview' && DECEMBER) {
    Object.assign(msg, { available: true, season: true, review: SIGNED_IN ? YEAR_REVIEW : { ...YEAR_REVIEW, favorite: null, table: null } });
  }
  if (msg.type === 'puzzle') mockToday = msg.today;
  if (msg.type === 'puzzleMeldCheck' && puzzleKind) msg.date = mockToday;
  if (msg.type === 'puzzle' && puzzleKind) {
    const DP = require(path.join(ROOT, 'game', 'DailyPuzzle'));
    Object.assign(msg, DP.publicPuzzle(kindPuzzle(puzzleKind)), { date: msg.today, archive: false });
  }
  if (msg.type === 'puzzle' && puzzleSolved) {
    Object.assign(msg, { status: { tries: 1, solved: true, revealed: false, stars: 3 }, dayStars: 3, perfectStreak: { current: 4, best: 6 } });
  }
  return msg;
}

// --- Kartenhaus floors from the engine (tower-* scenes) ------------------------
// The floor is looked up by its handicaps, so new deals or head starts in
// BotTower.js never break the scenes. turns = how many of my turns are played.
function towerStageFor(want) {
  const BT = require(path.join(ROOT, 'game', 'BotTower'));
  if (/^\d+$/.test(want)) return Number(want);
  const hit = BT.TOWER_STAGES.find((s) => {
    const mods = s.mods || [];
    return want === 'all' ? mods.length === BT.MODS.length : mods.length === 1 && mods[0] === want;
  });
  if (!hit) throw new Error(`no Kartenhaus floor with --floor ${want}`);
  return hit.stage;
}
function towerState(stage, turns, take = '') {
  const BT = require(path.join(ROOT, 'game', 'BotTower'));
  const GM = require(path.join(ROOT, 'game', 'GameManager'));
  const month = BT.monthOf(TODAY);
  const cfg = BT.stageConfig(stage, month);
  const g = new GM(() => {}, { deckSeed: cfg.seed, towerStage: stage, towerMonth: month });
  g.addOrReconnectPlayer('p1', ME);
  g.syncLobbyBots();
  g.startTowerRound();
  let st = g.publicState('p1');
  for (let mine = 0, guard = 0; mine < turns && g.phase === 'playing' && guard < 600; guard++) {
    const cp = g.currentPlayer();
    g.runBotTurn(cp.id, { forced: !cp.isBot });
    const next = g.currentPlayer();
    if (g.phase === 'playing' && next && next.id === 'p1' && g.turnPhase === 'draw') { mine += 1; st = g.publicState('p1'); }
  }
  // --take stock|pile: my draw is done, the meld phase shows the action bar (and the undo chip).
  if (take && g.phase === 'playing' && g.currentPlayer().id === 'p1') {
    if (take === 'pile' && g.canTakeDiscardTop(g.currentPlayer(), g.discardPile[0])) g.drawFromDiscard('p1');
    else g.drawFromPile('p1');
    st = g.publicState('p1');
  }
  g.destroy();
  return st;
}
// A boss floor from the engine (--floor 10|15|20), played to its end by the bots: every state
// on the way, serialised as the wire would (publicState shares live arrays).
const bossFights = {}; // one fight per floor and run: every boss scene picks its moment from it
function bossFight(stage) {
  if (!bossFights[stage]) bossFights[stage] = playBossFight(stage);
  return bossFights[stage];
}
function playBossFight(stage) {
  const BT = require(path.join(ROOT, 'game', 'BotTower'));
  const GM = require(path.join(ROOT, 'game', 'GameManager'));
  const month = BT.monthOf(TODAY);
  BT.setBossFrom(month);
  const cfg = BT.stageConfig(stage, month);
  if (!cfg || !cfg.boss) throw new Error(`floor ${stage} is no boss floor`);
  const g = new GM(() => {}, { deckSeed: Number(arg('seed', cfg.seed)), towerStage: stage, towerMonth: month });
  g.maybeRunBotTurn = () => {};
  g.addOrReconnectPlayer('p1', ME);
  g.syncLobbyBots();
  g.startTowerRound();
  const states = [];
  // Without the cut reveal: its panel would cover every later moment (the page shows it on its first state).
  const keep = () => states.push(JSON.parse(JSON.stringify({ ...g.publicState('p1'), ...(states.length ? { lastCutReveal: null } : {}) })));
  keep();
  for (let guard = 0; g.phase !== 'gameOver' && guard < 3000; guard++) {
    if (g.phase === 'roundEnd') g.startNewRound();
    else { const cp = g.currentPlayer(); g.runBotTurn(cp.id, { forced: !cp.isBot }); }
    keep();
  }
  const record = g.lastGameRecord;
  const outcome = record ? BT.outcomeFromRecord(record, 'p1') : null;
  g.destroy();
  return { states, outcome };
}
// A live table from the engine (game-settings, home): my draw turn after a few turns, melds laid.
function tableState() {
  const GM = require(path.join(ROOT, 'game', 'GameManager'));
  const g = new GM(() => {}, { deckSeed: 7 });
  g.maybeRunBotTurn = () => {}; // the turns are driven here (CLAUDE.md: bot timer off)
  g.addOrReconnectPlayer('p1', ME);
  g.fillWithBots();
  g.startNewRound();
  let st = g.publicState('p1');
  for (let mine = 0, guard = 0; mine < 4 && g.phase === 'playing' && guard < 800; guard++) {
    const cp = g.currentPlayer();
    g.runBotTurn(cp.id, { forced: !cp.isBot });
    const next = g.currentPlayer();
    if (g.phase === 'playing' && next && next.id === 'p1' && g.turnPhase === 'draw') { mine += 1; st = g.publicState('p1'); }
  }
  g.destroy();
  return st;
}
// bet: a round just dealt, my bet window open. melds: the bots moved first and laid melds (the first
// seed where they do), I have not drawn yet. Serialised as the wire would; Math.random is seeded, so
// every view and run seats the same bots (their names decide how the choices wrap).
function betState(melds = false) {
  const GM = require(path.join(ROOT, 'game', 'GameManager'));
  const realRandom = Math.random;
  let s = 20261203;
  Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  try { return betDeal(GM, melds); } finally { Math.random = realRandom; }
}
function betDeal(GM, melds) {
  for (let seed = 7; seed < 400; seed++) {
    const g = new GM(() => {}, { deckSeed: seed });
    g.maybeRunBotTurn = () => {}; // the turns are driven here (CLAUDE.md: bot timer off)
    g.addOrReconnectPlayer('p1', ME);
    g.fillWithBots();
    g.startNewRound();
    if (g.phase === 'cutting') g.performCut(g.cutterId, 0.5);
    for (let guard = 0; melds && g.phase === 'playing' && g.currentPlayer().id !== 'p1' && guard < 8; guard++) g.runBotTurn(g.currentPlayer().id);
    const st = JSON.parse(JSON.stringify(g.publicState('p1')));
    g.destroy();
    if (st.phase !== 'playing' || !st.bet || !st.bet.open) continue;
    if (!melds || new Set(st.tableMelds.map((m) => m.ownerId)).size >= 2) return { ...st, lastCutReveal: null };
  }
  throw new Error('no deal for the bet scene');
}
// turns: a real engine game turn by turn, as the server sends it to p1 (one state per turn; my own
// turns are played by the bot). Seeded, so a before (SHOTS_ROOT=main) and an after see the same game.
function turnStates(turns) {
  const GM = require(path.join(ROOT, 'game', 'GameManager'));
  const realRandom = Math.random;
  let s = 20261112;
  Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  try {
    const g = new GM(() => {}, { deckSeed: 7 });
    g.maybeRunBotTurn = () => {}; // the turns are driven here (CLAUDE.md: bot timer off)
    g.addOrReconnectPlayer('p1', ME);
    g.fillWithBots();
    g.startNewRound();
    if (g.phase === 'cutting') g.performCut(g.cutterId, 0.5);
    const states = [];
    const keep = () => states.push(JSON.parse(JSON.stringify({ ...g.publicState('p1'), lastCutReveal: null })));
    keep();
    for (let i = 0; i < turns && g.phase === 'playing'; i++) {
      const cp = g.currentPlayer();
      g.runBotTurn(cp.id, { forced: !cp.isBot });
      if (g.phase !== 'playing') break;
      keep();
    }
    g.destroy();
    return states;
  } finally {
    Math.random = realRandom;
  }
}
// opp-moves: two engine states around ONE opponent turn (one state, as a bot sends it):
// before = its draw phase, after = drawn, a new meld laid, discarded. kind 'take': taken
// from a pile of 3+ cards instead of the stock.
function oppTurnStates(kind) {
  const GM = require(path.join(ROOT, 'game', 'GameManager'));
  const copy = (st) => JSON.parse(JSON.stringify(st));
  // Seeded bot names and decisions: before (SHOTS_ROOT=main) and after show the same table.
  const realRandom = Math.random;
  let s = 20261028;
  Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  try { return oppTurnSearch(GM, copy, kind); } finally { Math.random = realRandom; }
}
function oppTurnSearch(GM, copy, kind) {
  for (let seed = 1; seed < 400; seed++) {
    const g = new GM(() => {}, { deckSeed: seed });
    g.maybeRunBotTurn = () => {}; // the turns are driven here (CLAUDE.md: bot timer off)
    g.addOrReconnectPlayer('p1', ME);
    g.fillWithBots();
    g.startNewRound();
    for (let guard = 0; guard < 120 && g.phase === 'playing'; guard++) {
      const cp = g.currentPlayer();
      const before = copy(g.publicState('p1'));
      const stock = g.drawPile.length;
      g.runBotTurn(cp.id, { forced: !cp.isBot });
      if (cp.id === 'p1' || g.phase !== 'playing' || guard < 6) continue;
      const after = copy(g.publicState('p1'));
      const took = g.drawPile.length === stock;
      const laid = after.tableMelds.length > before.tableMelds.length;
      if (laid && (kind === 'take' ? took && before.discardCards.length >= 3 : !took)) { g.destroy(); return { before, after }; }
    }
    g.destroy();
  }
  throw new Error(`no opponent turn of kind ${kind}`);
}
// own-meld / own-layoff / own-swap: two engine states around ONE action of mine in my meld
// phase: a new meld of 4+ cards, cards laid off at a meld of mine, a joker swapped out.
// `ids` are the hand cards it uses (the scene selects them first, as a player would).
function ownMoveStates(kind) {
  const GM = require(path.join(ROOT, 'game', 'GameManager'));
  const Bot = require(path.join(ROOT, 'game', 'Bot'));
  const copy = (st) => JSON.parse(JSON.stringify(st));
  const realRandom = Math.random;
  let s = 20261112;
  Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  try {
    for (let seed = 1; seed < 600; seed++) {
      const g = new GM(() => {}, { deckSeed: seed });
      g.maybeRunBotTurn = () => {}; // the turns are driven here (CLAUDE.md: bot timer off)
      g.addOrReconnectPlayer('p1', ME);
      g.fillWithBots();
      g.startNewRound();
      for (let guard = 0; guard < 160 && g.phase === 'playing'; guard++) {
        const cp = g.currentPlayer();
        if (cp.id !== 'p1' || guard < 8) { g.runBotTurn(cp.id, { forced: !cp.isBot }); continue; }
        g.drawFromPile('p1');
        if (g.phase !== 'playing' || g.turnPhase !== 'meld') break;
        const mine = g.tableMelds.filter((m) => m.ownerId === 'p1');
        const plan = Bot.planBotMelds(cp.hand, mine);
        const before = copy(g.publicState('p1'));
        let ids = null;
        let r = null;
        if (kind === 'meld' && mine.length && plan.newMelds[0] && plan.newMelds[0].length >= 4 && cp.hand.length > plan.newMelds[0].length + 1) {
          ids = plan.newMelds[0].map((c) => c.id);
          r = g.layoutMeld('p1', ids, {}, { byOrder: false });
        } else if (kind === 'layoff' && plan.layOffs.length && !plan.newMelds.length && cp.hand.length > 2) {
          const meldId = plan.layOffs[0].meldId;
          ids = plan.layOffs.filter((l) => l.meldId === meldId).map((l) => l.card.id);
          r = ids.length > 1 ? g.layOffCards('p1', meldId, ids) : g.layOffCard('p1', meldId, ids[0]);
        } else if (kind === 'swap' && plan.jokerSwaps.length && cp.hand.length > 2) {
          ids = [plan.jokerSwaps[0].card.id];
          r = g.swapJoker('p1', plan.jokerSwaps[0].meldId, ids[0]);
        }
        if (r && r.ok && g.phase === 'playing') {
          const after = copy(g.publicState('p1'));
          g.destroy();
          return { before, after, ids };
        }
        if (ids) break; // refused: this deal is spoiled, the next one
        g.runBotTurn('p1', { forced: true });
      }
      g.destroy();
    }
  } finally { Math.random = realRandom; }
  throw new Error(`no own move of kind ${kind}`);
}
// table-team: a live "2 gegen 2" table - Oma Gerda is my partner, two bots the other
// team, mid-match totals (round 3), my draw turn after a few turns. named: my team's name.
function teamTableState(named = null, rivals = null) {
  const GM = require(path.join(ROOT, 'game', 'GameManager'));
  const g = new GM(() => {}, { deckSeed: 7, teamMode: true });
  g.maybeRunBotTurn = () => {};
  g.addOrReconnectPlayer('p1', ME);
  g.syncLobbyBots();
  g.addOrReconnectPlayer('p2', 'Oma Gerda');
  g.switchTeam('p2'); // the lobby seats her against me; she switches to my team
  if (named) g.setTeamName('p1', named);
  if (rivals) { g.addOrReconnectPlayer('pk', 'Klaus'); g.setTeamName('pk', rivals); } // a human rival names team B
  g.setAllBotsDifficulty('medium');
  g.fillWithBots();
  g.startNewRound();
  if (g.phase === 'cutting') g.performCut(g.cutterId, 0.5);
  g.players.forEach((p, i) => { g.totals[p.id] = [240, 420, 310, 180][i]; });
  g.roundNumber = 3;
  let st = g.publicState('p1');
  for (let mine = 0, guard = 0; mine < 4 && g.phase === 'playing' && guard < 800; guard++) {
    const cp = g.currentPlayer();
    g.runBotTurn(cp.id, { forced: !cp.isBot });
    const next = g.currentPlayer();
    if (g.phase === 'playing' && next && next.id === 'p1' && g.turnPhase === 'draw') { mine += 1; st = g.publicState('p1'); }
  }
  g.destroy();
  return st;
}
// table-stammtisch: a live table at the mock Stammtisch seen by a guest - Oma Gerda sat down
// first (she organizes), two bots on Mittel. A guest's chips must show the bots' level too.
// Math.random seeded (mulberry32): the same bot names and moves in a before and an after shot.
function stammtischGuestState() {
  const GM = require(path.join(ROOT, 'game', 'GameManager'));
  const random = Math.random;
  let seed = 20261031;
  Math.random = () => {
    seed = (seed + 0x6D2B79F5) >>> 0;
    let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  try {
    const g = new GM(() => {}, { deckSeed: 11 });
    g.maybeRunBotTurn = () => {};
    g.addOrReconnectPlayer('p2', 'Oma Gerda');
    g.addOrReconnectPlayer('p1', ME);
    g.syncLobbyBots();
    g.setAllBotsDifficulty('medium');
    g.fillWithBots();
    g.startNewRound();
    if (g.phase === 'cutting') g.performCut(g.cutterId, 0.5);
    let st = g.publicState('p1');
    for (let mine = 0, guard = 0; mine < 3 && g.phase === 'playing' && guard < 800; guard++) {
      const cp = g.currentPlayer();
      g.runBotTurn(cp.id, { forced: !cp.isBot });
      const next = g.currentPlayer();
      if (g.phase === 'playing' && next && next.id === 'p1' && g.turnPhase === 'draw') { mine += 1; st = g.publicState('p1'); }
    }
    g.destroy();
    return st;
  } finally {
    Math.random = random;
  }
}
// table-team-b: the same table seen from team B (my partner's ring orange), an opponent on turn
// beside it: the ring must not read as the turn highlight in any theme.
function teamTableOnB() {
  const st = teamTableState('Die Löwen');
  for (const k of ['teams', 'teamTotals', 'teamNames']) st[k] = st[k].slice().reverse();
  st.currentPlayerId = st.teams[0][0]; // an opponent's turn
  return st;
}
// table-team-many: late in a match, both teams named - my partner and I hold 13-card runs and
// many melds, the opponents a long run too (the ringed blocks must stay legible).
function teamTableMany() {
  const st = teamTableState('Die Löwen', 'Kaffeeklatsch');
  const cards = (suit, ranks, tag) => ranks.map((rank) => ({ real: { id: `${suit}${rank}-${tag}`, suit, rank, isJoker: false } }));
  const RUN = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
  const opp = st.players.find((p) => p.isBot).id;
  let n = 900;
  const add = (ownerId, type, slots, extra = {}) => st.tableMelds.push({ id: `meld-${n++}`, ownerId, type, suit: null, rank: null, slots, ...extra });
  add('p2', 'run', cards('H', RUN, 'x'), { suit: 'H' });
  add('p2', 'set', ['C', 'D', 'S', 'H'].map((s) => ({ real: { id: `${s}K-x`, suit: s, rank: 'K', isJoker: false } })), { rank: 'K' });
  add('p2', 'run', cards('C', ['3', '4', '5', '6', '7', '8'], 'x'), { suit: 'C' });
  add('p2', 'set', ['C', 'D', 'S'].map((s) => ({ real: { id: `${s}9-x`, suit: s, rank: '9', isJoker: false } })), { rank: '9' });
  add(opp, 'run', cards('S', ['5', '6', '7', '8', '9', '10', 'J'], 'y'), { suit: 'S' });
  add(opp, 'set', ['C', 'D', 'H'].map((s) => ({ real: { id: `${s}6-y`, suit: s, rank: '6', isJoker: false } })), { rank: '6' });
  add('p1', 'run', cards('D', RUN, 'z'), { suit: 'D' }); // not spades: a new ♠Q pops its banner
  add('p1', 'set', ['C', 'D', 'H'].map((s) => ({ real: { id: `${s}5-z`, suit: s, rank: '5', isJoker: false } })), { rank: '5' });
  return st;
}
// Where the table's regions sit (--measure): the floor card must not cost the melds or the hand.
function measurePage() {
  const box = (sel) => {
    const n = document.querySelector(sel);
    if (!n || n.classList.contains('hidden')) return null;
    const r = n.getBoundingClientRect();
    return r.width || r.height ? { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } : null;
  };
  const out = {};
  for (const sel of ['#topBar', '#opponents', '#melds', '#centerPiles', '#drawPile', '#discardPile', '#towerBar', '#towerBar .tbCard', '#towerBar .tbFold', '#towerBar .tbHide', '#towerStart', '#actionBar', '#handWrapper', '#hand']) out[sel] = box(sel);
  // The Kartenhaus sheet: the house, its play button, what scrolls and the smallest floor hit area.
  const sheet = document.querySelector('#towerOverlay:not(.hidden) .overlay-card');
  if (sheet) {
    for (const sel of ['#towerHouse', '#towerDetail', '#towerDetail .khPlay', '#towerCloseBtn']) out[sel] = box(sel);
    const side = sheet.querySelector('.khSide');
    const hits = [...document.querySelectorAll('#towerHouse .khNewLayer .khHit, #towerHouse > svg > .khFloor .khHit')]
      .map((h) => h.getBoundingClientRect()).map((r) => Math.round(Math.min(r.width, r.height) * 10) / 10);
    // A floor card's own size (unrotated): its SVG size times the house's scale.
    const svg = document.querySelector('#towerHouse svg');
    const face = document.querySelector('#towerHouse .khFace');
    const k = svg ? svg.getBoundingClientRect().width / svg.viewBox.baseVal.width : 0;
    out.tower = { sheetScroll: sheet.scrollHeight - sheet.clientHeight, sideScroll: side ? side.scrollHeight - side.clientHeight : null,
      minHit: hits.length ? Math.min(...hits) : null,
      card: face && k ? `${(face.width.baseVal.value * k).toFixed(1)}x${(face.height.baseVal.value * k).toFixed(1)}` : null };
  }
  // Any other open sheet: how many screens it scrolls, where "Schließen" and the sound switch end
  // (px from the sheet's top) and whether "Schließen" shows without scrolling.
  const ov = [...document.querySelectorAll('.overlay:not(.hidden)')].pop();
  const card = ov && !sheet && ov.querySelector('.overlay-card');
  if (card) {
    const cr = card.getBoundingClientRect();
    const close = (ov.dataset.sheetClose && document.getElementById(ov.dataset.sheetClose)) || card.querySelector(':scope > .btn-secondary');
    const sound = card.querySelector('label[for="soundCheckbox"], #soundToggle');
    const end = (n) => Math.round(n.getBoundingClientRect().bottom - cr.top + card.scrollTop);
    out.sheet = { id: ov.id, w: Math.round(cr.width), h: Math.round(cr.height), scrollH: card.scrollHeight, clientH: card.clientHeight,
      screens: Math.round((card.scrollHeight / card.clientHeight) * 100) / 100,
      closeEnd: close ? end(close) : null,
      closeVisible: close ? close.getBoundingClientRect().bottom <= Math.min(cr.bottom, innerHeight) + 1 : null,
      soundEnd: sound ? end(sound) : null };
  }
  return out;
}

// --- layout audit (runs in the page) ------------------------------------------
// Only the topmost open overlay counts when one is open: the blurred page
// behind it is not what the player can touch.
function auditPage(tapMin) {
  const overlays = [...document.querySelectorAll('.overlay:not(.hidden)')]
    .filter((o) => getComputedStyle(o).display !== 'none');
  const root = overlays.length ? overlays[overlays.length - 1] : document.body;
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return false;
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
      if (n.tagName === 'DETAILS' && !n.open && n !== el && !n.querySelector('summary').contains(el)) return false;
    }
    return true;
  };
  const label = (el) => {
    const id = el.id ? `#${el.id}` : '';
    const cls = !id && typeof el.className === 'string' && el.className.trim() ? `.${el.className.trim().split(/\s+/)[0]}` : '';
    const text = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    return `${el.tagName.toLowerCase()}${id}${cls}${text ? ` "${text}"` : ''}`;
  };
  const out = { truncated: [], offscreen: [], smallTargets: [], unnamed: [], fold: null };
  const vw = document.documentElement.clientWidth;
  const inScroller = (el) => {
    for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
      if (/auto|scroll/.test(getComputedStyle(n).overflowX)) return true;
    }
    return false;
  };
  for (const el of root.querySelectorAll('*')) {
    if (!visible(el) || el.closest('.seoIntro, .visuallyHidden')) continue;
    const cs = getComputedStyle(el);
    // Text clipped by its own box. Measure the text itself (a Range), not
    // scrollWidth: decorative pseudo-elements inflate scrollWidth.
    if ((cs.textOverflow === 'ellipsis' || cs.overflowX === 'hidden' || cs.overflowX === 'clip') &&
        (el.textContent || '').trim() && !el.querySelector('svg, canvas, img')) {
      const range = document.createRange();
      range.selectNodeContents(el);
      const textW = range.getBoundingClientRect().width;
      const box = el.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if (textW > box + 1) out.truncated.push(label(el));
    }
    // Text the screen edge cuts off: no box of its own clips it, the viewport does
    // (English "Head start 160" ran past a landscape edge). Scrollers and pieces in flight are fine.
    const own = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    if (own.length && !el.getAnimations().some((a) => a.playState === 'running')) {
      const range = document.createRange();
      range.setStartBefore(own[0]);
      range.setEndAfter(own[own.length - 1]);
      const tr = range.getBoundingClientRect();
      if (tr.width && (tr.right > vw + 1 || tr.left < -1) && !inScroller(el)) out.offscreen.push(label(el));
    }
    const interactive = el.matches('button, a[href], input:not([type=hidden]), select, summary, [role=button]');
    if (interactive) {
      const r = el.getBoundingClientRect();
      // Inline links in running text are exempt (WCAG 2.5.8 inline exception).
      const inline = el.tagName === 'A' && cs.display === 'inline';
      // A hit area stretched by an absolute ::after (e.g. .resultSortBtn) counts.
      const after = getComputedStyle(el, '::after');
      const stretched = after.content !== 'none' && after.position === 'absolute' && parseFloat(after.height) >= tapMin;
      // So does the <label> around (or for) an input: a switch row is the target.
      const lab = el.matches('input') && (el.closest('label') || (el.id && document.querySelector(`label[for="${el.id}"]`)));
      const lr = lab ? lab.getBoundingClientRect() : null;
      const labelled = !!lr && Math.min(lr.width, lr.height) >= tapMin;
      if (!inline && !stretched && !labelled && Math.min(r.width, r.height) < tapMin) out.smallTargets.push(`${label(el)} ${Math.round(r.width)}x${Math.round(r.height)}`);
      if (el.matches('button, [role=button]') && !(el.textContent || '').trim() &&
          !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby') && !el.getAttribute('title')) {
        out.unnamed.push(label(el));
      }
    }
  }
  // Start screen must fit a portrait phone without scrolling (landscape may
  // scroll): where do the tools end?
  const tools = document.querySelector('.lobbyTools');
  const portrait = window.innerHeight > window.innerWidth;
  // Only the start screen must fit; a game lobby (seats, house rules) scrolls.
  const start = document.getElementById('createGameBtn');
  if (portrait && !overlays.length && tools && visible(tools) && start && visible(start)) {
    const bottom = tools.getBoundingClientRect().bottom + window.scrollY;
    if (bottom > window.innerHeight) out.fold = `.lobbyTools ends at ${Math.round(bottom)} px, viewport ${window.innerHeight} px`;
  }
  return out;
}

// --- server ------------------------------------------------------------------
function waitForHttp(port, ms = 20000) {
  const until = Date.now() + ms;
  return new Promise((resolve, reject) => {
    const tick = () => http.get(`http://localhost:${port}/healthz`, (r) => { r.resume(); resolve(); })
      .on('error', () => (Date.now() > until ? reject(new Error(`server on ${port} did not start`)) : setTimeout(tick, 250)));
    tick();
  });
}

/** Several views: one child per view, side by side (each its own server and port). A view's
 *  scenes stay in order. --audit and --measure write one file per run, so they stay serial. */
async function fanOut() {
  const rest = process.argv.slice(2).filter((a, i, all) => a !== '--views' && all[i - 1] !== '--views');
  const codes = await Promise.all(views.map((v) => new Promise((resolve) => {
    const child = spawn(process.execPath, [__filename, ...rest, '--views', v, '--serial'], { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { out += d; });
    child.on('exit', (code) => { process.stdout.write(out); resolve(code || 0); }); // a view's lines stay together
  })));
  process.exit(Math.max(...codes));
}

(async () => {
  if (views.length > 1 && !AUDIT && !MEASURE && !process.argv.includes('--serial')) return fanOut();
  if (!PORT) PORT = await freePort();
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pikdame-shots-data-'));
  // Postgres is mandatory: a fresh schema of the test database, like the tests use.
  const databaseUrl = process.env.PIKDAME_TEST_PG_URL
    ? require(path.join(ROOT, 'test/helpers/test-db.js')).testDatabaseUrl('uishots')
    : process.env.PIKDAME_DATABASE_URL;
  if (!databaseUrl) throw new Error('set PIKDAME_TEST_PG_URL (or PIKDAME_DATABASE_URL): the server needs PostgreSQL');
  // PIKDAME_TOWER_GEN=0: a shot server never builds Kartenhaus months (a worker of Zen games), like test servers.
  const server = spawn('node', ['server.js'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT), PIKDAME_DATA_DIR: dataDir, PIKDAME_DATABASE_URL: databaseUrl, PIKDAME_TOWER_GEN: '0' }, stdio: 'ignore' });
  // The server flushes its snapshot on SIGTERM: wait for it before deleting.
  const exited = new Promise((r) => server.once('exit', r));
  const cleanup = async () => {
    if (server.exitCode === null) { server.kill(); await Promise.race([exited, new Promise((r) => setTimeout(r, 5000))]); }
    fs.rmSync(dataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  };
  fs.mkdirSync(OUT, { recursive: true });
  const { chromium } = loadPlaywright();
  const written = [];
  const audits = [];
  const measures = {};
  try {
    await waitForHttp(PORT);
    const browser = await chromium.launch();
    for (const vn of views) {
      const vp = VIEWS[vn];
      if (!vp) throw new Error(`unknown view ${vn}`);
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, userAgent: UA, deviceScaleFactor: Number(arg('scale', 2)), isMobile: vp.mobile, hasTouch: vp.mobile,
        ...(STILL ? { reducedMotion: 'reduce' } : {}) });
      await ctx.addInitScript(([me, theme, musicHint, stammtische, uiLang, uiScale, mark, petNews, ownMoves]) => {
        try {
          // My cards in flight: the how-to tip of my first turns would lie in their way.
          if (ownMoves) localStorage.setItem('pikdame_tip_seen', '9');
          localStorage.setItem('pikdame_player_name', me);
          if (uiLang) localStorage.setItem('pikdame_lang', uiLang); // --lang en
          if (uiScale) localStorage.setItem('pikdame_ui_scale', uiScale); // --ui-scale large|xlarge
          if (theme) localStorage.setItem('pikdame_theme', theme); // --theme table|night|felt|love|bordeaux|kitchen
          localStorage.setItem('pikdame_splash_device', '1'); // skip the studio intro
          sessionStorage.setItem('pikdame_splash_seen', '1');
          // --stammtische 3: the most the start screen lists (its tallest form).
          const tables = [{ code: 'STMOCK1', name: 'Familie Muster' }, { code: 'STMOCK2', name: 'Skatrunde Mittwoch' }, { code: 'STMOCK3', name: 'Nachbarn' }];
          localStorage.setItem('pikdame_stammtische', JSON.stringify(tables.slice(0, stammtische)));
          // The first click starts the music; its one-time hint would sit on every later shot.
          if (!musicHint) localStorage.setItem('pikdame_music_hint', '1');
          // "A cat is waiting for you" pops once per device on a signed-in start screen; only its own scene shows it.
          if (!petNews) localStorage.setItem('pikdame_pet_news', '1');
          if (mark) localStorage.setItem('pikdame_table_mark', mark); // --mark <id>
        } catch (e) { /* storage blocked */ }
      }, [ME, arg('theme', ''), scenes.includes('music-hint'), Math.max(0, Math.min(3, Number(arg('stammtische', 1)))), arg('lang', ''), arg('ui-scale', ''), MARK, scenes.includes('unlock-pet'), scenes.some((sc) => /^own-/.test(sc))]);
      const pageCss = [LIGHT_CSS, vp.mobile ? SAFE_AREA_CSS : ''].filter(Boolean).join('\n');
      if (pageCss) {
        await ctx.addInitScript((cssText) => {
          document.addEventListener('DOMContentLoaded', () => {
            const s = document.createElement('style');
            s.textContent = cssText;
            document.head.appendChild(s);
          });
        }, pageCss);
      }
      // Phone views are iPhones: Safari has no Fullscreen API for pages, so no "Vollbild" row.
      if (vp.mobile) await ctx.addInitScript(() => { delete Element.prototype.requestFullscreen; });
      if (SIGNED_IN) {
        await ctx.addInitScript(() => { try { localStorage.setItem('pikdame_account_token', 'mock-token'); } catch (e) { /* blocked */ } });
        await ctx.route('**/api/**', (route) => route.fulfill({ contentType: 'application/json',
          body: JSON.stringify(ACCOUNT_API[new URL(route.request().url()).pathname] || { ok: true }) }));
      }
      if (SIGNED_IN || OCCASION) {
        // --occasion: today's holiday window around the real clock (the client only compares instants).
        const day = Date.now();
        const occasions = OCCASION === 'none' ? { windows: [], refreshAt: day + 864e5 }
          : { windows: [{ id: OCCASION, from: day - 36e5, until: day + 864e5 }], refreshAt: day + 864e5 };
        await ctx.route('**/statusz', async (route) => {
          const res = await route.fetch();
          route.fulfill({ response: res, body: JSON.stringify({ ...(await res.json()),
            ...(SIGNED_IN ? { accountsEnabled: true } : {}), ...(OCCASION ? { occasions } : {}) }) });
        });
      }
      const page = await ctx.newPage();
      if (DECEMBER) await page.clock.setFixedTime(new Date(DEC_NOW));
      let sock = null;
      await page.routeWebSocket(/.*/, (ws) => {
        sock = ws;
        const srv = ws.connectToServer();
        srv.onMessage((m) => { try { m = JSON.stringify(rewrite(JSON.parse(m))); } catch (e) { /* binary */ } ws.send(m); });
        // Answer Stammtisch probes here: the server counts an unknown code as a
        // failed join and blocks the IP after a few (it looked like throttling).
        ws.onMessage((m) => {
          let msg = null;
          try { msg = JSON.parse(m); } catch (e) { /* binary */ }
          if (msg && msg.type === 'getStammtisch') {
            ws.send(JSON.stringify({ type: 'stammtischInfo', code: msg.code, exists: true, ...STAMMTISCH }));
            return;
          }
          // The injected puzzle is another day's hand: ask the server about that day.
          if (msg && msg.type === 'checkPuzzleMeld' && puzzleKind) { srv.send(JSON.stringify({ ...msg, date: kindPuzzle(puzzleKind).date })); return; }
          // The mock table is no session of the server: the bet's answer (a fresh state) comes from here.
          if (msg && msg.type === 'roundBet' && betScene) {
            betScene = { ...betScene, bet: { open: true, target: msg.target } };
            ws.send(JSON.stringify({ type: 'state', state: betScene }));
            return;
          }
          srv.send(m);
        });
      });
      await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(1200);
      const shot = async (name) => {
        const file = path.join(OUT, `${vn}-${name}.png`);
        await page.screenshot({ path: file });
        written.push(file);
        if (AUDIT) audits.push({ view: vn, scene: name, ...(await page.evaluate(auditPage, TAP_MIN)) });
        if (MEASURE) measures[`${vn}-${name}`] = await page.evaluate(measurePage);
        if (REPORT) {
          const report = await page.evaluate(() => (window.pikdameDebug ? window.pikdameDebug.report() : null));
          if (report) {
            const json = path.join(OUT, `${vn}-${name}.debug.json`);
            fs.writeFileSync(json, JSON.stringify(report, null, 1));
            written.push(json);
          }
        }
      };
      const inject = (obj) => sock.send(JSON.stringify(BIRTHDAY && obj.type === 'state' ? { ...obj, state: { ...obj.state, birthdayToday: true } } : obj));
      // --celebration: a seeded Math.random (mulberry32) right before the band is drawn: the same rain every run.
      const seedRandom = () => CELEBRATION && page.evaluate(() => {
        let s = 20261025;
        Math.random = () => {
          s = (s + 0x6D2B79F5) >>> 0;
          let t = Math.imul(s ^ (s >>> 15), s | 1);
          t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      });
      // --celebration: the shot with the band kept - its timer removes the still one after 2.4 s, and a 2x
      // desktop shot took 1.6 s to capture (it came out empty). --freeze <ms> stops its animations there.
      const bandShot = async (name) => {
        if (!CELEBRATION) { await shot(name); return; }
        await page.evaluate((ms) => document.querySelectorAll('.celebrationBand').forEach((b) => {
          b.remove = () => {};
          if (ms !== null) b.getAnimations({ subtree: true }).forEach((a) => { a.pause(); a.currentTime = ms; });
        }), arg('freeze', '') ? Number(arg('freeze', 0)) : null);
        await page.waitForTimeout(80);
        await shot(name);
        // Then gone, as its timer would have it: no band left over for the next scene.
        await page.evaluate(() => document.querySelectorAll('.celebrationBand').forEach((b) => {
          b.parentElement.classList.remove('celebrating'); delete b.remove; b.remove();
        }));
      };
      const toTable = async (st) => {
        inject({ type: 'joined', playerId: 'p1', playerToken: 't', sessionCode: 'MOCK01' });
        inject({ type: 'state', state: st });
        await page.waitForTimeout(1500); // the deal-in
      };
      // A table/result scene leaves the start screen, and its buttons are then
      // invisible (clicks time out). Reload without the mock session, so the
      // client neither rejoins nor probes an unknown code (that blocks the IP).
      const toStart = async () => {
        if (await page.isVisible('#createGameBtn')) return;
        await page.evaluate(() => { try { localStorage.removeItem('pikdame_last_session'); } catch (e) { /* blocked */ } });
        await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle' });
        await page.waitForTimeout(1200);
      };
      const LOBBY_SCENES = /^(lobby|lobby-open|progress|tower|tower-detail|tower-rules|tower-motion|tower-film|tower-skip|stats|stats-badges|stats-empty|history|history-team|settings|settings-aids|settings-music|settings-celebration|sheet-reopen|cardback|tablemark|music-hint|challenge|challenge-open|stammtisch|account|account-mail|puzzle.*|year.*)$/;
      for (const sc of scenes) {
        if (LOBBY_SCENES.test(sc)) await toStart();
        if (sc === 'lobby') { await page.waitForTimeout(Number(arg('settle', 0))); await shot('lobby'); }
        if (/^year(-mid|-bots|-end)?$/.test(sc)) {
          await page.click('#yearReviewBtn'); await page.waitForTimeout(400);
          const steps = { year: 0, 'year-mid': 2, 'year-bots': 5, 'year-end': 99 }[sc];
          for (let i = 0; i < steps && !(await page.isDisabled('#yearReviewNextBtn')); i++) await page.click('#yearReviewNextBtn');
          await page.waitForTimeout(500); // slide-in
          await shot(sc);
          await page.click('#yearReviewCloseBtn');
        }
        if (sc === 'year-image') {
          await page.click('#yearReviewBtn'); await page.waitForTimeout(1500); // drawn in the background
          const download = page.waitForEvent('download', { timeout: 8000 });
          await page.click('#yearReviewShareBtn');
          const file = path.join(OUT, `${vn}-year-image.png`);
          await (await download).saveAs(file);
          written.push(file);
          await page.click('#yearReviewCloseBtn');
        }
        if (sc === 'account-mail') {
          await page.click('#accountBtn'); await page.waitForTimeout(700);
          await page.evaluate(() => document.getElementById('accountMailPrefs').scrollIntoView({ block: 'center' }));
          await page.waitForTimeout(200);
          await shot('account-mail');
          await page.click('#accountCloseBtn');
        }
        if (sc === 'mail') {
          const { composeReviewMail } = require(path.join(ROOT, 'game', 'YearReviewMail'));
          const m = composeReviewMail({ review: YEAR_REVIEW, name: ME, lang: 'de', appUrl: 'https://play.pikdame.online/?jahr=2026', unsubscribeUrl: 'https://play.pikdame.online/unsubscribe?t=…' });
          const mp = await ctx.newPage();
          await mp.setContent(m.html, { waitUntil: 'load' });
          const file = path.join(OUT, `${vn}-mail.png`);
          await mp.screenshot({ path: file, fullPage: true });
          written.push(file);
          await mp.close();
        }
        if (sc === 'stammtisch') {
          await page.click('#stammtischRecent button[data-code]'); await page.waitForTimeout(500);
          await shot('stammtisch');
          await page.click('#stammtischSheetCloseBtn');
        }
        if (sc === 'puzzle-solved') {
          // Solved with three stars; then the "Aufgaben" tile shows them on the start screen.
          puzzleSolved = true;
          await page.evaluate(() => { try { localStorage.removeItem('pikdame_puzzle_laid'); } catch (e) { /* blocked */ } }); // from an empty table
          await page.click('#puzzleBtn'); await page.waitForTimeout(600);
          await shot(sc);
          await page.click('#puzzleCloseBtn'); await page.waitForTimeout(200);
          await shot('lobby-solved');
          puzzleSolved = false;
        } else if (sc.startsWith('puzzle')) {
          const refused = sc === 'puzzle-refused'; // two melds selected at once, "Auslegen" is refused
          puzzleKind = sc === 'puzzle' ? null : refused ? 'out' : sc.slice('puzzle-'.length);
          await page.evaluate(() => { try { localStorage.removeItem('pikdame_puzzle_laid'); } catch (e) { /* blocked */ } }); // from an empty table
          await page.click('#puzzleBtn'); await page.waitForTimeout(600);
          if (puzzleKind) {
            // Lay the first meld of the solution so the meld row shows.
            const p = kindPuzzle(puzzleKind);
            for (const id of refused ? p.best.melds[0].concat(p.best.melds[1]) : p.best.melds[0]) {
              await page.evaluate((cid) => {
                const card = [...document.querySelectorAll('#puzzleHand .card')].find((c) => c.dataset.cardId === cid);
                if (card) card.click();
              }, id);
            }
            await page.click('#puzzleLayBtn'); await page.waitForTimeout(refused ? 500 : 200);
          }
          await shot(sc);
          await page.click('#puzzleCloseBtn');
          puzzleKind = null;
        }
        if (sc === 'challenge') {
          await page.route('**/challengeboardz*', (route) => route.fulfill({ contentType: 'application/json', body: JSON.stringify({
            date: TODAY, you: { rank: 3, score: 1120, queens: 1, players: 12 }, attempted: true, magnet: { name: 'Klaus', queens: 3 },
            board: [{ rank: 1, name: 'Oma Gerda', score: 1380 }, { rank: 2, name: 'Klaus', score: 1205 }, { rank: 3, name: ME, score: 1120 }],
            weekly: { week: TODAY, players: 3, top: [{ rank: 1, name: 'Oma Gerda', weekScore: 5400, days: 5 }] }, trend: { dates: [], me: null, top: [] },
          }) }));
          await page.click('#challengeBtn'); await page.waitForTimeout(700);
          await shot('challenge');
          await page.click('#challengeCancelBtn');
        }
        if (sc === 'challenge-open') {
          // Before the own game the server sends only the count (week without today).
          await page.route('**/challengeboardz*', (route) => route.fulfill({ contentType: 'application/json', body: JSON.stringify({
            date: TODAY, revealed: false, players: 12, you: null, attempted: false, magnet: null, board: [],
            weekly: { week: TODAY, players: 3, top: [{ rank: 1, name: 'Oma Gerda', weekScore: 4100, days: 4 }] }, trend: { dates: [], me: null, top: [] },
          }) }));
          await page.click('#challengeBtn'); await page.waitForTimeout(700);
          await shot('challenge-open');
          await page.click('#challengeCancelBtn');
        }
        if (sc === 'stammtisch-lobby' || sc === 'stammtisch-lobby-team') {
          // A real game lobby whose join is rewritten to the mock Stammtisch:
          // the record panel (goals, series, standings) with mock numbers.
          // -team: "2 gegen 2" switched on there (a client without it at a Stammtisch: unchanged).
          await toStart();
          bindStammtisch = true;
          await page.click('#createGameBtn'); await page.waitForTimeout(900);
          inject({ type: 'stammtisch', summary: { code: 'STMOCK1', ...STAMMTISCH }, seriesEvent: null });
          await page.waitForTimeout(300);
          if (sc === 'stammtisch-lobby-team' && await page.isVisible('#teamModeBtn')) { await page.click('#teamModeBtn'); await page.waitForTimeout(700); }
          await page.evaluate(() => document.getElementById('stammtischSection').scrollIntoView({ block: 'start' }));
          await shot(sc);
          bindStammtisch = false;
          if (sc === 'stammtisch-lobby-team') await toStart(); // the live lobby keeps broadcasting
        }
        if (sc === 'gamelobby' || sc === 'botdiff') {
          if (!(await page.isVisible('#houseRulesSection'))) { await toStart(); await page.click('#createGameBtn'); await page.waitForTimeout(900); }
          if (sc === 'gamelobby') {
            await page.evaluate(() => document.getElementById('houseRulesSection').scrollIntoView({ block: 'center' }));
            await shot('gamelobby');
          }
          else {
            await page.click('.seatDiff'); await page.waitForTimeout(300);
            await shot('botdiff');
            await page.click('#botDiffCloseBtn');
          }
        }
        if (sc === 'gamelobby-team') {
          // A real "2 gegen 2" lobby: I host, Oma Gerda joins from a second socket and lands on
          // the other team; then she switches to mine (my "Team wechseln" shows: a bot seat is free).
          if (!(await page.isVisible('#houseRulesSection'))) { await toStart(); await page.click('#createGameBtn'); await page.waitForTimeout(900); }
          const WS = require(path.join(ROOT, 'node_modules', 'ws'));
          const guest = new WS(`ws://localhost:${PORT}`);
          await new Promise((resolve, reject) => { guest.once('open', resolve); guest.once('error', reject); });
          guest.send(JSON.stringify({ type: 'joinSession', code: lastSessionCode, name: 'Oma Gerda' }));
          await page.waitForTimeout(700);
          await page.click('#teamModeBtn'); await page.waitForTimeout(700);
          // Each team names itself: I type mine (the check shows while it is unsent), she sends hers.
          await page.evaluate(() => document.getElementById('seatingSection').scrollIntoView({ block: 'start' }));
          await page.fill('.teamNameInput', 'Die Löwen'); await page.waitForTimeout(200);
          await shot('gamelobby-team-edit');
          await page.press('.teamNameInput', 'Enter');
          guest.send(JSON.stringify({ type: 'setTeamName', teamName: 'Kaffeeklatsch' }));
          await page.waitForTimeout(700);
          await page.evaluate(() => document.getElementById('seatCountSection').scrollIntoView({ block: 'start' }));
          await page.waitForTimeout(200);
          await shot('gamelobby-team');
          guest.send(JSON.stringify({ type: 'switchTeam' }));
          await page.waitForTimeout(700);
          await page.evaluate(() => document.getElementById('seatingSection').scrollIntoView({ block: 'start' }));
          await page.waitForTimeout(200);
          await shot('gamelobby-team-partners');
          // A bot's level chip at a team table sets every bot (one level for all).
          await page.click('.seatDiff'); await page.waitForTimeout(300);
          await shot('botdiff-team');
          await page.click('#botDiffCloseBtn');
          guest.close();
          await toStart(); // the live lobby keeps broadcasting: later mock scenes start clean
        }
        if (sc === 'team-tile') {
          // What a tap on the start screen's "2 gegen 2" tile opens (older checkouts: #teamQuickBtn).
          await toStart();
          await page.click('#teamTableBtn, #teamQuickBtn'); await page.waitForTimeout(1800);
          await shot('team-tile');
          await toStart();
        }
        if (sc === 'lobby-open') {
          await page.evaluate(() => { const d = document.getElementById('questsSection'); if (d) d.open = true; });
          await shot('lobby-open');
        }
        if (sc === 'progress') {
          await page.click('#identityAvatarBtn'); await page.waitForTimeout(300);
          await shot('progress');
          await page.click('#progressCloseBtn');
        }
        if (sc === 'tower' || sc === 'tower-detail' || sc === 'tower-rules') {
          // After the first-visit deal (--tower-wait: another moment of it).
          await page.click('#towerTile'); await page.waitForTimeout(Number(arg('tower-wait', 2800)));
          if (sc === 'tower-detail') { await page.click(`#towerHouse [data-stage="${arg('stage', '14')}"]`); await page.waitForTimeout(400); }
          if (sc === 'tower-rules') {
            await page.evaluate(() => { const d = document.getElementById('towerRulesBox'); d.open = true; d.scrollIntoView({ block: 'center' }); });
            await page.waitForTimeout(400);
          }
          if (arg('eval', '')) console.log(`${vn}-${sc}:`, JSON.stringify(await page.evaluate(fs.readFileSync(arg('eval', ''), 'utf8'))));
          await shot(arg('tag', '') ? `${sc}-${arg('tag', '')}` : sc); // --tag half: one name per mock month
          await page.click('#towerCloseBtn');
        }
        // The month change frozen at --film times (ms; every house animation paused there),
        // then its end: last month's crowned house (the archive) is collected, the new one appears.
        if (sc === 'tower-film') {
          const from = TOWER_ARCHIVE[0];
          const lastMonth = JSON.stringify({ name: ME, month: from.month, best: from.best, crowned: Object.keys(from.best).length >= 20 });
          // A fresh show per frame: the client ends a show by a timer, too, should it never finish.
          for (const t of [...arg('film', '0,400,800,1200,1700,2300').split(',').map(Number), 'end']) {
            await page.evaluate(([v]) => localStorage.setItem('pikdame_tower_seen', v), [lastMonth]);
            await page.click('#towerTile'); await page.waitForTimeout(t === 'end' ? 3200 : 60);
            if (t !== 'end') {
              await page.evaluate((ms) => document.getElementById('towerHouse').getAnimations({ subtree: true })
                .forEach((a) => { a.pause(); a.currentTime = ms; }), t);
              await page.waitForTimeout(80);
            }
            await shot(`tower-film-${t === 'end' ? 'end' : String(t).padStart(4, '0')}`);
            await page.click('#towerCloseBtn'); await page.waitForTimeout(300);
          }
        }
        // A tap (touch on phones) on floor 5 during the month change: it skips to the end and
        // picks nothing (printed: running show, picked floor, detail title).
        if (sc === 'tower-skip') {
          const from = TOWER_ARCHIVE[0];
          await page.evaluate(([v]) => localStorage.setItem('pikdame_tower_seen', v),
            [JSON.stringify({ name: ME, month: from.month, best: from.best, crowned: true })]);
          await page.click('#towerTile'); await page.waitForTimeout(600);
          const hit = await page.$('#towerHouse .khNewLayer [data-stage="5"] .khHit');
          const b = await hit.boundingBox();
          if (VIEWS[vn].mobile) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
          else await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
          await page.waitForTimeout(300);
          console.log(`${vn}-tower-skip:`, JSON.stringify(await page.evaluate(() => ({
            busy: document.getElementById('towerHouse').classList.contains('khBusy'),
            picked: [...document.querySelectorAll('#towerHouse [aria-pressed="true"]')].map((g) => g.dataset.stage),
            detail: document.querySelector('#towerDetail .khDTitle').textContent,
          }))));
          await shot('tower-skip');
          await page.click('#towerCloseBtn'); await page.waitForTimeout(300);
        }
        // Motion frames: a new month is collected (frozen at 800 ms) and has appeared, a new
        // card is dealt next to a lost try's wobble, and (--tower crowned) the Queen of Spades lands.
        if (sc === 'tower-motion') {
          const best = TOWER_BEST[TOWER_MOCK] || TOWER_BEST.mid;
          const seen = (month, b, crowned = false) => page.evaluate(([v]) => localStorage.setItem('pikdame_tower_seen', v),
            [JSON.stringify({ name: ME, month, best: b, crowned })]);
          await seen(monthsBack(1), TOWER_ARCHIVE[1].best);
          await page.click('#towerTile'); await page.waitForTimeout(150);
          await page.evaluate(() => document.getElementById('towerHouse').getAnimations({ subtree: true }).forEach((a) => { a.pause(); a.currentTime = 800; }));
          await page.waitForTimeout(80);
          await shot('tower-motion-1-collect');
          await page.evaluate(() => document.getElementById('towerHouse').getAnimations({ subtree: true }).forEach((a) => a.play()));
          await page.waitForTimeout(2600);
          await shot('tower-motion-2-new');
          await page.click('#towerCloseBtn'); await page.waitForTimeout(300);
          const top = Math.max(...Object.keys(best).map(Number));
          const before = { ...best }; delete before[top];
          await seen(TODAY.slice(0, 7), before, false);
          await page.evaluate(([v]) => localStorage.setItem('pikdame_tower_last', v),
            [JSON.stringify({ name: ME, month: TODAY.slice(0, 7), stage: top + 1, stars: 0 })]);
          await page.click('#towerTile'); await page.waitForTimeout(TOWER_MOCK === 'crowned' ? 650 : 420);
          await shot('tower-motion-3-land');
          await page.click('#towerCloseBtn');
        }
        if (sc === 'settings' || sc === 'settings-aids' || sc === 'settings-music' || sc === 'settings-pet') {
          await page.click('#settingsBtnLobby'); await page.waitForTimeout(400);
          // settings-aids: scrolled to the play aids at the end of the sheet.
          if (sc === 'settings-aids') await page.evaluate(() => document.getElementById('aidLayOffCheckbox').scrollIntoView({ block: 'center' }));
          if (sc === 'settings-music') await page.evaluate(() => document.getElementById('musicItem').scrollIntoView({ block: 'center' }));
          if (sc === 'settings-pet') await page.evaluate(() => document.getElementById('petItem').scrollIntoView({ block: 'center' }));
          await shot(sc);
          await page.click('#settingsOverlayCloseBtn');
        }
        if (sc === 'settings-celebration') {
          // "Siegesjubel": the preview of my celebration (--celebration <id>) as it plays; --freeze holds a frame.
          await page.click('#settingsBtnLobby'); await page.waitForTimeout(400);
          await seedRandom();
          await page.click('#celebrationPreviewBtn'); await page.waitForTimeout(arg('freeze', '') ? 300 : 1200);
          await page.evaluate(() => document.getElementById('celebrationItem').scrollIntoView({ block: 'center' }));
          await bandShot(sc);
          await page.click('#settingsOverlayCloseBtn');
        }
        if (sc === 'music-hint') {
          // The first gesture on a fresh start screen: music starts, the hint shows once.
          await page.click('#lobby h1'); await page.waitForTimeout(1800);
          await shot('music-hint');
        }
        if (sc === 'game-settings' || sc === 'game-settings-debug' || sc === 'home') {
          // A live engine table (or --state), then the gear's sheet / the home dialog. Whatever
          // overlay opens is shot and measured, so SHOTS_ROOT=<older checkout> shoots its sheet.
          await toTable(arg('state', '') ? JSON.parse(fs.readFileSync(arg('state', ''), 'utf8')) : tableState());
          const card = () => page.evaluate(() => {
            const o = [...document.querySelectorAll('.overlay:not(.hidden)')].pop();
            return o ? `#${o.id} .overlay-card` : null;
          });
          if (sc === 'home') {
            await page.click('#homeBtn'); await page.waitForTimeout(500);
            await shot('home');
            if (await page.isVisible('#homeOverlay #forfeitBtn')) {
              await page.click('#forfeitBtn'); await page.waitForTimeout(200);
              await shot('home-armed');
            }
            await page.click('#homeCancelBtn'); await page.waitForTimeout(300);
          } else {
            await page.click('#settingsBtn'); await page.waitForTimeout(600);
            const sel = await card();
            if (arg('eval', '')) console.log(`${vn}-${sc}:`, JSON.stringify(await page.evaluate(fs.readFileSync(arg('eval', ''), 'utf8'))));
            if (sc === 'game-settings-debug') {
              await page.evaluate(() => {
                const box = document.getElementById('debugCheckbox') || document.getElementById('debugBtn');
                box.click(); box.scrollIntoView({ block: 'center' });
              });
              await page.waitForTimeout(300);
              await shot(sc);
              await page.evaluate(() => (document.getElementById('debugCheckbox') || document.getElementById('debugBtn')).click());
            } else {
              await shot('game-settings');
              await page.evaluate((s) => { const c = document.querySelector(s); c.scrollTop = c.scrollHeight; }, sel);
              await page.waitForTimeout(250);
              await shot('game-settings-end');
            }
            await page.evaluate((s) => { const o = document.querySelector(s).closest('.overlay'); o.classList.add('hidden'); }, sel);
            await page.waitForTimeout(200);
          }
        }
        if (sc === 'table-debug') {
          // The debug view at a live engine table: one shot per page, then folded to its button.
          await toTable(arg('state', '') ? JSON.parse(fs.readFileSync(arg('state', ''), 'utf8')) : tableState());
          await page.evaluate(() => document.getElementById('debugCheckbox').click());
          for (const name of await page.evaluate(() => window.PikdameDebugView.PAGES)) {
            await page.evaluate((n) => window.pikdameDebug.page(n), name);
            await page.waitForTimeout(700); // frames and the first round trip
            await shot(`table-debug-${name}`);
          }
          // Live values and the copy button, printed: a still picture shows neither.
          await page.evaluate(() => window.pikdameDebug.page('net'));
          const before = await page.textContent('#dbgBody');
          await page.waitForTimeout(700);
          const live = before !== await page.textContent('#dbgBody');
          await page.click('#dbgCopyBtn'); await page.waitForTimeout(300);
          console.log(`${vn}-table-debug: values live ${live}, copy says "${(await page.textContent('#toastContainer')).trim()}"`);
          await page.click('#dbgFoldBtn'); await page.waitForTimeout(200);
          await shot('table-debug-folded');
          await page.click('#dbgFoldBtn');
          await page.evaluate(() => document.getElementById('debugCheckbox').click());
        }
        if (sc === 'sheet-reopen') {
          // Scroll the settings sheet down, close, reopen: it must be at the top again.
          await page.click('#settingsBtnLobby'); await page.waitForTimeout(400);
          await page.evaluate(() => { const c = document.querySelector('#settingsOverlay .overlay-card'); c.scrollTop = c.scrollHeight; });
          await page.waitForTimeout(200);
          await page.click('#settingsOverlayCloseBtn'); await page.waitForTimeout(300);
          await page.click('#settingsBtnLobby'); await page.waitForTimeout(500);
          await shot('sheet-reopen');
          await page.click('#settingsOverlayCloseBtn');
        }
        if (sc === 'cardback') {
          await page.click('#settingsBtnLobby'); await page.waitForTimeout(400);
          await page.evaluate(() => document.getElementById('cardbackBtn').click());
          await page.waitForTimeout(400);
          await shot('cardback');
          // A tap on a locked back: its toast names the condition.
          await page.evaluate(() => document.querySelector('.cbPrev-legend').closest('.cardbackTile').click());
          await page.waitForTimeout(400);
          await shot('cardback-locked');
          await page.evaluate(() => document.querySelector('.cardbackGallery').remove());
          await page.click('#settingsOverlayCloseBtn');
        }
        if (sc === 'tablemark') {
          // The table motif gallery under "Darstellung", then a locked motif tapped: its toast.
          await page.click('#settingsBtnLobby'); await page.waitForTimeout(400);
          await page.evaluate(() => document.getElementById('tableMarkBtn').click());
          await page.waitForTimeout(400);
          await shot('tablemark');
          const locked = await page.evaluate(() => {
            const tile = document.querySelector('.markGallery .cardbackTile.locked');
            if (tile) tile.click();
            return !!tile;
          });
          if (locked) { await page.waitForTimeout(400); await shot('tablemark-locked'); }
          await page.evaluate(() => document.querySelector('.cardbackGallery').remove());
          await page.click('#settingsOverlayCloseBtn');
        }
        if (sc === 'toast-goal') {
          // The finished match completes a daily goal: its toast over the result sheet.
          inject({ type: 'joined', playerId: 'p1', playerToken: 't', sessionCode: 'MOCK01' });
          inject({ type: 'state', state: GAME_OVER });
          await page.waitForTimeout(1600);
          inject({ type: 'progress', gainedXp: 120, xp: 5440, level: { level: 14 }, record: { played: 43, won: 17 },
            quests: { date: TODAY, ids: ['finish_game', 'win_game', 'meld_queen'], progress: { finish_game: 1 }, completed: ['finish_game'] } });
          await page.waitForTimeout(500);
          await shot(sc);
        }
        if (sc === 'account-saved') {
          // The account sheet's status line after saving a password (needs --signed-in).
          await toStart();
          await page.click('#accountBtn'); await page.waitForTimeout(700);
          await page.click('#accSetPasswordBtn');
          await page.fill('#accNewPass', 'mock-password-123');
          await page.click('#accSavePasswordBtn'); await page.waitForTimeout(600);
          await page.evaluate(() => document.getElementById('accountStatus').scrollIntoView({ block: 'center' }));
          await page.waitForTimeout(200);
          await shot(sc);
          await page.click('#accountCloseBtn');
        }
        if (sc === 'account-top' || sc === 'account-setup') {
          await toStart();
          const methods = ACCOUNT_API['/api/account/methods'];
          if (sc === 'account-setup') ACCOUNT_API['/api/account/methods'] = { ok: true, hasPassword: false, passkeys: [], reviewMail: false };
          await page.click('#accountBtn'); await page.waitForTimeout(700);
          await shot(sc);
          await page.click('#accountCloseBtn');
          ACCOUNT_API['/api/account/methods'] = methods;
        }
        if (sc === 'account') {
          await page.click('#accountBtn'); await page.waitForTimeout(700);
          await page.evaluate(() => document.getElementById('ladderBox').scrollIntoView({ block: 'center' }));
          await page.waitForTimeout(200);
          await shot('account');
          await page.click('#accountCloseBtn');
        }
        if (sc === 'account-admin') {
          // The account sheet scrolled to its end: the admin link (needs --signed-in --admin) above "Abmelden".
          await page.click('#accountBtn'); await page.waitForTimeout(700);
          await page.evaluate(() => document.getElementById('accLogoutBtn').scrollIntoView({ block: 'end' }));
          await page.waitForTimeout(200);
          await shot('account-admin');
          await page.click('#accountCloseBtn');
        }
        if (sc === 'stats' || sc === 'stats-board' || sc === 'history' || sc === 'history-team') {
          teamHistory = sc === 'history-team';
          await page.click('#statsBtn'); await page.waitForTimeout(500);
          if (sc === 'stats-board') { await page.click('#statsTabBoardBtn'); await page.waitForTimeout(300); }
          else if (sc !== 'stats') { await page.click('#statsTabHistoryBtn'); await page.waitForTimeout(600); }
          // history-team: the team game's card opened (its chart has a line per team).
          if (teamHistory) { await page.click('.histCard[data-id="gteam"]'); await page.waitForTimeout(400); }
          await shot(sc);
          await page.click('#statsCloseBtn');
          teamHistory = false;
        }
        if (sc === 'stats-empty') {
          // A new name: the statistics empty state, then "Meine Partien" empty.
          emptyMe = true;
          await page.click('#statsBtn'); await page.waitForTimeout(700);
          await shot(sc);
          await page.click('#statsTabHistoryBtn'); await page.waitForTimeout(600);
          await shot('history-empty');
          await page.click('#statsCloseBtn');
          emptyMe = false;
        }
        if (sc === 'stats-badges') {
          // Trophy cabinet: folded with the favourites on top, then a favourite's detail.
          await page.click('#statsBtn'); await page.waitForTimeout(500);
          await page.evaluate(() => document.getElementById('achievementsBox').scrollIntoView({ block: 'start' }));
          await page.waitForTimeout(200);
          await shot('stats-badges');
          await page.click('#achievementsBox .achAllBtn'); await page.waitForTimeout(200);
          await page.click('#achievementsBox .achTile[data-ach="games"]'); await page.waitForTimeout(300);
          await page.evaluate(() => document.querySelector('#achievementsBox .achTile[data-ach="games"]').scrollIntoView({ block: 'start' }));
          await page.waitForTimeout(200);
          await shot('stats-badges-open');
          // A rare single badge (royal_flush, 4 %): its detail with the share line.
          await page.click('#achievementsBox .achTile[data-ach="royal_flush"]'); await page.waitForTimeout(300);
          await page.evaluate(() => document.querySelector('#achievementsBox .achTile[data-ach="royal_flush"]').scrollIntoView({ block: 'start' }));
          await page.waitForTimeout(200);
          await shot('stats-badges-rare');
          await page.click('#statsCloseBtn');
        }
        // turns: the turn passing at a live engine table. Pictures: an opponent on turn, the turn
        // light frozen --film ms into its glide to me, then my turn. --perf <ms>: no pictures - what
        // --turns N turns cost (one state every --step ms) and what <ms> of idle after them cost: the
        // main thread's counters (CDP Performance.getMetrics) plus the paints and raster tasks of a
        // trace, the median of --runs. SHOTS_ROOT=<main> gives "before" (CLAUDE.md 2c).
        if (sc === 'turns') {
          const states = turnStates(Number(arg('turns', 16)));
          const mine = states.findIndex((st, i) => i > 1 && st.currentPlayerId === 'p1');
          const theirs = mine - 1; // the opponent right before me: the light glides from that chip to my hand
          if (!arg('perf', '')) {
            await toTable(states[theirs]);
            await shot('turns-opp');
            inject({ type: 'state', state: states[mine] });
            // The light stays with the opponent's cards while they fly and glides once they have landed:
            // wait for its transition, then hold it at --film ms (a checkout without the light has none).
            const t = Number(arg('film', 350));
            const gliding = await page.waitForFunction(() => document.getAnimations().some((a) => a.transitionProperty === 'transform'
              && a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('#turnLight')), null, { timeout: 4000 }).then(() => true, () => false);
            if (gliding) {
              await page.evaluate((ms) => document.getAnimations().forEach((a) => {
                a.pause();
                if (a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('#turnLight')) a.currentTime = ms;
              }), t);
              await shot(`turns-glide-${String(t).padStart(4, '0')}`);
              await page.evaluate(() => document.getAnimations().forEach((a) => a.play()));
            }
            await page.waitForTimeout(1400);
            await shot('turns-me');
            continue;
          }
          const idle = Number(arg('perf', 10000));
          const step = Number(arg('step', 900));
          const KEYS = ['LayoutCount', 'RecalcStyleCount', 'LayoutDuration', 'RecalcStyleDuration', 'ScriptDuration', 'TaskDuration'];
          const TRACED = ['Paint', 'RasterTask'];
          const cdp = await ctx.newCDPSession(page);
          await cdp.send('Performance.enable');
          const read = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
          const phase = async (work) => {
            await browser.startTracing(page, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'cc'] });
            const a = await read();
            await work();
            const b = await read();
            const trace = JSON.parse((await browser.stopTracing()).toString('utf8'));
            const events = (Array.isArray(trace) ? trace : trace.traceEvents).filter((e) => e.ph === 'X' || e.ph === 'B');
            const row = Object.fromEntries(KEYS.map((k) => [k, b[k] - a[k]]));
            for (const n of TRACED) row[n] = events.filter((e) => e.name === n).length;
            return row;
          };
          const runs = [];
          for (let i = 0; i < Number(arg('runs', 3)); i++) {
            await toTable(states[0]);
            await page.waitForTimeout(1000);
            const turns = await phase(async () => {
              for (const st of states.slice(1)) { inject({ type: 'state', state: st }); await page.waitForTimeout(step); }
            });
            runs.push({ turns, idle: await phase(() => page.waitForTimeout(idle)) });
          }
          const median = (list) => list.slice().sort((x, y) => x - y)[Math.floor(list.length / 2)];
          const row = (part) => [...KEYS, ...TRACED].map((k) => {
            const v = median(runs.map((r) => r[part][k]));
            return `${k} ${/Duration/.test(k) ? `${(v * 1000).toFixed(1)} ms` : v}`;
          }).join(', ');
          const left = await page.evaluate(() => ({
            running: document.getAnimations().filter((x) => x.playState === 'running' && x.effect && x.effect.target && x.effect.target.closest && x.effect.target.closest('#turnLight')).length,
            willChange: [...document.querySelectorAll('#turnLight, #turnLight *')].filter((n) => getComputedStyle(n).willChange !== 'auto').length,
          }));
          console.log(`perf ${vn} turns: ${states.length - 1} turns, one every ${step} ms: ${row('turns')}`);
          console.log(`perf ${vn} turns: the ${idle} ms after: ${row('idle')}`);
          console.log(`perf ${vn} turns: left on the turn light: ${left.running} running animation(s), ${left.willChange} will-change`);
          continue;
        }
        if (sc === 'table' || sc === 'table-stammtisch' || sc === 'table-team' || sc === 'table-team-named' || sc === 'table-team-b' || sc === 'table-team-many' || sc === 'table-team-rivals') {
          // Live table: needs --state <file> with a publicState('p1') JSON (playing phase);
          // table-team builds a "2 gegen 2" table from the engine instead.
          const st = sc === 'table-team' ? teamTableState() : sc === 'table-team-named' ? teamTableState('Die Löwen')
            : sc === 'table-team-b' ? teamTableOnB() : sc === 'table-team-many' ? teamTableMany()
            : sc === 'table-team-rivals' ? teamTableState('Die Löwen', 'Kaffeeklatsch')
              : sc === 'table-stammtisch' ? stammtischGuestState()
                : JSON.parse(fs.readFileSync(arg('state', ''), 'utf8'));
          inject({ type: 'joined', playerId: 'p1', playerToken: 't', sessionCode: 'MOCK01',
            ...(sc === 'table-stammtisch' ? { stammtisch: { code: 'STMOCK1', name: STAMMTISCH.name } } : {}) });
          inject({ type: 'state', state: st });
          await page.waitForTimeout(1200);
          // --css <file>: extra CSS for quick layout mockups (never shipped).
          if (arg('css', '')) await page.addStyleTag({ content: fs.readFileSync(arg('css', ''), 'utf8') });
          if (arg('js', '')) await page.evaluate(fs.readFileSync(arg('js', ''), 'utf8')); // --js <file>: DOM mockups
          await page.waitForTimeout(200);
          await shot(sc);
        }
        // Round bet: the card on a round just dealt, folded by a real tap (the held round quote follows),
        // reopened with the pick marked; bet-melds: over melds laid before my first move. A fresh page each.
        if (sc === 'bet' || sc === 'bet-melds') {
          const st = betState(sc === 'bet-melds');
          if (arg('bet-case', '') === 'crowd') {
            const names = ['Maximilian-Alexan', 'Oma Gerda', 'Wilhelmine'];
            st.players.filter((p) => p.id !== 'p1').forEach((p, i) => Object.assign(p, { isBot: false, controlledByBot: false, name: names[i], botDifficulty: undefined }));
          }
          betScene = st;
          const off = arg('bet-case', '') === 'off'; // "Rundenwette" off: the same table without the card
          await page.evaluate((isOff) => {
            try {
              localStorage.removeItem('pikdame_last_session');
              if (isOff) localStorage.setItem('pikdame_round_bet', '0'); else localStorage.removeItem('pikdame_round_bet');
            } catch (e) { /* blocked */ }
          }, off);
          await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle' });
          await page.waitForTimeout(1200);
          await toTable(st);
          const tag = `${sc}${arg('bet-case', '') ? `-${arg('bet-case', '')}` : ''}`;
          const fit = async (name) => {
            const r = await page.evaluate(() => {
              const box = (e) => { const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), w: Math.round(b.width), h: Math.round(b.height) }; };
              const card = document.getElementById('betCard');
              const melds = document.getElementById('melds');
              return { card: card && box(card), melds: box(melds), scrolls: melds.scrollHeight - melds.clientHeight, piles: box(document.getElementById('centerPiles')), hand: box(document.getElementById('handWrapper')) };
            });
            console.log(`bet [${vn}] ${name}: ${r.card ? `card ${r.card.w}x${r.card.h} at ${r.card.top}-${r.card.bottom}` : 'no card'}, melds ${r.melds.top}-${r.melds.bottom} (scrolls ${r.scrolls} px), piles from ${r.piles.top}, hand from ${r.hand.top}`);
          };
          await fit(tag);
          await shot(tag);
          if (sc === 'bet' && !off) {
            const pick = st.players.filter((p) => p.id !== 'p1')[1].id;
            await page.click(`#betCard .betChoice[data-target="${pick}"]`); await page.waitForTimeout(500);
            await fit(`${tag}-folded`);
            await shot(`${tag}-folded`);
            await page.click('#betCard .betFold'); await page.waitForTimeout(400);
            await shot(`${tag}-picked`);
          }
          betScene = null;
        }
        // Table pets (public/pet.js): my cat beside the piles, then stroked (a real pointer on it: it purrs where it is).
        // --pets-case crowd: a full table of humans with long names, one of them dropped out; --pets-mood asleep|turn.
        // Every run measures: the pet must lie on nothing and stay inside the piles strip / the tray (prints "pets: ...").
        if (sc === 'pets') {
          let st;
          if (arg('pets-case', 'team') === 'crowd') {
            st = oppTurnStates('draw').before;
            const names = ['Maximilian-Alexander', 'Oma Gerda', 'Wilhelmine'];
            st.players.filter((p) => p.id !== 'p1').forEach((p, i) => {
              Object.assign(p, { isBot: false, name: names[i], botDifficulty: undefined, pet: 'cat', controlledByBot: i === 2 });
              if (i === 1) st.dealerId = p.id;
            });
            st.players.find((p) => p.id === 'p1').pet = 'cat';
          } else {
            st = teamTableState();
            for (const p of st.players) if (!p.isBot) p.pet = 'cat';
          }
          // My turn: it sits up. Not my turn: it lies. Away (asleep): it sleeps.
          const me = st.players.find((p) => p.id === 'p1');
          if (arg('pets-mood', '') === 'turn') st.currentPlayerId = 'p1';
          if (arg('pets-mood', '') === 'rest') st.currentPlayerId = st.players.find((p) => p.id !== 'p1').id;
          if (arg('pets-mood', '') === 'asleep') me.controlledByBot = true;
          inject({ type: 'joined', playerId: 'p1', playerToken: 't', sessionCode: 'MOCK01' });
          inject({ type: 'state', state: st });
          await page.waitForTimeout(1300);
          const report = await page.evaluate(() => {
            const r = (e) => { const b = e.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; };
            const hit = (a, b) => a.w > 0 && b.w > 0 && a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;
            const inside = (a, b) => a.x >= b.x - 0.5 && a.y >= b.y - 0.5 && a.x + a.w <= b.x + b.w + 0.5 && a.y + a.h <= b.y + b.h + 0.5;
            const out = [];
            const pets = [...document.querySelectorAll('#table .pet')];
            for (const pet of pets) {
              const pr = r(pet);
              const beside = !!pet.closest('#tablePet');
              const who = pet.closest('#opponents') ? 'a pet on a chip (none should be there)' : `my pet (${beside ? 'beside the piles' : 'in the tray row'}, ${pet.className.match(/pose-\w+/)[0]})`;
              let home = r(document.getElementById('handWrapper'));
              if (beside) { // on the table, above the hand tray
                const t = r(document.getElementById('table'));
                home = { x: t.x, y: t.y, w: t.w, h: home.y - t.y };
              }
              if (pet.closest('#opponents')) out.push(`${who}: lies on a chip`);
              else if (!inside(pr, home)) out.push(`${who}: sticks out of ${beside ? 'the table above the tray' : 'its tray'}`);
              const leaves = [...document.querySelectorAll('#table *')].filter((e) => !pet.contains(e) && !e.contains(pet) && e.children.length === 0 && e.getClientRects().length);
              const seen = (e) => { // clipped or covered parts do not count: ask the page at the middle of the shared area
                const er = r(e);
                const cx = (Math.max(pr.x, er.x) + Math.min(pr.x + pr.w, er.x + er.w)) / 2;
                const cy = (Math.max(pr.y, er.y) + Math.min(pr.y + pr.h, er.y + er.h)) / 2;
                return document.elementsFromPoint(cx, cy).includes(e);
              };
              for (const e of leaves) if (hit(pr, r(e)) && seen(e)) out.push(`${who}: lies on <${e.tagName.toLowerCase()} class="${e.getAttribute('class') || ''}"> "${(e.textContent || '').trim().slice(0, 20)}" in ${e.parentElement.id || e.parentElement.getAttribute('class')}`);
              out.push(`${who}: ${Math.round(pr.w)}px`);
            }
            return { pets: pets.length, lines: out };
          });
          if (arg('js', '')) { // a scratch probe that leaves its report in #petMeasure
            await page.evaluate(fs.readFileSync(arg('js', ''), 'utf8'));
            console.log(await page.evaluate(() => (document.getElementById('petMeasure') || {}).textContent || ''));
          }
          const bad = report.lines.filter((l) => /sticks out|lies on/.test(l));
          console.log(`pets [${vn}${arg('ui-scale', '') ? ` ${arg('ui-scale', '')}` : ''}, ${arg('pets-case', 'team')}${arg('pets-mood', '') ? ` ${arg('pets-mood', '')}` : ''}]: ${report.pets} shown, ${bad.length ? 'OVERLAP' : 'no overlap'}\n  ${report.lines.join('\n  ')}`);
          await shot(`pets${arg('pets-case', 'team') === 'crowd' ? '-crowd' : ''}${arg('pets-mood', '') ? `-${arg('pets-mood', '')}` : ''}`);
          if (!arg('pets-mood', '') && arg('pets-case', 'team') !== 'crowd') {
            const at = await page.evaluate(() => { const c = document.querySelector('#tablePet .pet, #myPet .pet'); const b = c && c.getBoundingClientRect(); return b ? [b.left + b.width / 2, b.top + b.height / 2] : null; });
            if (at) { await page.mouse.move(at[0], at[1]); await page.mouse.down(); await page.mouse.move(at[0] + 6, at[1]); await page.mouse.up(); }
            await page.waitForTimeout(700);
            await shot('pets-stroked');
          }
          // --pets-stroke: every case and mood can be shot stroked too.
          if (process.argv.includes('--pets-stroke')) {
            await page.evaluate(() => { const c = document.querySelector('#tablePet .pet, #myPet .pet'); if (c) c.click(); });
            await page.waitForTimeout(700);
            await shot(`pets${arg('pets-case', 'team') === 'crowd' ? '-crowd' : ''}${arg('pets-mood', '') ? `-${arg('pets-mood', '')}` : ''}-stroked`);
          }
        }
        // Joker choice dialog over a table: "set or run?" or, with --joker layoff, which end.
        if (sc === 'joker-choice') {
          await toTable(oppTurnStates('draw').before);
          const J = (rank, suit) => ({ joker: true, rank, suit, fresh: true });
          const Q = { rank: 'Q', suit: 'H' };
          inject(arg('joker', 'meld') === 'layoff'
            ? { type: 'layOffAmbiguous', meldId: 'm1', cardId: 'j1', options: [
              { id: 'extend-low', type: 'run', label: 'unten anlegen als 8', side: 'low',
                preview: [J('8', 'S'), { rank: '9', suit: 'S' }, { rank: '10', suit: 'S' }, { rank: 'J', suit: 'S' }, { rank: 'Q', suit: 'S' }] },
              { id: 'extend-high', type: 'run', label: 'oben anlegen als König', side: 'high',
                preview: [{ rank: '9', suit: 'S' }, { rank: '10', suit: 'S' }, { rank: 'J', suit: 'S' }, { rank: 'Q', suit: 'S' }, J('K', 'S')] },
            ] }
            : { type: 'meldAmbiguous', cardIds: [], options: [
              { id: 'run-8-3', type: 'run', label: 'Folge: 10-Dame (Herz)', preview: [J('10', 'H'), J('J', 'H'), Q] },
              { id: 'run-9-3', type: 'run', label: 'Folge: Bube-König (Herz)', preview: [J('J', 'H'), Q, J('K', 'H')] },
              { id: 'set-Q', type: 'set', label: 'Satz: 3x Dame', preview: [Q, J('Q', 'D'), J('Q', 'C')] },
              { id: 'run-10-3', type: 'run', label: 'Folge: Dame-Ass (Herz)', preview: [Q, J('K', 'H'), J('A', 'H')] },
            ] });
          await page.waitForTimeout(400);
          await shot(`joker-choice-${arg('joker', 'meld')}`);
        }
        // Another player's turn in flight (public/table-moves.js): the table before it, frames frozen
        // at --film ms after its state arrives (every animation paused there), then the end. Each frame
        // from a fresh "before"; the page's timers wait meanwhile, so a slow shot never ends the flight.
        if (sc === 'opp-moves' || sc === 'opp-moves-take') {
          const { before, after } = oppTurnStates(sc === 'opp-moves-take' ? 'take' : 'draw');
          await toTable(before);
          await shot(`${sc}-before`);
          for (const t of arg('film', '60,150,240,330,420,510').split(',').map(Number)) {
            inject({ type: 'state', state: before });
            await page.waitForTimeout(300);
            await page.evaluate(() => { window.__shotTimeout = window.__shotTimeout || window.setTimeout; window.setTimeout = () => 0; });
            inject({ type: 'state', state: after });
            await page.waitForTimeout(40);
            // The flights take off in the frame after the render: two frames later all of them exist.
            await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
            await page.evaluate((ms) => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = ms; }), t);
            await shot(`${sc}-${String(t).padStart(4, '0')}`);
            await page.evaluate(() => { window.setTimeout = window.__shotTimeout; });
          }
          inject({ type: 'state', state: before });
          await page.waitForTimeout(300);
          inject({ type: 'state', state: after });
          await page.waitForTimeout(1200);
          await shot(`${sc}-end`);
        }
        // My own cards in flight from the hand into my melds: the table with the cards selected,
        // frames frozen at --film ms after the state with them laid arrives, then the end.
        if (/^own-(meld|layoff|swap)$/.test(sc)) {
          const { before, after, ids } = ownMoveStates(sc.slice(4));
          const select = async () => {
            inject({ type: 'state', state: before });
            await page.waitForTimeout(300);
            // A DOM click: in a dense fan a card's free strip is a few pixels wide.
            await page.evaluate((list) => list.forEach((id) => [...document.querySelectorAll('#hand .card')].find((n) => n.dataset.cardId === id).click()), ids);
            await page.waitForTimeout(250);
          };
          await toTable(before);
          await select();
          await shot(`${sc}-before`);
          for (const t of arg('film', '0,90,180,270,360').split(',').map(Number)) {
            await page.evaluate(() => document.getElementById('clearSelectionBtn').click());
            await select();
            await page.evaluate(() => { window.__shotTimeout = window.__shotTimeout || window.setTimeout; window.setTimeout = () => 0; });
            inject({ type: 'state', state: after });
            await page.waitForTimeout(40);
            await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
            await page.evaluate((ms) => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = ms; }), t);
            await shot(`${sc}-${String(t).padStart(4, '0')}`);
            await page.evaluate(() => { window.setTimeout = window.__shotTimeout; });
          }
          await page.evaluate(() => document.getElementById('clearSelectionBtn').click());
          await select();
          inject({ type: 'state', state: after });
          await page.waitForTimeout(1200);
          await shot(`${sc}-end`);
        }
        // What my own melds cost the page: CDP Performance.getMetrics around --reps (default 10)
        // rounds of each move (a new meld, a lay-off, a joker swap: selected, laid, landed), then
        // --idle ms (default 2000) of an idle table. No shots; one JSON line a move. SHOTS_ROOT=<main>
        // gives the "before".
        if (sc === 'own-perf') {
          const cdp = await ctx.newCDPSession(page);
          await cdp.send('Performance.enable');
          const KEYS = ['LayoutCount', 'RecalcStyleCount', 'LayoutDuration', 'RecalcStyleDuration', 'ScriptDuration', 'TaskDuration'];
          const read = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
          const delta = (a, b) => Object.fromEntries(KEYS.map((k) => [k, /Count$/.test(k) ? b[k] - a[k] : Math.round((b[k] - a[k]) * 1000)])); // counts, ms
          const reps = Number(arg('reps', 10));
          const idle = Number(arg('idle', 2000));
          for (const kind of arg('kinds', 'meld,layoff,swap').split(',')) { // --kinds meld: only that move
            const { before, after, ids } = ownMoveStates(kind);
            const round = async () => {
              inject({ type: 'state', state: before });
              await page.waitForTimeout(350);
              await page.evaluate((list) => list.forEach((id) => [...document.querySelectorAll('#hand .card')].find((n) => n.dataset.cardId === id).click()), ids);
              await page.waitForTimeout(150);
              inject({ type: 'state', state: after });
              await page.waitForTimeout(900);
            };
            await toTable(before);
            await round(); // warm: fonts, first layouts
            const a = await read();
            for (let i = 0; i < reps; i++) await round();
            const b = await read();
            await page.waitForTimeout(idle);
            const c = await read();
            const left = await page.evaluate(() => ({ ghosts: document.querySelectorAll('.ownFly, .oppFly, .flyCard').length, animations: document.getAnimations().filter((x) => x.playState === 'running').length }));
            console.log(`perf ${vn} own-${kind} x${reps}: ${JSON.stringify({ moves: delta(a, b), [`idle${idle}ms`]: delta(b, c), left })}`);
          }
        }
        if (sc === 'table-queen') {
          // The --state table, then the first opponent lays out a set of queens with the Queen of
          // Spades (deck 9: ids no real deal holds): her announcement, shot once it has scaled in.
          const st = JSON.parse(fs.readFileSync(arg('state', ''), 'utf8'));
          const opp = st.players.find((p) => p.id !== 'p1');
          const queens = ['SQ-9', 'HQ-9', 'CQ-9'].map((id) => ({ real: { id, suit: id[0], rank: 'Q', isJoker: false }, playerId: opp.id }));
          inject({ type: 'joined', playerId: 'p1', playerToken: 't', sessionCode: 'MOCK01' });
          inject({ type: 'state', state: st });
          await page.waitForTimeout(1200);
          inject({ type: 'state', state: { ...st, tableMelds: [...st.tableMelds, { id: 'meld-q9', ownerId: opp.id, type: 'set', suit: null, rank: 'Q', slots: queens }],
            players: st.players.map((p) => (p.id === opp.id ? { ...p, handCount: Math.max(1, p.handCount - 3) } : p)) } });
          await page.waitForTimeout(700);
          await shot(sc);
          await page.waitForTimeout(2000); // the panel goes before the next scene
        }
        if (/^tower-(start|play|sheet|lock)$/.test(sc)) {
          // A live Kartenhaus floor: a fresh page each time, so the start card is
          // shown once per scene (the client remembers it per game code).
          const want = arg('floor', 'goOut');
          const stage = towerStageFor(want);
          const live = towerState(stage, sc === 'tower-start' ? 0 : Number(arg('turns', 3)), sc === 'tower-play' ? arg('take', '') : '');
          // --plain: the same deal and turns without the Kartenhaus fields - a normal table to --measure against.
          const st = process.argv.includes('--plain') ? Object.fromEntries(Object.entries(live).filter(([k]) => !k.startsWith('tower'))) : live;
          towerSceneBest = { [stage]: 1 };
          // --fold full|compact: the player's fold; hidden: the card taken off the table by its ✕.
          await page.evaluate(([fold]) => {
            try {
              localStorage.removeItem('pikdame_tower_intro'); localStorage.removeItem('pikdame_last_session');
              if (['full', 'compact'].includes(fold)) localStorage.setItem('pikdame_tower_fold', fold); else localStorage.removeItem('pikdame_tower_fold');
              if (fold === 'hidden') localStorage.setItem('pikdame_tower_hidden', '1'); else localStorage.removeItem('pikdame_tower_hidden');
            } catch (e) { /* blocked */ }
          }, [arg('fold', '')]);
          await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle' });
          await page.waitForTimeout(1200);
          inject({ type: 'joined', playerId: 'p1', playerToken: 't', sessionCode: 'MOCK01' });
          inject({ type: 'state', state: st });
          await page.waitForTimeout(1800); // deal-in and the start card
          // Not the start scene: "Los" was tapped long ago (as in a real game).
          if (sc !== 'tower-start' && await page.isVisible('#towerStartBtn')) { await page.click('#towerStartBtn'); await page.waitForTimeout(800); }
          if (sc === 'tower-sheet') { await page.click('#towerBar .tbCard'); await page.waitForTimeout(500); }
          // --tap 'a;b': taps in order (e.g. '#settingsBtn;#towerPanelBtn': the gear's way back to a hidden card).
          const taps = arg('tap', '').split(';').filter(Boolean);
          for (const [i, sel] of taps.entries()) {
            await page.click(sel);
            if (i < taps.length - 1) await page.waitForTimeout(400);
          }
          if (taps.length) {
            if (arg('tap-freeze', '')) await page.evaluate((ms) => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = ms; }), Number(arg('tap-freeze', 0)));
            else await page.waitForTimeout(700);
          }
          if (sc === 'tower-lock') { await page.click('#discardTopCard'); await page.waitForTimeout(500); }
          if (arg('css', '')) await page.addStyleTag({ content: fs.readFileSync(arg('css', ''), 'utf8') });
          // --eval <file>: an expression evaluated in the page, printed (layout debugging).
          if (arg('eval', '')) console.log(`${vn}-${sc}:`, JSON.stringify(await page.evaluate(fs.readFileSync(arg('eval', ''), 'utf8'))));
          await shot(`${sc}-${want}${arg('tag', '') ? `-${arg('tag', '')}` : ''}`); // --tag: one name per variant
          towerSceneBest = null;
        }
        if (/^boss-/.test(sc)) {
          // A boss floor (--floor 10|15|20, default 10): boss-intro (the entrance, frozen at --film ms,
          // default 3300: the full picture), boss-play (--turns N of my turns), boss-pop (a chip tapped,
          // --tap for another), boss-hit / -strike / -claws / -curse (that effect, frozen at --film ms after its state),
          // boss-rage (the first enraged state), boss-cats (a cat down), boss-roundend, boss-gameover.
          const stage = Number(arg('floor', 10));
          const { states, outcome } = bossFight(stage);
          const what = sc.slice(5);
          const ev = (st) => (st.bossFight && st.bossFight.events) || [];
          const playing = (st) => st.phase === 'playing';
          const myDraws = states.filter((st) => playing(st) && st.currentPlayerId === 'p1' && st.turnPhase === 'draw');
          const fresh = (i, test) => i > 0 && ev(states[i]).some(test) && !ev(states[i - 1]).some((e) => ev(states[i]).some((x) => x.seq === e.seq));
          const pick = {
            intro: () => 0,
            play: () => states.indexOf(myDraws[Math.min(myDraws.length - 1, Number(arg('turns', 3)))]),
            pop: () => states.indexOf(myDraws[Math.min(myDraws.length - 1, Number(arg('turns', 3)))]),
            hit: () => states.findIndex((st, i) => playing(st) && fresh(i, (e) => e.to === 'me' && e.kind === 'hit')),
            strike: () => states.findIndex((st, i) => playing(st) && fresh(i, (e) => e.to !== 'me' && e.kind === 'hit' && (!arg('combo', '') || e.combo > 1))),
            claws: () => states.findIndex((st, i) => playing(st) && fresh(i, (e) => e.kind === 'scratch')),
            curse: () => states.findIndex((st, i) => playing(st) && fresh(i, (e) => e.kind === 'curse')),
            rage: () => states.findIndex((st) => playing(st) && st.bossFight.enraged),
            cats: () => states.findIndex((st) => playing(st) && st.currentPlayerId === 'p1' && st.bossFight.adds.some((a) => a.hp <= 0)),
            roundend: () => states.findIndex((st) => st.phase === 'roundEnd'),
            gameover: () => states.length - 1,
          }[what];
          const at = pick ? pick() : -1;
          if (at < 0) { console.log(`${vn}-${sc}: this fight has no such moment (floor ${stage}; try --seed)`); continue; }
          const fx = ['hit', 'strike', 'claws', 'curse'].includes(what);
          await page.evaluate(([off]) => {
            try {
              localStorage.removeItem('pikdame_tower_intro'); localStorage.removeItem('pikdame_last_session');
              if (off) localStorage.setItem('pikdame_boss_fx', 'off'); else localStorage.removeItem('pikdame_boss_fx');
            } catch (e) { /* blocked */ }
          }, [process.argv.includes('--no-fx')]);
          await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle' });
          await page.waitForTimeout(1200);
          inject({ type: 'joined', playerId: 'p1', playerToken: 't', sessionCode: 'MOCK01' });
          if (what !== 'intro') {
            // Not the start: the entrance was seen long ago, as in a real game.
            await page.evaluate(() => { try { localStorage.setItem('pikdame_tower_intro', 'MOCK01'); } catch (e) { /* blocked */ } });
          }
          inject({ type: 'state', state: states[fx ? at - 1 : at] });
          if (what === 'gameover' && outcome) inject({ type: 'towerResult', ...outcome, clearMargin: 100, progress: null, xp: 0 });
          await page.waitForTimeout(what === 'intro' ? Number(arg('film', 3300)) : 1800);
          if (fx) {
            inject({ type: 'state', state: states[at] });
            await page.waitForTimeout(Number(arg('film', 150)));
          }
          if (fx || what === 'intro') await page.evaluate(() => document.getAnimations().forEach((a) => a.pause()));
          if (what === 'pop') { await page.click(arg('tap', '.bossTrait')); await page.waitForTimeout(300); }
          if (arg('css', '')) await page.addStyleTag({ content: fs.readFileSync(arg('css', ''), 'utf8') });
          if (arg('eval', '')) console.log(`${vn}-${sc}:`, JSON.stringify(await page.evaluate(fs.readFileSync(arg('eval', ''), 'utf8'))));
          await shot(`${sc}-${stage}${arg('tag', '') ? `-${arg('tag', '')}` : ''}`);
        }
        // unlock-pet (with --signed-in): the level is there, no pet yet - the one-time card on the start screen,
        // then (unlock-pet-open) a tap on it: the options at the pet choice.
        if (sc === 'unlock-pet') {
          // The first start screen of this run has said it already: forget that, and any table of an earlier scene.
          await page.evaluate(() => { try { localStorage.removeItem('pikdame_last_session'); localStorage.removeItem('pikdame_pet_news'); } catch (e) { /* blocked */ } });
          await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle' });
          await page.waitForTimeout(2600);
          // Other cards of the mock (a season award) go first: close them until the pet's card is up.
          for (let i = 0; i < 4 && !(await page.$('#unlockLayer .unlockCard:not(.leaving) .unlockArt .pet')); i++) {
            const x = await page.$('#unlockLayer .unlockCard:not(.leaving) .unlockClose');
            if (x) await x.click();
            await page.waitForTimeout(1500);
          }
          await shot(sc);
          const main = await page.$('#unlockLayer .unlockCard:not(.leaving) .unlockArt .pet') && await page.$('#unlockLayer .unlockCard:not(.leaving) .unlockMain');
          if (main) { await main.click(); await page.waitForTimeout(700); await shot(`${sc}-open`); }
          else console.log(`unlock-pet [${vn}]: NO CARD (needs --signed-in)`);
        }
        if (/^unlock(-lobby|-queue|-roundend|-gameover)?$/.test(sc)) {
          // Badge unlock cards: a fresh page each (it pops a badge only once). unlock: on a running
          // table (--badge <id>, default wins_10), -lobby: the start screen, -roundend/-gameover:
          // over the result sheet, -queue: three closed by their x, the rest folded into "+N".
          await page.evaluate(() => { try { localStorage.removeItem('pikdame_last_session'); } catch (e) { /* blocked */ } });
          await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle' });
          await page.waitForTimeout(1200);
          const unlock = (ids) => inject({ type: 'badgeUnlocks', name: ME, badges: ids.map((id, i) => ({ id, earnedAt: Date.now() - 1000 + i })) });
          if (sc === 'unlock' || sc === 'unlock-queue') {
            await toTable(arg('state', '') ? JSON.parse(fs.readFileSync(arg('state', ''), 'utf8')) : tableState());
          }
          if (sc === 'unlock-roundend' || sc === 'unlock-gameover') {
            inject({ type: 'joined', playerId: 'p1', playerToken: 't', sessionCode: 'MOCK01' });
            inject({ type: 'state', state: sc === 'unlock-gameover' ? GAME_OVER_WIN : ROUND_END });
            if (sc === 'unlock-gameover') {
              inject({ type: 'badges', earned: [{ name: ME, badges: ['pd_caught', 'score_500'] }] });
              inject({ type: 'progress', gainedXp: 120, xp: 5440, level: { level: 14 }, record: { played: 43, won: 17 } });
            }
            await page.waitForTimeout(1600);
            await page.evaluate(() => { const b = document.getElementById('resultBody'); if (b) b.scrollTop = 0; });
          }
          unlock({ unlock: [arg('badge', 'wins_10')], 'unlock-lobby': ['challenge_champ'], 'unlock-roundend': ['pd_caught'],
            'unlock-gameover': ['score_500'], 'unlock-queue': ['first_win', 'pd_laid', 'ring_run', 'run_13', 'pile_glutton'] }[sc]);
          if (sc === 'unlock-queue') {
            for (let i = 0; i < 3; i++) { await page.waitForTimeout(500); await page.click('#unlockLayer .unlockCard:not(.leaving) .unlockClose'); }
          }
          await page.waitForTimeout(1400); // slide-in, the medal's pop and the sweep of light
          await shot(sc);
        }
        if (sc === 'gameover-chart' || sc === 'gameover-chart-team') {
          // The score chart draws itself (public/score-chart.js): frames frozen --film ms after the
          // sheet opened, then its end. A round end between two openings: the next one draws again.
          const team = sc.endsWith('-team');
          const open = async () => {
            inject({ type: 'state', state: team ? TEAM_ROUND_END : ROUND_END });
            await page.waitForTimeout(300);
            inject({ type: 'state', state: team ? TEAM_GAME_OVER : GAME_OVER_SWING });
            inject({ type: 'progress', gainedXp: 120, xp: 5440, level: { level: 14 }, record: { played: 43, won: 17 } });
            await page.waitForTimeout(40);
            await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
            // It starts once seen. Below the fold (landscape, small phones) the scene scrolls to it;
            // where the sheet opens with the chart in view, the frame is the sheet as it opens.
            await page.evaluate(() => {
              const c = document.querySelector('#resultBody .scoreChartSvg');
              const b = document.getElementById('resultBody');
              if (!c || !b) return;
              b.scrollTop = 0;
              const r = c.getBoundingClientRect();
              const v = b.getBoundingClientRect();
              const seen = (Math.min(r.bottom, v.bottom) - Math.max(r.top, v.top)) / (r.height || 1);
              if (seen < 0.8) c.scrollIntoView({ block: 'center' });
            });
            await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
            await page.waitForTimeout(40);
          };
          inject({ type: 'joined', playerId: 'p1', playerToken: 't', sessionCode: 'MOCK01' });
          if (arg('perf', '')) {
            // --perf <ms>: what opening the sheet costs the page instead of pictures - the main thread's
            // counters (CDP Performance.getMetrics) over that window, then over the same window right
            // after it (must be idle), median of --runs openings. SHOTS_ROOT=<main> gives "before".
            const ms = Number(arg('perf', 3000));
            const cdp = await ctx.newCDPSession(page);
            await cdp.send('Performance.enable');
            const read = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
            const KEYS = ['LayoutCount', 'RecalcStyleCount', 'LayoutDuration', 'RecalcStyleDuration', 'ScriptDuration', 'TaskDuration'];
            const diff = (a, b) => KEYS.map((k) => b[k] - a[k]);
            const runs = [];
            for (let i = 0; i < Number(arg('runs', 7)); i++) {
              inject({ type: 'state', state: team ? TEAM_ROUND_END : ROUND_END });
              await page.waitForTimeout(600);
              const a = await read();
              inject({ type: 'state', state: team ? TEAM_GAME_OVER : GAME_OVER_SWING });
              inject({ type: 'progress', gainedXp: 120, xp: 5440, level: { level: 14 }, record: { played: 43, won: 17 } });
              if (process.argv.includes('--perf-scroll')) { // below the fold: scroll to the chart so it draws
                await page.waitForTimeout(60);
                await page.evaluate(() => { const c = document.querySelector('#resultBody .scoreChart'); if (c) c.scrollIntoView({ block: 'center' }); });
              }
              await page.waitForTimeout(ms);
              const b = await read();
              await page.waitForTimeout(ms);
              const c = await read();
              runs.push({ open: diff(a, b), after: diff(b, c) });
            }
            const median = (list) => list.slice().sort((x, y) => x - y)[Math.floor(list.length / 2)];
            const row = (part) => KEYS.map((k, j) => {
              const v = median(runs.map((r) => r[part][j]));
              return `${k} ${/Duration/.test(k) ? `${(v * 1000).toFixed(1)} ms` : v}`;
            }).join(', ');
            const left = await page.evaluate(() => {
              const svg = document.querySelector('#resultBody .scoreChartSvg');
              return { running: document.getAnimations().filter((x) => x.playState === 'running' && x.effect && svg && svg.contains(x.effect.target)).length,
                pops: svg ? svg.querySelectorAll('.leadPop').length : 0, willChange: svg ? [...svg.querySelectorAll('*')].filter((n) => getComputedStyle(n).willChange !== 'auto').length : 0 };
            });
            console.log(`perf ${vn} ${sc}: opening, ${ms} ms: ${row('open')}`);
            console.log(`perf ${vn} ${sc}: the ${ms} ms after: ${row('after')}`);
            console.log(`perf ${vn} ${sc}: left on the chart: ${left.running} running animation(s), ${left.pops} marker(s), ${left.willChange} will-change`);
            continue;
          }
          for (const t of arg('film', '300,700').split(',').map(Number)) {
            await open();
            await page.evaluate((ms) => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = ms; }), t);
            await shot(`${sc}-${String(t).padStart(4, '0')}`);
          }
          await open();
          await page.waitForTimeout(2400);
          await shot(`${sc}-end`);
        } else if (sc === 'gameover-tower') {
          inject({ type: 'joined', playerId: 'p1', playerToken: 't', sessionCode: 'MOCK01' });
          inject({ type: 'state', state: TOWER_STATE });
          inject(TOWER_RESULT);
          await page.waitForTimeout(1600);
          await shot(sc);
        } else if (sc.startsWith('roundend') || sc.startsWith('gameover')) {
          // -stammtisch: the table is the mock Stammtisch (its record follows the result).
          const atStammtisch = sc.endsWith('-stammtisch');
          inject({ type: 'joined', playerId: 'p1', playerToken: 't', sessionCode: 'MOCK01',
            ...(atStammtisch ? { stammtisch: { code: 'STMOCK1', name: STAMMTISCH.name } } : {}) });
          const challenge = sc === 'gameover-challenge';
          const over = { 'gameover-win': GAME_OVER_WIN, 'gameover-team': TEAM_GAME_OVER, 'gameover-team-win': TEAM_GAME_OVER_WIN,
            'gameover-team-rivals': TEAM_GAME_OVER_RIVALS, 'gameover-team-stammtisch': TEAM_GAME_OVER_WIN,
            'gameover-bets': withBets(GAME_OVER, arg('bet-case', '') === 'crowd') }[sc] || GAME_OVER;
          const roundEnd = sc === 'roundend-team' ? TEAM_ROUND_END
            : sc === 'roundend-bets' ? withBets(ROUND_END, arg('bet-case', '') === 'crowd') : ROUND_END;
          await seedRandom();
          inject({ type: 'state', state: sc.startsWith('gameover') ? { ...over, challengeDate: challenge ? TODAY : null } : roundEnd });
          if (atStammtisch) inject({ type: 'stammtisch', summary: { code: 'STMOCK1', ...STAMMTISCH }, seriesEvent: null, goalEvents: [] });
          if (challenge) {
            inject({ type: 'challengeBoard', date: TODAY, yourScore: 880, yourRank: 2, yourQueens: 1, players: 9,
              board: [{ rank: 1, name: 'Oma Gerda', score: 1210 }, { rank: 2, name: ME, score: 880 }], history: [], weekly: null });
          }
          if (sc === 'gameover-stats') inject({ type: 'badges', earned: [{ name: ME, badges: ['marathon_10', 'queen_magnet_day'] }] });
          if (sc.startsWith('gameover')) inject({ type: 'progress', gainedXp: 120, xp: 5440, level: { level: 14 }, record: { played: 43, won: 17 } });
          if (sc === 'gameover-win') inject({ type: 'badges', earned: [{ name: ME, badges: ['score_500'] }] });
          await page.waitForTimeout(1600); // count-up + winner animation
          // The chart still draws its end labels then (score-chart.js): shoot it finished.
          await page.evaluate(() => document.querySelectorAll('.scoreChartSvg').forEach((c) => c.getAnimations({ subtree: true }).forEach((a) => a.finish())));
          // A re-render keeps the body's scroll position: start every result shot at the top.
          await page.evaluate(() => { const b = document.getElementById('resultBody'); if (b) b.scrollTop = 0; });
          await page.waitForTimeout(100);
          if (sc === 'gameover-stats') {
            await page.click('#resultBody .resultTabBtn:nth-child(2)');
            await page.click('.gameTotalsBox button');
            await page.waitForTimeout(300);
          }
          if (sc === 'roundend-stats') { await page.click('#resultBody .resultTabBtn:nth-child(2)'); await page.waitForTimeout(300); }
          if (sc === 'gameover-challenge') {
            await page.evaluate(() => { const b = document.querySelector('.challengeBoardBox'); if (b) b.scrollIntoView({ block: 'center' }); });
            await page.waitForTimeout(200);
          }
          if (atStammtisch) {
            await page.evaluate(() => { const b = document.querySelector('.resultSeries'); if (b) b.scrollIntoView({ block: 'center' }); });
            await page.waitForTimeout(200);
          }
          if (['roundend', 'roundend-bets', 'gameover', 'gameover-bets'].includes(sc)) {
            // The bet lines must cost no row its place: how far the list scrolls, whether my row shows in full,
            // where the button sits (roundend, gameover: the same sheet without them).
            const r = await page.evaluate(() => {
              const box = (e) => { const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom) }; };
              const body = document.getElementById('resultBody');
              const rows = [...body.querySelectorAll('.resultRow')];
              const bets = [...body.querySelectorAll('.resultBet')];
              return { bets: bets.length, cut: bets.filter((b) => { const t = b.querySelector('.resultBetText'); return t.scrollWidth > t.clientWidth; }).length,
                rows: rows.length, lastRow: box(rows[rows.length - 1]), me: box(body.querySelector('.resultRow.isMe')), body: box(body), scrolls: body.scrollHeight - body.clientHeight,
                next: box(document.getElementById('resultContinueBtn')), foot: box(document.querySelector('#resultOverlay .resultFooter')), vh: window.innerHeight };
            });
            console.log(`${sc} [${vn}]: ${r.bets} bet lines (${r.cut} cut), ${r.rows} rows, last row ends ${r.lastRow.bottom}, my row ${r.me.top}-${r.me.bottom}${r.me.bottom <= r.body.bottom ? '' : ' (CUT)'}, list area ${r.body.top}-${r.body.bottom} (scrolls ${r.scrolls} px), footer from ${r.foot.top}, button ${r.next.top}-${r.next.bottom} of ${r.vh}`);
          }
          await bandShot(`${sc}${sc.endsWith('-bets') && arg('bet-case', '') ? `-${arg('bet-case', '')}` : ''}`);
        }
      }
      await ctx.close();
    }
    await browser.close();
  } finally {
    await cleanup();
  }
  console.log(written.join('\n'));
  if (MEASURE) {
    fs.writeFileSync(path.join(OUT, 'measure.json'), JSON.stringify(measures, null, 1));
    console.log(`measure: ${path.join(OUT, 'measure.json')}`);
  }
  if (AUDIT) {
    const lines = ['# UI audit', ''];
    let findings = 0;
    for (const a of audits) {
      const items = [
        ...a.truncated.map((t) => `- **truncated** ${t}`),
        ...a.offscreen.map((t) => `- **off screen** ${t}`),
        ...a.smallTargets.map((t) => `- **tap target < ${TAP_MIN}px** ${t}`),
        ...a.unnamed.map((t) => `- **icon button without a name** ${t}`),
        ...(a.fold ? [`- **below the fold** ${a.fold}`] : []),
      ];
      findings += items.length;
      lines.push(`## ${a.view} / ${a.scene}`, '', ...(items.length ? items : ['- nothing found']), '');
    }
    fs.writeFileSync(path.join(OUT, 'audit.md'), lines.join('\n'));
    console.log(`audit: ${findings} finding(s) -> ${path.join(OUT, 'audit.md')}`);
  }
})().catch((e) => { console.error(e.message || e); process.exit(1); });
