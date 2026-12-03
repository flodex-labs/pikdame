// game/GameManager.js
const crypto = require('crypto');
const { seededRandom, createDeck, shuffle, dealCards, performLuckyCut } = require('./Deck');

// Wie lange der Abheber Zeit hat, die Stelle zu wählen, bevor automatisch
// abgehoben wird. Bewusst auch OHNE aktivierten Zug-Timer begrenzt: Abheben
// darf den ganzen Tisch nicht blockieren.
const CUT_TIMEOUT_MS = 45000;
const { validateMeld, validateSet, runAssignmentByOrder, tryLayOff, tryJokerSwap, enumerateMeldOptions, enumerateLayOffOptions, canFormMeldWithCard } = require('./Rules');
const { scoreRound, scoreLines, applyRoundScores, checkGameOver, checkTeamGameOver, gameEndThreshold, sumValues, DEFAULT_HOUSE_RULES } = require('./ScoreBoard');
const Teams = require('./Teams');
const EmoteReplies = require('./EmoteReplies');
const { sanitizeName } = require('./SessionRegistry');
const { rankIndex, cardLabel, isPikDame, cardValue, RANKS } = require('./Card');
const Bot = require('./Bot');
const StateEncoder = require('./StateEncoder');
const MoveLogger = require('./MoveLogger');
const { dayEnd } = require('./GameDay');
const { isQuipMoment } = require('./BotQuips');
const { isCelebration } = require('./Celebrations');
const { isPet } = require('./Pets');
const Badges = require('./Badges');
const BotTower = require('./BotTower');
const BossFight = require('./BossFight');
const { TUTORIAL_VERSION, isTutorialStep } = require('./TutorialSteps');
// Every try of a Kartenhaus floor plays the same deal under the same rules and bots.
const TOWER_FIXED_ERROR = 'Im Kartenhaus sind Regeln und Bots fest - jeder Versuch einer Etage läuft gleich.';

// Bot think time multiplier per table (house rule `botPace`, default normal).
const BOT_PACE_FACTOR = { fast: 0.5, normal: 1, slow: 2 };
function botPaceFactor(houseRules) {
  // Own keys only: '__proto__' or 'constructor' would turn the delay into NaN (no pause).
  return houseRules && Object.hasOwn(BOT_PACE_FACTOR, houseRules.botPace) ? BOT_PACE_FACTOR[houseRules.botPace] : 1;
}

/** A bot's difficulty; Zen is the fallback for seats without one (a stand-in
 *  for a disconnected human plays as strong as possible). */
function botDifficultyOf(player) {
  return (player && player.botDifficulty) || 'zen';
}

// Bot steering seams on a seat: never from a client, never in a snapshot, and
// gone when a human takes the seat over.
const SEAT_CONTROL_FIELDS = [
  'forcedDrawSource', 'externalDiscard', 'mctsEnabled', 'mctsForceOff',
  'mctsDeterminizations', 'mctsEndgameAt', 'mctsMaxHand', 'mcEnabled', 'earlyDrawBiasTurns', 'queenDumpMaxHand', 'relaxQueenBaitOnJoker', 'preferDrawOnRedundantSet', 'capMeldSize', 'mod3Trim',
  'teamAware',
];

const MIN_SEATS = 2;
const BOT_NAMES = [
  'Uwe', 'Inge', 'Maria', 'Heinz', 'Gisela', 'Klaus', 'Renate', 'Dieter',
  'Helga', 'Manfred', 'Erika', 'Horst', 'Waltraud', 'Bernd', 'Ursel', 'Kurt',
];
// Lesson reports per tutorial attempt: 14 lessons shown + done fit many times over.
const TUTORIAL_MSG_CAP = 200;
const MAX_SEATS_LIMIT = 4; // Spielmaterial (Kartenanzahl, Joker) ist auf max. 4 Spieler ausgelegt
const DEFAULT_MAX_SEATS = 4;
let meldCounter = 0;
// What a joker choice would put on the table: one entry per card, jokers with
// the card they stand for. `freshId` marks the joker being added to a meld.
function previewSlots(slots, freshId) {
  return (slots || []).map((s) => (s.real
    ? { rank: s.real.rank, suit: s.real.suit }
    : { joker: true, rank: s.representsRank, suit: s.representsSuit, fresh: freshId == null || s.joker.id === freshId }));
}

// Joker choices in the order they are asked: the lowest card the joker would
// stand for first (2 ... 10, J, Q, K, A). Only on the wire: bots take the
// canonical first option, and proven Kartenhaus deals depend on it.
function byJokerRank(options) {
  const key = (o) => o.preview.filter((p) => p.joker && p.fresh).map((p) => rankIndex(p.rank)).sort((a, b) => a - b);
  return options.map((o) => ({ o, k: key(o) })).sort((x, y) => {
    for (let i = 0; i < Math.max(x.k.length, y.k.length); i++) {
      const d = (x.k[i] ?? -1) - (y.k[i] ?? -1);
      if (d) return d;
    }
    return 0;
  }).map((e) => e.o);
}

function nextMeldId() {
  meldCounter += 1;
  return `meld-${meldCounter}`;
}

class GameManager {
  constructor(broadcastFn, options = {}) {
    this.broadcast = broadcastFn; // (playerId, message) -> sendet an genau diesen Spieler
    this.onGameOver = options.onGameOver || null; // (results: {name, score, won}[]) => void
    // ({ players: [{id, name}], rounds }) at the end of a round the match goes on after (server.js: round badges)
    this.onRoundEnd = typeof options.onRoundEnd === 'function' ? options.onRoundEnd : null;
    this.deckSeed = typeof options.deckSeed === 'number' ? options.deckSeed : null; // daily challenge
    // Tutorial: festes Deck (ueber deckSeed) UND ein Merker, damit der Client
    // seine Lernhilfen nur hier einblendet. Ein zufaelliges Deck laesst sich
    // nicht erklaeren - im Tutorial ist jede Karte vorhersehbar.
    this.tutorialMode = !!options.tutorialMode;
    // Kartenhaus (BotTower.js): a solo floor of exactly one round.
    this.towerStage = Number.isInteger(options.towerStage) ? options.towerStage : null;
    // The month whose deals this floor uses (null: a pre-monthly snapshot = the first month).
    this.towerMonth = this.towerStage && typeof options.towerMonth === 'string' ? options.towerMonth : null;
    this.bossFight = null; // a boss floor's life points (BossFight.js), set by startTowerRound
    // Wird vom Server gesetzt: raeumt die Sitzung weg, wenn ein Solo-Spiel
    // abgebrochen wird (nicht wiederaufnehmbar, keine Wertung).
    this.onAbandon = typeof options.onAbandon === 'function' ? options.onAbandon : null;
    this.abandoned = false;
    this.soloPausedUntil = null;
    // Solo modes report each attempt's end once: { outcome: 'finished' | 'abandoned', reason } (PlayEvents.js).
    this.onAttemptEnd = typeof options.onAttemptEnd === 'function' ? options.onAttemptEnd : null;
    this.attemptId = null; // a Kartenhaus or tutorial try: a replayed snapshot never writes it twice
    this.attemptOver = false;
    // Tutorial: lessons the client reported, on the server's clock (tutorialStep).
    this.tutorialTrack = null;
    this.challengeDate = options.challengeDate || null;
    this.onBotEmote = options.onBotEmote || null; // (botId, emoji) => void - Bot-Reaktionen an den Tisch
    this.onBotQuip = options.onBotQuip || null; // (botId, moment) => void - a short bot line (BotQuips.js)
    // () => boolean (server.js): someone seated has a birthday today - the table gets the flag, never who or when.
    this.tableBirthday = typeof options.tableBirthday === 'function' ? options.tableBirthday : null;
    this._lastQuipAt = 0; // table-wide throttle, transient
    this._emoteTimers = new Set(); // pendende Emote-Timeouts (destroy räumt auf)
    this._undoStack = []; // meld-phase actions of the running turn a human may take back
    this._tableEvents = []; // recent moments human emotes may refer to (EmoteReplies)
    this._lastBotEmote = {}; // botId -> Zeitstempel (Eigen-Drosselung)
    this.players = []; // { id, name, isBot, hand, connected, laidOutCards }
    this.totals = {};
    this.houseRules = { ...DEFAULT_HOUSE_RULES };
    this.maxSeats = DEFAULT_MAX_SEATS; // wählbar (2-4), siehe setMaxSeats()
    // "2 gegen 2" (game/Teams.js): four seats, teams by seat parity. Never in a solo mode.
    this.teamMode = false;
    if (options.teamMode && !this.isSoloMode()) {
      this.teamMode = true;
      this.maxSeats = Teams.TEAM_SEATS;
    }
    // Optional names [A, B], set in the lobby by a human of that team (setTeamName).
    this.teamNames = [null, null];
    this._teamNameChanges = [[], []]; // rate limit per team, transient
    this.reset();
  }

  reset() {
    this.phase = 'lobby'; // lobby | playing | roundEnd | gameOver
    this.drawPile = [];
    this.discardPile = [];
    this.tableMelds = [];
    this.retiredJokers = []; // ausgetauschte Joker: dauerhaft raus aus dem Spiel
    this.currentPlayerIndex = 0;
    this.dealerIndex = 0;
    this.explicitDealerSet = false;
    this.turnPhase = 'draw';
    {
      const np = this.currentPlayer();
      if (np) np._laidAtTurnStart = !!np._everLaidThisRound;
    } // draw | meld
    this.turnIndexInRound = 0; // 0 = allererster Zug der laufenden Runde (für "Hand aus")
    this.mustLayOffCardId = null; // gesetzt, wenn die oberste Ablagekarte aufgenommen wurde
    this.pendingDiscardRest = false; // Phase 2 der Ablagestapel-Aufnahme steht noch aus
    this._botTimer = null; // Handle des pendenden Bot-Zug-Timers (fuer destroy)
    this.roundNumber = 0;
    this.gameTurnCount = 0; // Gesamtzahl gespielter Züge in dieser Partie (über alle Runden)
    this.roundHistory = []; // vollständige Runde-für-Runde-Aufzeichnung der laufenden Partie
    this.gameStartedAt = null;
    this.lastRoundBets = []; // round bet lines of the last finished round (public from roundEnd on)
    this.betHits = {}; // round bet hits per player in this match (game record)
    this.log = [];
  }

  addLog(text) {
    this.log.push({ t: Date.now(), text });
    if (this.log.length > 200) this.log.shift();
  }

  // --- Spielerverwaltung -------------------------------------------------

  addOrReconnectPlayer(id, name) {
    // (reconnect path below clears disconnectedAt via the connected flag)
    let p = this.players.find((pl) => pl.id === id);
    if (p && p.leftGame) return null; // given up for good (abandonSeat)
    if (p) {
      p.connected = true;
      delete p.disconnectedAt; // back in time - cancel the bot takeover
      // Solo-Pause beenden: rechtzeitig zurueck, das Spiel laeuft weiter.
      if (this.isSoloMode()) this.soloPausedUntil = null;
      if (this.phase === 'playing' && this.currentPlayer()?.id === id) this._armTurnTimer();
      if (this._takeoverTimers) {
        clearTimeout(this._takeoverTimers.get(id));
        this._takeoverTimers.delete(id);
      }
      if (name) p.name = name;
      if (!this.hostId && !p.isBot) this.hostId = id;
      return p;
    }
    if (this.players.filter((pl) => !pl.isBot && !pl.leftGame).length >= this.maxSeats) {
      return null; // Tisch voll (nach Menschen; ein aufgegebener Platz ist wieder frei)
    }
    // Challenge and tutorial stay single-player: nobody joins them by code.
    if (this.isSoloMode() && this.players.some((pl) => !pl.isBot)) return null;
    // In der Lobby sind freie Plätze mit Bots vorbelegt - ein Beitritt ersetzt
    // einen Bot AN SEINEM PLATZ, damit die Sitzordnung erhalten bleibt.
    const botIdx = this._seatForNewHuman();
    // A started game: the seat is taken over as it is - a fresh seat dropped
    // the bot's cards and broke the 110-card deck.
    if (this.phase !== 'lobby') return botIdx === -1 ? null : this._takeOverSeat(this.players[botIdx], name);
    p = { id, name: name || `Spieler ${this.players.length + 1}`, isBot: false, hand: [], connected: true, laidOutCards: [] };
    if (botIdx !== -1) {
      const removed = this.players[botIdx];
      this.players[botIdx] = p;
      if (removed) delete this.totals[removed.id];
    } else {
      this.players.push(p);
    }
    this.totals[id] = this.totals[id] || 0;
    if (!this.hostId) this.hostId = id; // first human to join is the organizer
    return p;
  }

  /** A human joins a started game and takes over a seat a bot plays (a bot's,
   *  or one given up for good). The seat keeps its id: hand, lay-outs, points,
   *  roles and turn all hang on it; the newcomer's result counts. */
  _takeOverSeat(seat, name) {
    const botName = seat.name;
    seat.isBot = false;
    seat.connected = true;
    if (name) seat.name = name;
    delete seat.leftGame;
    delete seat.botDifficulty;
    delete seat.disconnectedAt;
    delete seat.celebration; // the newcomer's own one is set by the server right after
    delete seat.pet; // ... and so is the pet
    seat.bet = null; // the guess was the previous holder's; betClosed stays with the seat
    for (const f of SEAT_CONTROL_FIELDS) delete seat[f];
    this.totals[seat.id] = this.totals[seat.id] || 0;
    if (!this.hostId) this.hostId = seat.id;
    this.addLog(`${seat.name} übernimmt den Platz von ${botName}.`);
    // On the bot's turn the pending bot move is dropped; the human plays on.
    if (this.phase === 'playing' && this.currentPlayer()?.id === seat.id) {
      clearTimeout(this._botTimer);
      this._botTimer = null;
      this._armTurnTimer();
    }
    return seat;
  }

  /** A human seat's victory celebration (game/Celebrations.js). The server
   *  checks the level; anything unknown or 'standard' clears it. */
  setPlayerCelebration(playerId, id) {
    const seat = this.players.find((p) => p.id === playerId);
    if (!seat || seat.isBot) return;
    if (id !== 'standard' && isCelebration(id)) seat.celebration = id;
    else delete seat.celebration;
  }

  /** A human seat's table pet (game/Pets.js). The server checks the level;
   *  anything unknown or 'none' clears it. */
  setPlayerPet(playerId, id) {
    const seat = this.players.find((p) => p.id === playerId);
    if (!seat || seat.isBot) return;
    if (id !== 'none' && isPet(id)) seat.pet = id;
    else delete seat.pet;
  }

  /** Which bot seat a joining human takes. In the lobby the one farthest from
   *  the other humans around the table, ties not right behind one: two humans
   *  at four seats sit human, bot, human, bot. Otherwise the first seat a bot
   *  plays - a bot's own or one given up for good (leftGame). */
  _seatForNewHuman() {
    if (this.phase !== 'lobby') return this.players.findIndex((pl) => pl.isBot || pl.leftGame);
    if (this.teamMode) return this._teamSeatForNewHuman();
    const n = this.players.length;
    const bots = this.players.map((pl, i) => (pl.isBot ? i : -1)).filter((i) => i !== -1);
    const humans = this.players.map((pl, i) => (pl.isBot ? -1 : i)).filter((i) => i !== -1);
    if (bots.length === 0) return -1;
    if (humans.length === 0) return bots[0];
    const since = (i) => Math.min(...humans.map((h) => (i - h + n) % n)); // seats after the last human
    const until = (i) => Math.min(...humans.map((h) => (h - i + n) % n)); // seats before the next one
    let best = bots[0];
    for (const b of bots) {
      const [gap, bestGap] = [Math.min(since(b), until(b)), Math.min(since(best), until(best))];
      if (gap > bestGap || (gap === bestGap && since(b) > since(best))) best = b;
    }
    return best;
  }

  // --- "2 gegen 2" (game/Teams.js) -------------------------------------------

  /** Team index (0 = A, 1 = B) of a seat index or player id; null outside team mode. */
  teamOf(seatOrId) {
    if (!this.teamMode) return null;
    const seat = typeof seatOrId === 'number' ? seatOrId : this.players.findIndex((p) => p.id === seatOrId);
    return seat >= 0 && seat < this.players.length ? Teams.teamOfSeat(seat) : null;
  }

  /** The partner's seat object; null outside team mode. */
  partnerOf(playerId) {
    if (!this.teamMode) return null;
    const seat = this.players.findIndex((p) => p.id === playerId);
    return seat >= 0 ? this.players[Teams.partnerSeat(seat)] || null : null;
  }

  /** [[ids of A], [ids of B]] in seat order; null outside team mode. */
  teams() {
    return this.teamMode ? Teams.teamsOf(this.players) : null;
  }

  /** The shared match totals [A, B]; null outside team mode. */
  teamTotals() {
    return this.teamMode ? Teams.teamSums(Teams.teamsOf(this.players), this.totals) : null;
  }

  /** "Team Löwen" or "Team Anna & Uwe" for the (German) log; the client translates the frame. */
  _teamLabel(team) {
    if (this.teamNames && this.teamNames[team]) return `Team ${this.teamNames[team]}`;
    const names = this.players.filter((_, i) => Teams.teamOfSeat(i) === team).map((p) => p.name);
    return `Team ${names.join(' & ')}`;
  }

  /** The match target: 1000, a team's shared total 2000 (ScoreBoard.gameEndThreshold). */
  targetScore() {
    return gameEndThreshold(this.teamMode);
  }

  /** Lobby, team mode: a human names their own team, cleaned like a player
   *  name (empty clears it). At most TEAM_NAME_CHANGES per team and window. */
  setTeamName(playerId, raw, now = Date.now()) {
    if (!this.teamMode) return { error: 'Teams gibt es nur bei „2 gegen 2“.' };
    if (this.phase !== 'lobby') return { error: 'Den Teamnamen könnt ihr nur vor Spielbeginn ändern.' };
    const seat = this.players.findIndex((pl) => pl.id === playerId && !pl.isBot);
    if (seat === -1) return { error: 'Du sitzt nicht an diesem Tisch.' };
    const team = Teams.teamOfSeat(seat);
    const name = sanitizeName(raw).trim() || null;
    if (name === this.teamNames[team]) return { ok: true };
    const recent = (this._teamNameChanges[team] || []).filter((t) => now - t < GameManager.TEAM_NAME_WINDOW_MS);
    if (recent.length >= GameManager.TEAM_NAME_CHANGES) return { error: 'Zu viele Namensänderungen - bitte kurz warten.' };
    this._teamNameChanges[team] = [...recent, now];
    this.teamNames[team] = name;
    this.broadcastState();
    return { ok: true };
  }

  /** Outside team mode there are no names; in the lobby a team without a human keeps none. */
  _pruneTeamNames() {
    if (!this.teamMode || !Array.isArray(this.teamNames)) {
      this.teamNames = [null, null];
      return;
    }
    if (this.phase !== 'lobby') return;
    for (const team of [0, 1]) {
      const human = this.players.some((pl, i) => !pl.isBot && !pl.leftGame && Teams.teamOfSeat(i) === team);
      if (!human) this.teamNames[team] = null;
    }
  }

  /** Lobby: the bot seat of the team with fewer humans (A on a tie), so two
   *  humans play against each other until one of them switches. */
  _teamSeatForNewHuman() {
    const humans = [0, 0];
    this.players.forEach((pl, i) => { if (!pl.isBot) humans[Teams.teamOfSeat(i)] += 1; });
    for (const team of humans[1] < humans[0] ? [1, 0] : [0, 1]) {
      const seat = this.players.findIndex((pl, i) => pl.isBot && Teams.teamOfSeat(i) === team);
      if (seat !== -1) return seat;
    }
    return -1;
  }

  /** Lobby (host; the server checks): "2 gegen 2" on or off. On: four seats,
   *  the humans spread over both teams, every bot on one level (fairness). */
  setTeamMode(on) {
    if (this.phase !== 'lobby') return { error: 'Den Spielmodus kannst du nur vor Spielbeginn ändern.' };
    if (this.isSoloMode()) return { error: '„2 gegen 2“ gibt es nur an freien Tischen.' };
    const want = !!on;
    if (want !== this.teamMode) {
      this.teamMode = want;
      if (want) {
        this.maxSeats = Teams.TEAM_SEATS;
        this.syncLobbyBots();
        this._balanceTeams();
        this.setAllBotsDifficulty(this._tableBotLevel());
      }
    }
    this.broadcastState();
    return { ok: true };
  }

  /** Moves humans (never the host) to bot seats of the other team until the
   *  teams differ by at most one human. */
  _balanceTeams() {
    for (let guard = 0; guard < Teams.TEAM_SEATS; guard++) {
      const humans = [0, 0];
      this.players.forEach((pl, i) => { if (!pl.isBot) humans[Teams.teamOfSeat(i)] += 1; });
      const big = humans[0] - humans[1] >= 2 ? 0 : humans[1] - humans[0] >= 2 ? 1 : -1;
      if (big === -1) return;
      const host = this.effectiveHostId();
      let from = -1;
      this.players.forEach((pl, i) => { if (!pl.isBot && pl.id !== host && Teams.teamOfSeat(i) === big) from = i; });
      const to = this.players.findIndex((pl, i) => pl.isBot && Teams.teamOfSeat(i) !== big);
      if (from === -1 || to === -1) return;
      this._swapSeats(from, to);
    }
  }

  _swapSeats(a, b) {
    this._keepDealer(() => { [this.players[a], this.players[b]] = [this.players[b], this.players[a]]; });
  }

  /** Lobby, team mode: a human moves to a bot seat of the other team. */
  switchTeam(playerId) {
    if (this.phase !== 'lobby') return { error: 'Das Team wechseln geht nur vor Spielbeginn.' };
    if (!this.teamMode) return { error: 'Teams gibt es nur bei „2 gegen 2“.' };
    const from = this.players.findIndex((pl) => pl.id === playerId && !pl.isBot);
    if (from === -1) return { error: 'Du sitzt nicht an diesem Tisch.' };
    const to = this.players.findIndex((pl, i) => pl.isBot && Teams.teamOfSeat(i) !== Teams.teamOfSeat(from));
    if (to === -1) return { error: 'Im anderen Team ist kein Platz frei.' };
    this._swapSeats(from, to);
    this.broadcastState();
    return { ok: true };
  }

  /** A human's lobby seat is freed (left, or never came back). Team mode puts
   *  a bot on that very seat, so nobody else changes team. */
  _vacateLobbySeat(playerId) {
    const idx = this.players.findIndex((pl) => pl.id === playerId);
    if (idx === -1) return;
    if (this.teamMode) {
      const bot = this._createBot();
      this._keepDealer(() => { this.players[idx] = bot; });
    } else {
      this._keepDealer(() => { this.players.splice(idx, 1); });
    }
    delete this.totals[playerId];
    if (this._lobbyReady) this._lobbyReady.delete(playerId);
    this.syncLobbyBots();
  }

  /** The effective organizer: the stored host if still present & connected,
   *  otherwise the first connected human (so a brief host disconnect does not
   *  lock the lobby, and the host reclaims on reconnect). */
  effectiveHostId() {
    const host = this.players.find((p) => p.id === this.hostId && !p.isBot && p.connected);
    if (host) return this.hostId;
    const firstConnected = this._connectedHumans()[0];
    return firstConnected ? firstConnected.id : this.hostId || null;
  }

  /** Only the organizer may change lobby settings. */
  isHost(playerId) {
    return !!playerId && playerId === this.effectiveHostId();
  }

  /**
   * A human leaves an unstarted lobby and returns to the main menu. Same
   * cleanup as the lobby disconnect timeout: seat freed, ready gate and
   * totals cleaned, bots re-synced. Host succession is automatic
   * (effectiveHostId picks the next human). Only allowed before the game
   * starts - mid-game there is the forfeit vote instead.
   */
  leaveLobby(playerId) {
    if (this.phase !== 'lobby') return { error: 'Verlassen geht nur in der Lobby - im Spiel: Haus oben links › „Spiel aufgeben“.' };
    const p = this.players.find((pl) => pl.id === playerId && !pl.isBot);
    if (!p) return { error: 'Du sitzt nicht an diesem Tisch.' };
    this._vacateLobbySeat(playerId);
    this.addLog(`${p.name} hat die Lobby verlassen.`);
    this.broadcastState();
    return { ok: true };
  }

  /**
   * One game at a time: a human gives up this table from the start screen to
   * start something else. Lobby: the seat is freed. Alone with bots: the match
   * ends unscored like the consensus forfeit. With other humans (connected or
   * not): a bot plays the seat to the end, the leaver can never reclaim it and
   * is not scored. Returns { outcome: 'lobby' | 'ended' | 'left' | 'none' }.
   */
  abandonSeat(playerId) {
    const p = this.players.find((pl) => pl.id === playerId && !pl.isBot);
    if (!p || p.leftGame) return { outcome: 'none' };
    if (this.phase === 'lobby') return this.leaveLobby(playerId).ok ? { outcome: 'lobby' } : { outcome: 'none' };
    // The daily challenge is one attempt per day and has its own resume path.
    if (this.challengeDate || !['playing', 'roundEnd', 'cutting'].includes(this.phase)) return { outcome: 'none' };
    const others = this.players.filter((pl) => pl.id !== playerId && !pl.isBot && !pl.leftGame);
    if (others.length === 0) {
      if (this.tutorialMode || this.towerStage) this._abandonSolo('left');
      else this._forfeitGame(`${p.name} hat aufgegeben - die Partie endet ohne Wertung.`);
      return { outcome: 'ended' };
    }
    p.leftGame = true;
    p.connected = false;
    delete p.disconnectedAt; // no grace window: the bot plays this seat right away
    // The stand-in plays at the table's level, not as the Zen fallback.
    p.botDifficulty = this._tableBotLevel();
    if (this._takeoverTimers) {
      clearTimeout(this._takeoverTimers.get(playerId));
      this._takeoverTimers.delete(playerId);
    }
    for (const votes of [this._pauseVotes, this._forfeitVotes, this._nextRoundReady]) {
      if (votes) votes.delete(playerId);
    }
    this.addLog(`${p.name} hat das Spiel verlassen - ein Bot spielt weiter.`);
    if (this.phase === 'cutting' && playerId === this.cutterId) this._autoCut('Spieler hat das Spiel verlassen');
    this._evaluatePauseVotes();
    this._evaluateForfeitVotes();
    if (this.phase === 'roundEnd') this._maybeStartNextRound();
    if (this.phase === 'playing') this.maybeRunBotTurn();
    this.broadcastState();
    return { outcome: 'left' };
  }

  /** The level most bots at this table play (ties: the table default). */
  _tableBotLevel() {
    const counts = {};
    for (const pl of this.players) if (pl.isBot && pl.botDifficulty) counts[pl.botDifficulty] = (counts[pl.botDifficulty] || 0) + 1;
    let best = this.defaultBotDifficulty || 'medium';
    for (const [level, n] of Object.entries(counts)) if (n > (counts[best] || 0)) best = level;
    return best;
  }

  /** What the start screen needs about this device's seat: no cards, no ids. */
  seatStatus(playerId) {
    const p = this.players.find((pl) => pl.id === playerId && !pl.isBot);
    if (!p) return null;
    return {
      phase: this.phase,
      round: this.roundNumber || 0,
      score: (this.totals && this.totals[playerId]) || 0,
      // Team mode: the shared total is the one that decides.
      teamScore: this.teamMode ? this.teamTotals()[this.teamOf(playerId)] : undefined,
      left: !!p.leftGame,
      alone: !this.players.some((pl) => pl.id !== playerId && !pl.isBot && !pl.leftGame),
      tutorial: !!this.tutorialMode,
      tower: this.towerStage || null,
      towerMonth: this.towerMonth || null,
    };
  }

  markDisconnected(id) {
    const p = this.players.find((pl) => pl.id === id);
    if (p && p.leftGame) return; // a bot owns that seat for good
    if (p) {
      p.connected = false;
      // Grace starts BEFORE the vote re-checks below: within it the seat still blocks.
      p.disconnectedAt = Date.now();
      // Der Abheber ist weg -> automatisch abheben, damit die Runde für den
      // Rest des Tisches sofort weitergeht (nicht erst nach dem Timeout).
      if (this.phase === 'cutting' && id === this.cutterId) {
        this._autoCut('Spieler getrennt');
      }
      // In der Lobby zaehlt nur aktives Bereitmelden: Wer sich (durch
      // Minimieren) trennt, verliert seine Bereitschaft und muss nach der
      // Rueckkehr erneut druecken.
      if (this.phase === 'lobby' && this._lobbyReady) this._lobbyReady.delete(id);
      if (this._pauseVotes) {
        this._pauseVotes.delete(id);
        this._evaluatePauseVotes(); // connected-human set changed -> re-check
      }
      if (this._forfeitVotes) {
        this._forfeitVotes.delete(id);
        this._evaluateForfeitVotes(); // connected-human set changed -> re-check
      }
      // GRACE PERIOD before a bot takes over: in hosted mode a player who
      // briefly switches apps (message, call) loses the websocket - the
      // old instant takeover meant a bot happily played (and sometimes
      // finished) their round in the meantime. The table now waits a bit;
      // reconnecting cancels the takeover.
      this._scheduleTakeover(id);
      if (this.phase === 'playing' && this.currentPlayer()?.id === id) {
        this.addLog(`${p.name} ist getrennt - kehrt ${p.name} nicht zurück, übernimmt gleich ein Bot.`);
        this.broadcastState();
      }
    }
  }

  _scheduleTakeover(id) {
    if (!this._takeoverTimers) this._takeoverTimers = new Map();
    clearTimeout(this._takeoverTimers.get(id));

    const solo = this.players.find((pl) => pl.id === id);
    if (this.isSoloMode() && solo && !solo.isBot) {
      // Daily challenge: any disconnect (app minimised, tab closed) keeps the
      // game open until the challenge day ends (German midnight, when the deck
      // changes anyway) - players want to come back later that day. The
      // tutorial and the Kartenhaus keep the short windows: 90s, or 20 min after
      // an explicit pause (otherwise the short clock would abandon a paused game).
      const graceMs = this.challengeDate
        ? Math.max(GameManager.SOLO_GRACE_MS, dayEnd(this.challengeDate) - Date.now())
        : this.paused ? GameManager.SOLO_PAUSED_GRACE_MS : GameManager.SOLO_GRACE_MS;
      this.soloPausedUntil = Date.now() + graceMs;
      if (graceMs >= 60 * 60 * 1000) {
        this.addLog('Pausiert - die Tages-Challenge wartet bis Mitternacht auf dich.');
      } else if (graceMs >= 2 * 60 * 1000) {
        this.addLog(`Pausiert - das Spiel wartet ${Math.round(graceMs / 60000)} Minuten auf dich.`);
      } else {
        this.addLog('Pausiert - das Spiel wartet 90 Sekunden auf dich.');
      }
      this.broadcastState();
      const timer = setTimeout(() => {
        this._takeoverTimers.delete(id);
        const p = this.players.find((pl) => pl.id === id);
        if (!p || p.connected) return; // rechtzeitig zurueck
        this._abandonSolo('timeout');
      }, graceMs);
      if (timer.unref) timer.unref();
      this._takeoverTimers.set(id, timer);
      return;
    }

    // unref'd like every game timer: a live server is kept alive by its
    // HTTP listener anyway, and a bare GameManager (tests, sim scripts)
    // must not hang its process until the 75s grace runs out.
    const takeoverTimer = setTimeout(() => {
      this._takeoverTimers.delete(id);
      const p = this.players.find((pl) => pl.id === id);
      if (!p || p.connected) return; // came back in time
      // A timer can fire a millisecond before Date.now() agrees; isBotControlled reads the
      // clock, so pin the grace as over or the gates below would still wait for this seat.
      if (p.disconnectedAt) p.disconnectedAt = Math.min(p.disconnectedAt, Date.now() - GameManager.TAKEOVER_GRACE_MS);
      if (this.phase === 'lobby') {
        // Lobby: a human who never came back gives up their seat (a bot
        // takes it), so the ready gate isn't blocked indefinitely.
        if (!p.isBot) {
          this._vacateLobbySeat(id);
          this.broadcastState();
        }
        return;
      }
      // Grace over: this seat no longer blocks the ready, pause and forfeit gates.
      this._evaluatePauseVotes();
      this._evaluateForfeitVotes();
      if (this.phase === 'roundEnd') this._maybeStartNextRound();
      this.broadcastState(); // chip now shows 'bot takes over'
      if (this.phase === 'playing' && this.currentPlayer()?.id === id) {
        this.maybeRunBotTurn();
      }
    }, GameManager.TAKEOVER_GRACE_MS);
    if (takeoverTimer.unref) takeoverTimer.unref();
    this._takeoverTimers.set(id, takeoverTimer);
  }

  fillWithBots() {
    // Menschliche Namen statt 'Bot 1/2/3' - fuehlt sich am Tisch lebendiger
    // an. Das 🤖-Symbol am Gegner-Chip kennzeichnet Bots weiterhin klar.
    const taken = new Set(this.players.map((p) => p.name.toLowerCase()));
    const free = BOT_NAMES.filter((n) => !taken.has(n.toLowerCase()));
    // Zufaellige Auswahl ohne Duplikate; Fallback auf 'Bot N', falls jemand
    // tatsaechlich alle 16 Namen als Spieler belegt hat.
    for (let i = free.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [free[i], free[j]] = [free[j], free[i]];
    }
    let botIndex = 1;
    while (this.players.length < this.maxSeats) {
      while (this.players.some((p) => p.id === `bot-${botIndex}`)) botIndex += 1;
      const id = `bot-${botIndex}`;
      const name = free.pop() || `Bot ${botIndex}`;
      this.players.push({
        id, name, isBot: true, hand: [], connected: true, laidOutCards: [],
        botDifficulty: this.defaultBotDifficulty || 'medium', // per-bot; adjustable in the lobby
      });
      this.totals[id] = this.totals[id] || 0;
      botIndex += 1;
    }
  }

  /** Team mode: one new bot for a seat that must stay where it is (lobby leave,
   *  a leaver at the rematch). Not seated yet. */
  _createBot() {
    const taken = new Set(this.players.map((p) => p.name.toLowerCase()));
    const free = BOT_NAMES.filter((n) => !taken.has(n.toLowerCase()));
    let botIndex = 1;
    while (this.players.some((p) => p.id === `bot-${botIndex}`)) botIndex += 1;
    const id = `bot-${botIndex}`;
    this.totals[id] = this.totals[id] || 0;
    return {
      id, name: free.length ? free[Math.floor(Math.random() * free.length)] : `Bot ${botIndex}`,
      isBot: true, hand: [], connected: true, laidOutCards: [], botDifficulty: this.defaultBotDifficulty || 'medium',
    };
  }

  /** Lobby only: keep the table topped up to maxSeats with bots so empty seats
   *  are visible and sortable, and trim surplus bots when maxSeats shrinks.
   *  Humans and the existing seat order are preserved (bots trimmed from the
   *  end). Joining humans replace a bot in place (see addOrReconnectPlayer). */
  syncLobbyBots() {
    if (this.phase !== 'lobby') return;
    // Trim surplus bots from the end first (e.g. after lowering maxSeats).
    this._keepDealer(() => {
      while (this.players.length > this.maxSeats) {
        const idx = [...this.players].map((p, i) => [p, i]).reverse().find(([p]) => p.isBot)?.[1];
        if (idx === undefined) break; // only humans left - nothing to trim
        const [removed] = this.players.splice(idx, 1);
        if (removed) delete this.totals[removed.id];
      }
    });
    this.fillWithBots();
  }

  /**
   * Legt fest, wie viele Plätze der Tisch insgesamt hat (2-4). Davon
   * abhängig ist auch die Anzahl der Bots, die fillWithBots() zum Auffüllen
   * erzeugt. Nur in der Lobby änderbar, und nicht kleiner als die Anzahl
   * bereits beigetretener echter Spieler.
   */
  setMaxSeats(count) {
    if (this.phase !== 'lobby') {
      return { error: 'Die Spieleranzahl kann nur vor Rundenbeginn geändert werden.' };
    }
    const n = Math.round(Number(count));
    if (!Number.isFinite(n) || n < MIN_SEATS || n > MAX_SEATS_LIMIT) {
      return { error: `Die Spieleranzahl muss zwischen ${MIN_SEATS} und ${MAX_SEATS_LIMIT} liegen.` };
    }
    if (this.teamMode && n !== Teams.TEAM_SEATS) {
      return { error: '„2 gegen 2“ braucht genau vier Plätze.' };
    }
    const humanCount = this.players.filter((pl) => !pl.isBot).length;
    if (n < humanCount) {
      return { error: `Es sind bereits ${humanCount} Spieler beigetreten - die Anzahl kann nicht kleiner gewählt werden.` };
    }
    this.maxSeats = n;
    this.syncLobbyBots(); // Bots an neue Platzzahl anpassen (auffüllen/kürzen)
    this.broadcastState();
    return { ok: true };
  }

  setHouseRules(partial = {}, { system = false } = {}) {
    // Tages-Challenge: Auch Hausregeln (Zug-Timer, Schwellen-Modus, Hand-aus-
    // Verdopplung) beeinflussen Punkte und Tempo - für eine vergleichbare
    // Bestenliste sind sie eingefroren. Nur das serverseitige Setup (system)
    // darf sie beim Erstellen der Challenge-Partie setzen.
    if (this.challengeDate && !system) {
      return { error: 'In der Tages-Challenge sind die Regeln fest - sonst wäre die Bestenliste nicht vergleichbar.' };
    }
    if (this.towerStage && !system) return { error: TOWER_FIXED_ERROR };
    // Nur bekannte Regeln übernehmen (Client-Eingaben nie blind spreaden).
    const clean = {};
    if (typeof partial.handAusDoubles === 'boolean') clean.handAusDoubles = partial.handAusDoubles;
    if (typeof partial.strictThreshold === 'boolean') clean.strictThreshold = partial.strictThreshold;
    if ([0, 30, 60, 90].includes(Number(partial.turnTimerSeconds))) clean.turnTimerSeconds = Number(partial.turnTimerSeconds);
    // Pure pacing, no effect on play: how long a bot "thinks" per turn.
    if (typeof partial.botPace === 'string' && Object.hasOwn(BOT_PACE_FACTOR, partial.botPace)) clean.botPace = partial.botPace;
    this.houseRules = {
      ...DEFAULT_HOUSE_RULES,
      ...this.houseRules,
      ...clean,
    };
    // Bot difficulty is NOT a house rule - it is set PER BOT via
    // setBotDifficulty / setAllBotsDifficulty (lobby), defaulting to Mittel.
  }

  /**
   * Legt die Sitz-/Zugreihenfolge der aktuellen Spieler frei fest. Nur in der
   * Lobby möglich (vor dem ersten Rundenstart). orderedIds muss exakt die
   * Menge der aktuell vorhandenen Spieler-IDs enthalten (Menschen + ggf.
   * bereits aufgefüllte Bots).
   */
  reorderPlayers(orderedIds) {
    if (this.phase !== 'lobby') {
      return { error: 'Die Sitzordnung kann nur vor Rundenbeginn geändert werden.' };
    }
    if (!Array.isArray(orderedIds) || orderedIds.length !== this.players.length) {
      return { error: 'Die neue Reihenfolge muss alle aktuellen Plätze enthalten.' };
    }
    const byId = new Map(this.players.map((p) => [p.id, p]));
    const reordered = [];
    for (const id of orderedIds) {
      const p = byId.get(id);
      if (!p) return { error: `Unbekannte Spieler-ID in der Sitzordnung: ${id}` };
      reordered.push(p);
    }
    this._keepDealer(() => { this.players = reordered; });
    this.broadcastState();
    return { ok: true };
  }

  /**
   * Bestimmt explizit, wer in der nächsten Runde Geber ist (statt der
   * automatischen Rotation ab Platz 0). Wirkt sich erst auf den nächsten
   * Aufruf von startNewRound() aus.
   */
  /** Lobby seat changes keep the dealer the same PERSON (e.g. the rematch
   *  winner); if they left, the deal falls back to seat 0. */
  _keepDealer(mutate) {
    const dealerId = this.players[this.dealerIndex]?.id;
    mutate();
    const idx = this.players.findIndex((p) => p.id === dealerId);
    if (idx >= 0) {
      this.dealerIndex = idx;
    } else {
      this.dealerIndex = 0;
      this.explicitDealerSet = false;
    }
  }

  setExplicitDealer(playerId) {
    const idx = this.players.findIndex((p) => p.id === playerId);
    if (idx === -1) return { error: 'Spieler nicht gefunden.' };
    this.dealerIndex = idx;
    this.explicitDealerSet = true;
    this.broadcastState();
    return { ok: true };
  }


  // --- Rundenstart ---------------------------------------------------------

  /** Change a single bot's difficulty mid-game (any human at the table may;
   *  the log entry keeps it transparent). The lobby house rule stays the
   *  default for bots created later (e.g. after a rematch). */
  /**
   * Setzt die Stufe ALLER Bots - nur fuer das serverseitige Setup gedacht
   * (Challenge, Tutorial), daher ohne Anfragenden und ohne Challenge-Sperre.
   *
   * Hintergrund: Die Bot-Stufe ist KEINE Hausregel. setHouseRules verwirft
   * unbekannte Schluessel stillschweigend, deshalb blieb ein
   * `setHouseRules({ botDifficulty: 'medium' })` folgenlos und die Bots
   * spielten weiter auf Zen, obwohl Erklaerfenster und Changelog "mittlere
   * Bots" versprachen (Spieler-Report).
   */
  setAllBotsDifficulty(difficulty) {
    if (!Bot.BOT_LEVELS.includes(difficulty)) return { error: 'Unbekannte Schwierigkeit.' };
    // Team mode: a seat given up mid-game is a bot too - one level for every bot (fairness).
    for (const p of this.players) if (p.isBot || (this.teamMode && p.leftGame)) p.botDifficulty = difficulty;
    // Auch fuer spaeter aufgefuellte Bots merken: fillWithBots kann NACH
    // diesem Aufruf laufen (so macht es der Server beim Challenge-Start).
    this.defaultBotDifficulty = difficulty;
    return { ok: true };
  }

  /** The tutorial table (server and flow test share it): no turn timer, slow
   *  medium bots (easy rolls dice - not reproducible), the learner moves first. */
  startTutorialRound() {
    this.setHouseRules({ turnTimerSeconds: 0, botPace: 'slow' }, { system: true });
    this.setAllBotsDifficulty('medium');
    this.fillWithBots();
    const last = this.players[this.players.length - 1];
    if (last) this.setExplicitDealer(last.id); // seat 0 sits left of the dealer
    this.attemptId = crypto.randomUUID();
    // shown/done: first time per lesson (ms); last: the lesson shown last; errors: refusals per open lesson.
    this.tutorialTrack = { version: TUTORIAL_VERSION, shown: {}, done: {}, last: null, errors: {}, refusals: 0, msgs: 0 };
    this.startNewRound();
  }

  /** The client's lesson progress (`tutorialStep`): its own progress only, checked
   *  against the known lessons, deduplicated and capped; 'off' (hints switched off)
   *  ends the attempt as skipped. Anything else is ignored without an answer. */
  tutorialStep(playerId, step, status, now = Date.now()) {
    const t = this.tutorialTrack;
    const seat = this.players.find((p) => p.id === playerId && !p.isBot && !p.leftGame);
    if (!t || !seat || !this.tutorialMode || this.attemptOver || this.roundNumber !== 1) return { ignored: true };
    if (!['cutting', 'playing', 'roundEnd'].includes(this.phase) || (t.msgs += 1) > TUTORIAL_MSG_CAP) return { ignored: true };
    if (status === 'off') {
      this._endAttempt('abandoned', 'skipped');
      return { ok: true };
    }
    if (!isTutorialStep(step) || (status !== 'shown' && status !== 'done')) return { ignored: true };
    if (status === 'shown') {
      if (!t.shown[step]) t.shown[step] = now;
      t.last = step;
    } else if (!t.done[step]) {
      t.done[step] = now;
    }
    return { ok: true };
  }

  /** A refused move at the tutorial table counts for the lesson still open. */
  noteTutorialRefusal(playerId) {
    const t = this.tutorialTrack;
    if (!t || this.attemptOver || this.roundNumber !== 1 || !this.players.some((p) => p.id === playerId && !p.isBot)) return;
    t.refusals += 1;
    if (t.last && !t.done[t.last]) t.errors[t.last] = (t.errors[t.last] || 0) + 1;
  }

  /** A Kartenhaus floor (server and tests share it): the floor's bots in seat
   *  order after the human, as calibrated in BotTower.js, the human moves first;
   *  floors 11-20 add their modifiers against the human seat. */
  startTowerRound() {
    const cfg = BotTower.stageConfig(this.towerStage, this.towerMonth);
    if (!cfg || this.phase !== 'lobby') return { error: 'Diese Etage lässt sich nicht starten.' };
    this.setHouseRules({ turnTimerSeconds: 0 }, { system: true });
    this.maxSeats = cfg.bots.length + 1;
    this.syncLobbyBots();
    this.players.sort((a, b) => Number(a.isBot) - Number(b.isBot));
    this.players.filter((p) => p.isBot).forEach((b, i) => { b.botDifficulty = cfg.bots[i]; });
    this.setExplicitDealer(this.players[this.players.length - 1].id);
    if (cfg.boss) {
      this.bossFight = BossFight.start(cfg.boss);
      const seat = this.players.find((p) => p.isBot);
      if (seat && cfg.boss.name) seat.name = cfg.boss.name; // after the name draw: the deal's random stream stays
      this.addLog(`Kartenhaus, Etage ${cfg.stage}: Boss-Kampf. Was du auslegst, kostet den Boss Leben - was er auslegt, kostet dich Leben.`);
    } else {
      this.addLog(cfg.handicap
        ? `Kartenhaus, Etage ${cfg.stage}: Hol in dieser Runde mehr Punkte als jeder Bot - die Bots bekommen ${cfg.handicap} Punkte Vorgabe.`
        : `Kartenhaus, Etage ${cfg.stage}: Hol in dieser Runde mehr Punkte als jeder Bot.`);
    }
    this.attemptId = crypto.randomUUID();
    this.startNewRound();
    const human = this.players.find((p) => !p.isBot);
    if (BotTower.hasMod(cfg, 'queen') && human) this._towerDealQueen(human);
    if (BotTower.hasMod(cfg, 'queen')) this.addLog('Risiko: Du startest mit der Pik Dame auf der Hand – ausgelegt +100, auf der Hand −100.');
    if (BotTower.hasMod(cfg, 'noDiscard')) this.addLog('Erschwernis: Du darfst die Ablage nicht aufnehmen.');
    if (BotTower.hasMod(cfg, 'goOut')) this.addLog('Erschwernis: Sterne gibt es nur, wenn du selbst ausmachst.');
    this.broadcastState();
    return { ok: true };
  }

  /** Tower modifier "queen": a Queen of Spades into the human's hand, swapped
   *  1:1 with the human's last plain card (the deck stays complete, the deal fixed). */
  _towerDealQueen(human) {
    if (human.hand.some((c) => isPikDame(c))) return;
    const h = human.hand.map((c) => !c.isJoker).lastIndexOf(true);
    if (h < 0) return;
    const piles = [this.drawPile, ...this.players.filter((p) => p !== human).map((p) => p.hand), this.discardPile];
    for (const pile of piles) {
      const i = pile.findIndex((c) => isPikDame(c));
      if (i < 0) continue;
      [pile[i], human.hand[h]] = [human.hand[h], pile[i]];
      return;
    }
  }

  /** The boss of this floor (BossFight.BOSSES), or null. */
  _boss() {
    const cfg = this.towerStage ? BotTower.stageConfig(this.towerStage, this.towerMonth) : null;
    return (cfg && cfg.boss) || null;
  }

  /**
   * Boss floor: what `player` laid this turn hits the other side. Read as a difference of
   * what lies on the table (an undo inside the turn cannot count twice). True: the fight is over.
   */
  _bossTurnEnd(player) {
    const fight = this.bossFight;
    const boss = this._boss();
    if (!fight || !boss || fight.over) return false;
    if (!fight.seen || fight.seen.round !== this.roundNumber) fight.seen = { round: this.roundNumber };
    const before = fight.seen[player.id] || { laid: 0, melds: 0, queens: 0 };
    const now = {
      laid: sumValues(player.laidOutCards),
      melds: this.tableMelds.filter((m) => m.ownerId === player.id).length,
      queens: player.laidOutCards.filter((c) => isPikDame(c)).length,
    };
    fight.seen[player.id] = now;
    const turn = {
      points: now.laid - before.laid,
      newMelds: Math.max(0, now.melds - before.melds),
      queensLaid: Math.max(0, now.queens - before.queens),
      holdsQueen: player.hand.some((c) => isPikDame(c)),
    };
    if (player.isBot) BossFight.bossTurn(fight, boss, turn);
    else BossFight.playerTurn(fight, boss, turn);
    return fight.over;
  }

  /** Tower modifier "noDiscard": the human seat never takes the discard pile. */
  _discardBlockedFor(player) {
    return !!(this.towerStage && player && !player.isBot
      && BotTower.hasMod(BotTower.stageConfig(this.towerStage, this.towerMonth), 'noDiscard'));
  }

  /** Lobby control "Bot-Stärke": one level for every bot (the server checks the host). */
  setAllBotsDifficultyBy(requesterId, difficulty) {
    if (this.challengeDate) {
      return { error: 'In der Tages-Challenge ist die Bot-Stärke fest - sonst wäre die Bestenliste nicht vergleichbar.' };
    }
    if (this.towerStage) return { error: TOWER_FIXED_ERROR };
    if (!this.players.some((p) => p.id === requesterId && !p.isBot)) return { error: 'Nur Spieler am Tisch können das ändern.' };
    const r = this.setAllBotsDifficulty(difficulty);
    if (r.error) return r;
    this.broadcastState();
    return { ok: true };
  }

  setBotDifficulty(requesterId, botId, difficulty) {
    // Daily challenge: the leaderboard only works if everyone faces the same bots.
    if (this.challengeDate) {
      return { error: 'In der Tages-Challenge ist die Bot-Stärke fest - sonst wäre die Bestenliste nicht vergleichbar.' };
    }
    if (this.towerStage) return { error: TOWER_FIXED_ERROR };
    // Fairness: one team must not get the stronger bot.
    if (this.teamMode) return { error: 'Bei „2 gegen 2“ spielen alle Bots auf derselben Stufe - stell die Bot-Stärke für alle ein.' };
    // Same names as every client control (one vocabulary for the levels).
    const LABELS = { easy: 'Leicht', medium: 'Mittel', hard: 'Schwer', zen: 'Zen' };
    if (!LABELS[difficulty]) return { error: 'Unbekannte Schwierigkeit.' };
    const requester = this.players.find((p) => p.id === requesterId && !p.isBot);
    if (!requester) return { error: 'Nur Spieler am Tisch können das ändern.' };
    const bot = this.players.find((p) => p.id === botId && p.isBot);
    if (!bot) return { error: 'Diesen Bot gibt es nicht.' };
    if (bot.botDifficulty === difficulty) return { ok: true };
    bot.botDifficulty = difficulty;
    this.addLog(`${requester.name} stellt ${bot.name} auf ${LABELS[difficulty]}.`);
    this.broadcastState();
    return { ok: true };
  }

  /** Round-end ready check: the next round only starts once every human in
   *  `_consentHumans()` confirmed - minimising the app is no consent. */
  markNextRoundReady(playerId) {
    if (this.phase !== 'roundEnd') return { error: 'Gerade läuft keine Rundenauswertung.' };
    if (!this._nextRoundReady) this._nextRoundReady = new Set();
    this._nextRoundReady.add(playerId);
    this._maybeStartNextRound();
    // broadcastState (per-player states) - NOT this.broadcast(), which is
    // the low-level (playerId, message) hook and would send nothing here.
    this.broadcastState();
    return { ok: true };
  }

  _maybeStartNextRound() {
    if (this.phase !== 'roundEnd' || !this._nextRoundReady) return;
    // Nobody at the table any more: wait for whoever comes back first.
    if (this._connectedHumans().length === 0) return;
    const waitingFor = this._consentHumans().filter((p) => !this._nextRoundReady.has(p.id));
    if (waitingFor.length === 0) this.startNewRound();
  }

  startNewRound() {
    this._nextRoundReady = new Set();
    this._lobbyReady = new Set();
    this._forfeitVotes = new Set();
    this._undoStack = [];
    this.publicKnownHands = {};
    this.declinedByPlayer = {};
    this.tableMelds = [];
    this.retiredJokers = [];
    this.lastRoundBets = [];
    this.roundNumber += 1;
    if (this.roundNumber === 1) this.gameStartedAt = Date.now();

    // Der Geber rotiert jede Runde reihum, beginnend beim explizit gewählten
    // (oder sonst Platz 0). WICHTIG: Rotation VOR dem Abheben, damit der
    // richtige Spieler (rechts vom aktuellen Geber) abhebt.
    if (this.roundNumber > 1 && this.players.length > 0) {
      this.dealerIndex = (this.dealerIndex + 1) % this.players.length;
    }

    // Daily challenge: identical decks for everyone. Round number goes
    // into the seed so every round differs but stays deterministic.
    const roundSeed =
      typeof this.deckSeed === 'number' ? (this.deckSeed + this.roundNumber * 7919) >>> 0 : undefined;
    let deck = shuffle(createDeck(), roundSeed);
    const playerIds = this.players.map((p) => p.id);

    // --- Abheben (Glücksgriff) ---
    // Der Geber mischt, der Spieler zu seiner RECHTEN hebt ab (= der Spieler
    // VOR ihm in der Sitzreihenfolge, da diese im Uhrzeigersinn läuft).
    // Findet er dabei Pik Dame oder Joker, wandern diese Karten sofort auf
    // seine Hand - beim Verteilen wird er dafür entsprechend oft übersprungen,
    // sodass am Ende alle exakt 15 Karten haben.
    //
    // Ist der Abheber ein VERBUNDENER MENSCH, wird das Abheben zum echten,
    // interaktiven Schritt: Phase 'cutting', der Spieler wählt die Stelle
    // selbst (mit Timeout, damit niemand den Tisch blockiert). Bots heben
    // sofort automatisch ab - dadurch bleiben Selbstspiel-Simulationen und
    // das RL-Training (alle Sitze sind Bots) exakt so synchron wie bisher.
    // Die Tages-Challenge bleibt IMMER automatisch und geseedet: Ein frei
    // gewählter Schnittpunkt würde die weltweit identischen Decks
    // auseinanderlaufen lassen.
    const cutter = this.players.length >= 2
      ? this.players[(this.dealerIndex - 1 + this.players.length) % this.players.length]
      : null;
    const seededRound = typeof roundSeed === 'number';

    if (cutter && !seededRound && !cutter.isBot && cutter.connected && !this.isBotControlled(cutter)) {
      this.phase = 'cutting';
      this.cutterId = cutter.id;
      this._pendingDeck = deck; // server-only; publicState is an allowlist and never exposes it
      this.cutDeadline = Date.now() + CUT_TIMEOUT_MS;
      clearTimeout(this._cutTimer);
      this._cutTimer = setTimeout(() => this._autoCut('Zeit abgelaufen'), CUT_TIMEOUT_MS);
      if (this._cutTimer.unref) this._cutTimer.unref();
      this.addLog(`Runde ${this.roundNumber}: ${cutter.name} hebt ab …`);
      this.broadcastState();
      return;
    }

    // Automatischer Schnitt (Bot-Abheber, getrennter Mensch, Challenge, <2 Spieler).
    // Daily challenge: the CUT must be seeded too, or it silently reshuffles
    // part of the deterministic deck (found via a flaky determinism test -
    // everyone got slightly different hands!).
    const cutRnd = seededRound ? seededRandom((roundSeed ^ 0x5f3759df) >>> 0) : Math.random;
    const autoIndex = cutter ? this._cutIndexFromFraction(deck.length, cutRnd()) : -1;
    this._completeRoundStart(deck, autoIndex);
  }

  /**
   * Solo-Spiel abbrechen: keine Wertung, keine Statistik, keine Bestenliste,
   * nicht wiederaufnehmbar. Bewusst KEIN finishRound/gameOver - genau daran
   * haengen Wertung und Speicherung.
   */
  _abandonSolo(reason = 'timeout') {
    if (this.abandoned) return;
    // A finished game left behind is no abandoned attempt.
    if (this.phase !== 'gameOver') this._endAttempt('abandoned', reason);
    this.abandoned = true;
    this.soloPausedUntil = null;
    this.phase = 'abandoned';
    this.addLog('Nicht zurückgekehrt - das Spiel wurde ohne Wertung abgebrochen.');
    this.broadcastState();
    if (this.onAbandon) {
      try { this.onAbandon(); } catch (e) { /* Aufraeumen darf nie werfen */ }
    }
  }

  /** The end of a solo attempt, reported once and only after its first deal.
   *  A failing hook (it writes to the database) never touches the game. */
  _endAttempt(outcome, reason = null) {
    if (this.attemptOver || !this.isSoloMode() || !this.roundNumber) return;
    this.attemptOver = true;
    if (!this.onAttemptEnd) return;
    try { this.onAttemptEnd({ outcome, reason }); } catch (e) { /* logging only */ }
  }

  /** The table goes away (cleanup) while its solo attempt is still open. */
  abandonAttempt(reason) {
    if (this.phase === 'gameOver' || this.phase === 'abandoned') return;
    this._endAttempt('abandoned', reason);
  }

  /** Erlaubter Abhebe-Bereich (symmetrisch von den Rändern geklemmt). */
  _cutBounds(deckLen) {
    // Cutting only picks the dealing start - the lifted packet returns to the
    // draw pile, so (almost) any depth is fine. Clamped away from the very
    // edges: cutting the outermost cards would not be a cut at all.
    const lo = 10;
    const hi = Math.max(lo, deckLen - 10);
    return { lo, hi };
  }

  _cutIndexFromFraction(deckLen, fraction) {
    const { lo, hi } = this._cutBounds(deckLen);
    return lo + Math.floor(Math.min(0.999999, Math.max(0, fraction)) * (hi - lo + 1));
  }

  /**
   * Der Spieler, der mit Abheben dran ist, wählt die Stelle (0 = ganz oben,
   * 1 = ganz unten), geklemmt auf den erlaubten Bereich (_cutBounds).
   */
  performCut(playerId, position) {
    if (this.phase !== 'cutting') return { error: 'Gerade wird nicht abgehoben.' };
    if (playerId !== this.cutterId) return { error: 'Du bist nicht mit Abheben dran.' };
    const f = Number(position);
    if (!Number.isFinite(f) || f < 0 || f > 1) return { error: 'Ungültige Abhebe-Position.' };
    const deck = this._pendingDeck;
    if (!deck) return { error: 'Kein Deck zum Abheben.' };
    const cutIndex = this._cutIndexFromFraction(deck.length, f);
    const cutterName = (this.players.find((p) => p.id === playerId) || {}).name || '?';
    this.addLog(`${cutterName} hebt ab.`);
    this._completeRoundStart(deck, cutIndex);
    return { ok: true };
  }

  /** Abheben ohne Spieler-Eingabe (Timeout, Disconnect, Restore). */
  _autoCut(reason) {
    if (this.phase !== 'cutting' || !this._pendingDeck) return;
    const deck = this._pendingDeck;
    const cutIndex = this._cutIndexFromFraction(deck.length, Math.random());
    if (reason) this.addLog(`Automatisch abgehoben (${reason}).`);
    this._completeRoundStart(deck, cutIndex);
  }

  /** Rundenstart ab dem Schnitt: Glücksgriff anwenden, verteilen, losspielen. */
  _completeRoundStart(deck, cutIndex) {
    clearTimeout(this._cutTimer);
    this._cutTimer = null;
    this._pendingDeck = null;
    this.cutterId = null;
    this.cutDeadline = null;

    const playerIds = this.players.map((p) => p.id);
    const skips = {};
    let luckyCards = [];
    let cutter = null;
    this.lastCutReveal = null;
    if (this.players.length >= 2 && cutIndex >= 0) {
      cutter = this.players[(this.dealerIndex - 1 + this.players.length) % this.players.length];
      const cut = performLuckyCut(deck, cutIndex);
      luckyCards = cut.luckyCards;
      deck = cut.remaining;
      if (luckyCards.length > 0) {
        skips[cutter.id] = luckyCards.length;
      }
      // What the cut revealed. Raw data - publicState() builds a PER-VIEWER
      // slice: lucky cards are public (they enter the cutter's hand and the
      // log announces them anyway), while an ordinary revealed card is shown
      // to the CUTTER ONLY - just like peeking at the cut in a physical game;
      // it stays face-down in the deck for everyone else. Display-only: the
      // StateEncoder does not read it, so bots/RL are blind to it.
      this.lastCutReveal = {
        round: this.roundNumber,
        cutterId: cutter.id,
        luckyCards,
        stopper: cut.stopper || null,
      };
    }

    const { hands, drawPile, discardPile } = dealCards(deck, playerIds, { skips });

    for (const p of this.players) {
      p.hand = hands[p.id];
      p.laidOutCards = [];
      p._everLaidThisRound = false;
      p._laidAtTurnStart = false; // for the scoring at round end
      p._bigPileTake = false; // badge fact: picked up a 10+ card pile this round
      // Badge counters of the round: own turns begun, pile takes, joker swaps.
      p._turns = 0;
      p._pileTakes = 0;
      p._jokerSwaps = 0;
      p.bet = null;
      p.betClosed = false;
    }
    if (cutter && luckyCards.length > 0) {
      cutter.hand.push(...luckyCards);
      // Ein menschlicher Glücksgriff lässt den Tisch staunen - selten genug,
      // um besonders zu bleiben (Bots feiern ihre eigenen Griffe nicht).
      if (!cutter.isBot) this.botsReact(cutter.id, '😱', 0.5, { force: true, fast: true });
    }
    this.drawPile = drawPile;
    this.discardPile = discardPile;
    this.currentPlayerIndex = this.players.length > 0 ? (this.dealerIndex + 1) % this.players.length : 0;
    this.turnPhase = 'draw';
    {
      const np = this.currentPlayer();
      if (np) { np._laidAtTurnStart = !!np._everLaidThisRound; np._turns = (np._turns || 0) + 1; }
    }
    this.turnIndexInRound = 0;
    this.mustLayOffCardId = null;
    this.pendingDiscardRest = false;
    this.phase = 'playing';

    const dealer = this.players[this.dealerIndex];
    this.addLog(`Runde ${this.roundNumber} gestartet. Geber: ${dealer ? dealer.name : '?'}.`);

    // "Last round?" call: whoever is close to the target (80 %) - the table knows it is all on the line.
    const target = this.targetScore();
    const teamTotals = this.teamTotals();
    const leader = teamTotals
      ? [0, 1].map((t) => ({ name: this._teamLabel(t), total: teamTotals[t] })).sort((a, b) => b.total - a.total)[0]
      : this.players
        .map((p) => ({ name: p.name, total: this.totals[p.id] || 0 }))
        .sort((a, b) => b.total - a.total)[0];
    if (leader && leader.total >= target * 0.8) {
      const strict = !!(this.houseRules && this.houseRules.strictThreshold);
      this.addLog(
        strict
          ? `⚠️ Endspurt! ${leader.name} steht bei ${leader.total} Punkten - über ${target} endet das Spiel.`
          : `⚠️ Endspurt! ${leader.name} steht bei ${leader.total} Punkten - ab ${target} endet das Spiel.`
      );
    }
    if (cutter && luckyCards.length > 0) {
      const labels = luckyCards.map((card) => (card.isJoker ? 'Joker' : 'Pik Dame')).join(' + ');
      this.addLog(`🍀 Glücksgriff beim Abheben! ${cutter.name} nimmt vor dem Verteilen sofort auf die Hand: ${labels}.`);
    }
    this.broadcastState();
    this.maybeRunBotTurn();
  }

  currentPlayer() {
    return this.players[this.currentPlayerIndex];
  }

  advanceTurn() {
    // Stalemate watchdog: with the reshuffle mechanic, cards can circle
    // forever when no player is able (or willing) to meld anymore - the
    // empty-pile stalemate below never triggers because the piles refill
    // each other. 160 consecutive turns without a single successful meld
    // or lay-off (~40 full table rotations) is far beyond anything a real
    // round produces - end it as a draw, scored like the empty-pile case.
    this._turnsWithoutMeld = (this._turnsWithoutMeld || 0) + 1;
    // Zieht sich die Runde (24 Zuege ohne neue Auslage ~ 6 Runden), gaehnt
    // gelegentlich ein zufaelliger Bot - der Tisch wird langsam muede.
    if (this._turnsWithoutMeld === 24 && this.phase === 'playing') {
      const bots = this.players.filter((p) => p.isBot);
      if (bots.length) this.maybeBotEmote(bots[Math.floor(Math.random() * bots.length)].id, '😴', 0.5);
    }
    if (this._turnsWithoutMeld > 160 && this.phase === 'playing') {
      this.addLog('Lange Zeit keine neue Auslage - die Runde endet unentschieden.');
      this.finishRound(null, { stalemate: true });
      return;
    }
    this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
    this.turnPhase = 'draw';
    this._undoStack = []; // a finished turn is final
    // Deadlock am Zuganfang: Nachziehstapel leer, Abhebe-Packen aufgebraucht
    // UND der Spieler kann die oberste Ablagekarte nicht nehmen
    // -> niemand kann mehr etwas tun. Die Runde endet automatisch und wird
    // ganz normal gewertet (Auslagen minus Resthand), ohne Gewinner-Bonus.
    // Wichtig, weil einem Menschen die (unmögliche) Zieh-Aktion sonst gar
    // nicht angeboten wird und der Tisch endlos wartet.
    if (this.phase === 'playing' && this._roundIsDeadlocked()) {
      this.addLog('Niemand kann mehr ziehen oder aufnehmen - die Runde endet.');
      this.finishRound(null, { stalemate: true });
      return;
    }
    {
      const np = this.currentPlayer();
      if (np) { np._laidAtTurnStart = !!np._everLaidThisRound; np._turns = (np._turns || 0) + 1; }
    }
    this.mustLayOffCardId = null;
    this.pendingDiscardRest = false;
    this.turnIndexInRound += 1;
    this.gameTurnCount = (this.gameTurnCount || 0) + 1;
    this.broadcastState();
    this.maybeRunBotTurn();
  }

  // --- Aktion: Ziehen -------------------------------------------------------

  drawFromPile(playerId) {
    const err = this.assertTurn(playerId, 'draw');
    if (err) return err;
    MoveLogger.record(this, playerId, 'draw', StateEncoder.ACTION_DRAW_PILE);

    // Public inference material: drawing face-down means the visible top
    // discard was SPURNED - this player probably has no use for that rank
    // right now (or is bluffing, which is why it is only a weak signal).
    const spurned = this.discardPile[0];
    if (spurned && !spurned.faceDown && !spurned.isJoker) {
      if (!this.declinedByPlayer) this.declinedByPlayer = {};
      const list = this.declinedByPlayer[playerId] || [];
      list.push({ rank: spurned.rank, suit: spurned.suit });
      this.declinedByPlayer[playerId] = list.slice(-8);
    }

    if (this.drawPile.length === 0) {
      // FAMILIENREGEL: Es wird NICHTS nachgelegt - weder der beim Abheben
      // beiseitegelegte Packen (der bleibt für die ganze Runde draußen) noch
      // die Ablage. Kann der Spieler die oberste Ablagekarte regelkonform
      // aufnehmen, ist das sein (einziger) Zug - kein Rundenende, nur ein
      // Hinweis.
      const top = this.discardPile[0];
      // canTakeDiscardTop (nicht canUseDiscardTop): Eine Aufnahme, die keine
      // Karte zum Abwerfen übrig ließe, ist verboten - sie darf hier also
      // auch nicht als möglicher Zug angeboten werden, sonst schickt der
      // Hinweis den Spieler in eine Aktion, die abgelehnt wird.
      if (this.currentPlayer() && top && !top.faceDown && this.canTakeDiscardTop(this.currentPlayer(), top)) {
        return { error: 'Der Nachziehstapel ist leer - du kannst aber die oberste Ablagekarte aufnehmen.' };
      }
      // Sonst kann niemand mehr etwas tun: Die Runde endet und wird ganz
      // normal gewertet (Auslagen minus Resthand), ohne Gewinner-Bonus.
      this.addLog('Nachziehstapel leer und die Ablagekarte passt nicht - die Runde endet und wird gewertet.');
      this.finishRound(null, { stalemate: true });
      return { ok: true, roundEnded: true };
    }
    const card = this.drawPile.shift();
    this.currentPlayer().hand.push(card);
    this.currentPlayer().betClosed = true;
    this.turnPhase = 'meld';
    this.addLog(`${this.currentPlayer().name} zieht eine Karte vom Stapel.`);
    this.broadcastState();
    return { ok: true };
  }

  /** True when no player can make any move: the draw pile is empty and the
   *  current player cannot take the discard top. NOTHING is ever refilled
   *  (family rule): the set-aside cut packet stays out for the whole round
   *  and the discard pile is never reshuffled. Used to auto-end a deadlocked
   *  round with normal scoring (laid out plus, hand minus, no winner bonus). */
  _roundIsDeadlocked() {
    if (this.drawPile.length > 0) return false;
    const cp = this.currentPlayer();
    const top = this.discardPile[0];
    // Gleiche Prüfung wie bei der Aufnahme selbst: Was nicht genommen werden
    // DARF, zählt auch nicht als verbleibender Zug - sonst gilt eine Runde
    // als spielbar, in der niemand mehr etwas tun kann.
    if (cp && top && !top.faceDown && this.canTakeDiscardTop(cp, top)) return false;
    return true;
  }

  /**
   * Prüft, ob die oberste Ablagekarte überhaupt sinnvoll verwendbar wäre -
   * entweder direkt an eine bestehende Auslage angelegt, oder zusammen mit
   * der eigenen Hand zu einer neuen Kombination kombiniert (Rules.js'
   * canFormMeldWithCard durchsucht dafür gezielt nur die relevanten
   * Kandidaten - keine Brute-Force-Suche über alle Handkarten-Teilmengen).
   * Ist beides nicht möglich, darf der gesamte Ablagestapel gar nicht erst
   * aufgenommen werden (sonst droht ein unlösbarer Zwang, eine nicht
   * nutzbare Pflichtkarte auslegen zu müssen).
   */
  canUseDiscardTop(player, topCard) {
    // REGEL: Die oberste Ablagekarte darf NUR genommen werden, wenn sie
    // zusammen mit den HANDKARTEN eine neue Kombination bilden kann.
    // Die Anlegbarkeit an bestehende Auslagen berechtigt NICHT zur Aufnahme.
    return canFormMeldWithCard(topCard, player.hand);
  }

  /**
   * FAMILIENREGEL (v1.85.2, vom Tisch entschieden): Die Abwurfpflicht gilt
   * AUSNAHMSLOS - niemand macht aus, ohne die letzte Karte abzuwerfen.
   *
   * Die Aufnahme der Ablagekarte erzwingt, sie sofort zu legen. Würde dieses
   * Pflicht-Legen die Hand vollständig leeren, entstand bisher genau die
   * Ausnahme, die der Tisch nicht will (Rundenende ohne Abwurf). Statt die
   * Ausnahme beim Legen zu erlauben, wird jetzt die AUFNAHME verboten - die
   * Sackgasse kann so gar nicht erst entstehen.
   *
   * Erlaubt bleibt die Aufnahme, wenn nach dem Pflicht-Legen sicher eine
   * Karte übrig bleibt:
   *   (a) es liegt noch ein Reststapel darunter (der wandert danach auf die
   *       Hand - siehe resolvePendingDiscardPickup), oder
   *   (b) es existiert eine Kombination, die mindestens eine Handkarte
   *       übrig lässt.
   *
   * KEINE Ausnahme mehr für "Anlegen/Tauschen kostet keine Handkarte":
   * beide Wege sind für die Pflichtkarte gesperrt (layOffCard, swapJoker -
   * Tischentscheidung nach Spieler-Report). Die Pflicht lässt sich nur noch
   * per NEUER Kombination mit Handkarten erfüllen (layoutMeld) - und genau
   * das ist es, was hier auf "mindestens eine Handkarte übrig" geprüft wird.
   */
  canTakeDiscardTop(player, topCard) {
    if (!player || !topCard) return false;
    if (this._discardBlockedFor(player)) return false;
    if (!this.canUseDiscardTop(player, topCard)) return false;
    // (a) Reststapel folgt auf die Hand - danach ist immer etwas zum Abwerfen da.
    if (this.discardPile.length > 1) return true;
    // (b) Gibt es eine Kombination, die eine Handkarte verschont? Wir prüfen
    // jede Handkarte als "bleibt liegen" und fragen die bewährte Regellogik,
    // ob der Rest zusammen mit der Ablagekarte noch eine Kombination bildet.
    return player.hand.some((keep) =>
      canFormMeldWithCard(topCard, player.hand.filter((cd) => cd.id !== keep.id))
    );
  }

  /** PUBLIC memory (fair play by construction): tracks only cards every
   *  player at the table has SEEN enter a hand - discard-pile pickups and
   *  the returned joker of a swap. Face-down draws are never recorded, so
   *  this can never know more than an attentive human opponent. Cards are
   *  removed the moment they visibly leave the hand again (discard, meld,
   *  lay-off). Zen bots use it for card counting and discard safety. */
  _publicMemoryAdd(playerId, cards) {
    if (!this.publicKnownHands) this.publicKnownHands = {};
    const arr = this.publicKnownHands[playerId] || [];
    this.publicKnownHands[playerId] = arr.concat(cards);
  }

  _publicMemoryRemove(playerId, cardId) {
    const arr = this.publicKnownHands && this.publicKnownHands[playerId];
    if (arr) this.publicKnownHands[playerId] = arr.filter((cd) => cd.id !== cardId);
  }

  drawFromDiscard(playerId) {
    const err = this.assertTurn(playerId, 'draw');
    if (err) return err;
    if (this.discardPile.length === 0) {
      return { error: 'Ablagestapel ist leer.' };
    }
    if (this._discardBlockedFor(this.currentPlayer())) {
      return { error: 'Auf dieser Etage darfst du die Ablage nicht aufnehmen - zieh vom Stapel.' };
    }
    MoveLogger.record(this, playerId, 'draw', StateEncoder.ACTION_TAKE_PILE);
    const topCard = this.discardPile[0]; // index 0 = oberste/zuletzt abgelegte Karte
    const player = this.currentPlayer();

    if (!this.canUseDiscardTop(player, topCard)) {
      return {
        error:
          'Die oberste Ablagekarte passt zu keiner Kombination mit deinen Handkarten - der Ablagestapel kann so nicht aufgenommen werden.',
      };
    }
    if (!this.canTakeDiscardTop(player, topCard)) {
      return {
        error:
          'Diese Aufnahme würde deine Hand komplett verbrauchen - danach bliebe keine Karte zum Abwerfen übrig. Zum Ausmachen musst du deine letzte Karte abwerfen.',
      };
    }

    // ZWEI-PHASEN-AUFNAHME: Zuerst wandert NUR die oberste Karte auf die
    // Hand und muss sofort in einer Kombination gelegt werden. Erst DANACH
    // erhält der Spieler den gesamten Rest des Ablagestapels
    // (siehe resolvePendingDiscardPickup).
    this.discardPile.shift();
    player.hand.push(topCard);
    player.betClosed = true;
    this._publicMemoryAdd(player.id, [topCard]);
    this.turnPhase = 'meld';
    this.mustLayOffCardId = topCard.id;
    this.pendingDiscardRest = true;
    this.addLog(
      `${player.name} nimmt die oberste Ablagekarte (${cardLabel(topCard)}) - sie muss sofort gelegt werden, danach folgt der Rest des Stapels.`
    );
    // Der Stapel-Raub ärgert die Bots (mal mehr, mal weniger, nie sicher).
    this.botsReact(player.id, '😤', 0.35);
    this.broadcastState();
    return { ok: true, mustUseCardId: topCard.id };
  }

  /**
   * Nimmt eine Ablagestapel-Aufnahme zurück - der "Vertipper"-Ausweg.
   *
   * Nur in PHASE 1 der Zwei-Phasen-Aufnahme möglich: Die oberste Karte liegt
   * auf der Hand, wurde aber noch NICHT gelegt (pendingDiscardRest ist noch
   * offen). In diesem Fenster ist das Zurücklegen vollkommen fair: Die Karte
   * war ohnehin für alle sichtbar, es ist keine verdeckte Information
   * geflossen und am Tisch hat sich nichts geändert. Sobald die Pflichtkarte
   * gelegt wurde (und damit der Reststapel zusteht), gibt es kein Zurück -
   * das war eine bewusste Spielhandlung, kein Vertipper.
   *
   * The buffered TAKE_PILE log entry is removed again (unrecordLastPileTake):
   * a take that was immediately undone never happened for imitation learning.
   */
  undoPileTake(playerId) {
    const err = this.assertTurn(playerId, 'meld');
    if (err) return err;
    if (!this.pendingDiscardRest || !this.mustLayOffCardId) {
      return { error: 'Es gibt gerade keine Stapel-Aufnahme zum Zurücklegen.' };
    }
    const player = this.currentPlayer();
    const idx = player.hand.findIndex((cd) => cd.id === this.mustLayOffCardId);
    if (idx === -1) {
      return { error: 'Die aufgenommene Karte ist nicht mehr auf der Hand.' };
    }
    const [card] = player.hand.splice(idx, 1);
    this.discardPile.unshift(card); // exakt zurück an die Spitze
    this._publicMemoryRemove(player.id, card.id);
    this.mustLayOffCardId = null;
    this.pendingDiscardRest = false;
    this.turnPhase = 'draw'; // der Spieler zieht neu (Stapel oder Nachziehstapel)
    MoveLogger.unrecordLastPileTake(this, player.id);
    this.addLog(`${player.name} legt die Ablagekarte zurück und zieht neu.`);
    this.broadcastState();
    return { ok: true };
  }

  /** Is there a valid meld that contains the mandatory pickup card and still
   *  leaves at least one hand card for the final discard? Only reached when
   *  a meld would empty the hand, i.e. with a small hand - the subset walk
   *  stays cheap (at most a few thousand validations on a 13-card hand). */
  _sparingMeldExists(hand, mustCardId) {
    const must = hand.find((c) => c.id === mustCardId);
    if (!must) return false;
    const others = hand.filter((c) => c.id !== mustCardId);
    const maxOthers = Math.min(others.length - 1, 12);
    const pick = (start, chosen) => {
      if (chosen.length >= 2 && enumerateMeldOptions([must, ...chosen]).length > 0) return true;
      if (chosen.length >= maxOthers) return false;
      for (let i = start; i < others.length; i++) {
        chosen.push(others[i]);
        if (pick(i + 1, chosen)) return true;
        chosen.pop();
      }
      return false;
    };
    return maxOthers >= 2 && pick(0, []);
  }

  /** Snapshot of everything a meld-phase action (new meld, lay-off, joker
   *  swap) can change, so undoMeldAction can put it back. Humans only: bots
   *  never undo, and rollout clones must not pay for deep copies. Cleared at
   *  every turn/round transition and once the mandatory pickup card is laid. */
  _pushUndo(player) {
    if (!player || player.isBot) return;
    if (!this._undoStack) this._undoStack = [];
    this._undoStack.push(
      structuredClone({
        hand: player.hand,
        laidOutCards: player.laidOutCards,
        everLaid: !!player._everLaidThisRound,
        tableMelds: this.tableMelds,
        retiredJokers: this.retiredJokers || [],
        known: (this.publicKnownHands && this.publicKnownHands[player.id]) || [],
        turnsWithoutMeld: this._turnsWithoutMeld || 0,
        mustLayOffCardId: this.mustLayOffCardId || null,
        pendingDiscardRest: !!this.pendingDiscardRest,
      })
    );
  }

  /** Once the mandatory pickup card is laid (phase 2 handed over the rest of
   *  the pile) nothing from this turn can be taken back anymore. */
  _sealUndoIfDutyDone(hadDuty) {
    if (hadDuty && !this.mustLayOffCardId) this._undoStack = [];
  }

  /** Take back the last meld-phase action of the running turn (3b): the
   *  snapshot restores hand, own melds, retired jokers, public memory and the
   *  pickup duty exactly as they were. Only until the discard ends the turn. */
  undoMeldAction(playerId) {
    const err = this.assertTurn(playerId, 'meld');
    if (err) return err;
    const snap = this._undoStack && this._undoStack.pop();
    if (!snap) return { error: 'In diesem Zug gibt es nichts zurückzunehmen.' };
    const player = this.currentPlayer();
    player.hand = snap.hand;
    player.laidOutCards = snap.laidOutCards;
    player._everLaidThisRound = snap.everLaid;
    this.tableMelds = snap.tableMelds;
    this.retiredJokers = snap.retiredJokers;
    if (!this.publicKnownHands) this.publicKnownHands = {};
    this.publicKnownHands[player.id] = snap.known;
    this._turnsWithoutMeld = snap.turnsWithoutMeld;
    this.mustLayOffCardId = snap.mustLayOffCardId;
    this.pendingDiscardRest = snap.pendingDiscardRest;
    this.addLog(`${player.name} nimmt die letzte Auslage zurück.`);
    this.broadcastState();
    return { ok: true };
  }

  /**
   * Phase 2 der Ablagestapel-Aufnahme: Nachdem die oberste Karte regelkonform
   * gelegt wurde, erhält der Spieler alle restlichen Karten des Stapels.
   * Wird VOR checkRoundEnd aufgerufen, damit die Runde nicht fälschlich
   * endet, obwohl noch Karten zustehen.
   */
  resolvePendingDiscardPickup(player) {
    if (!this.pendingDiscardRest) return;
    this.pendingDiscardRest = false;
    const rest = this.discardPile.splice(0, this.discardPile.length);
    if (rest.length > 0) {
      player.hand.push(...rest);
      this._publicMemoryAdd(player.id, rest);
      // 10+ cards counting the top card already taken: the 'pile glutton'
      // badge needs this fact at round end.
      if (rest.length + 1 >= 10) player._bigPileTake = true;
      player._pileTakes = (player._pileTakes || 0) + 1;
      this.addLog(`${player.name} nimmt die restlichen ${rest.length} Karten des Ablagestapels auf.`);
      // Einen dicken Stapel zu schlucken, entlockt selbst dem Bot ein Seufzen.
      if (rest.length >= 4) {
        this.maybeBotEmote(player.id, '😅', 0.55);
        this._noteTableEvent('big_pile', player.id);
      }
      if (rest.length >= 6) this.maybeBotQuip(player.id, 'big_pile', 0.4);
    }
  }

  // --- Aktion: Auslegen / Anlegen -------------------------------------------

  layoutMeld(playerId, cardIds, jokerAssignments = {}, opts = {}) {
    const err = this.assertTurn(playerId, 'meld');
    if (err) return err;
    if (this.pendingDiscardRest && !cardIds.includes(this.mustLayOffCardId)) {
      return { error: 'Die aufgenommene Ablagekarte muss SOFORT gelegt werden, bevor etwas anderes passiert.' };
    }
    const player = this.currentPlayer();
    const cards = cardIds.map((id) => player.hand.find((c) => c.id === id)).filter(Boolean);
    if (cards.length !== cardIds.length) return { error: 'Karte(n) nicht in der Hand gefunden.' };

    const hasJokers = cards.some((c) => c.isJoker);
    let result;

    if (hasJokers && Object.keys(jokerAssignments).length === 0) {
      // Noch keine explizite Zuweisung vom Client -> prüfen, ob die Auswahl
      // mehrdeutig ist (z. B. 1 Dame + 2 Joker: Satz ODER mehrere mögliche
      // Folge-Fenster). Bei mehr als einer gültigen Interpretation muss der
      // Spieler explizit wählen, statt dass wir eine davon erraten.
      let options = enumerateMeldOptions(cards);
      if (options.length === 0) {
        return { error: 'Diese Kombination ergibt keinen gültigen Satz oder keine gültige Folge.' };
      }
      // The TAP ORDER decides where a joker sits in a run (joker before the 9
      // = 8, after the 10 = J): when the order spells out one of the run
      // windows, the other windows are dropped and only "set or run?" (one
      // queen + two jokers) is still asked. Bots pass byOrder=false - their
      // card order is incidental and their choice must stay the canonical one.
      if (options.length > 1 && opts.byOrder !== false) {
        const byOrder = runAssignmentByOrder(cards);
        if (byOrder) {
          const windowKey = (a) => Object.values(a).map(rankIndex).sort((x, y) => x - y).join(',');
          const wanted = windowKey(byOrder);
          const narrowed = options.filter((o) => o.type === 'set' || windowKey(o.jokerAssignments) === wanted);
          if (narrowed.some((o) => o.type === 'run')) {
            options = narrowed.map((o) => (o.type === 'run' ? { ...o, jokerAssignments: byOrder } : o));
          }
        }
      }
      if (options.length > 1) {
        return {
          ambiguous: true,
          options: options.map((o) => ({
            id: o.id, type: o.type, label: o.label, jokerAssignments: o.jokerAssignments,
            preview: previewSlots(validateMeld(cards, o.jokerAssignments).slots),
          })),
        };
      }
      result = validateMeld(cards, options[0].jokerAssignments);
    } else {
      result = validateMeld(cards, jokerAssignments);
    }

    if (!result.valid) return { error: result.reason };

    // AUSMACH-REGEL: Die Runde darf nur durch ABWERFEN der letzten Karte
    // enden. Eine Auslage, die die Hand komplett leeren würde, ist deshalb
    // verboten - mindestens eine Karte muss für den Abwurf übrig bleiben.
    // Ausnahmen: (a) Es kommt gleich Nachschub (Phase 2 der Ablage-Aufnahme
    // füllt die Hand mit dem Reststapel), (b) die PFLICHTKARTE ist dabei -
    // deren Zwang darf nie in eine Sackgasse führen.
    {
      const usingCount = player.hand.filter((cd) => cardIds.includes(cd.id)).length;
      const restIncoming = this.pendingDiscardRest && this.discardPile.length > 0;
      const containsMustCard = this.mustLayOffCardId && cardIds.includes(this.mustLayOffCardId);
      if (usingCount >= player.hand.length && !restIncoming && !containsMustCard) {
        return { error: 'Zum Ausmachen musst du deine letzte Karte abwerfen - mindestens eine Handkarte muss übrig bleiben.' };
      }
      // Exception (b) only exists so the pickup duty can never dead-end. When
      // a SMALLER combination with the mandatory card spares a hand card, the
      // whole-hand meld is refused: the discard duty holds without exception
      // (v1.85.2 table decision). Found by the full-game going-out test - hand
      // 2S 3S KS took a lone AS (legal: A-2-3 spares the king), the zen bot
      // then laid K-A-2-3 and the round ended without a discard.
      if (usingCount >= player.hand.length && !restIncoming && containsMustCard && this._sparingMeldExists(player.hand, this.mustLayOffCardId)) {
        return { error: 'Zum Ausmachen musst du deine letzte Karte abwerfen - lege die aufgenommene Karte so aus, dass eine Handkarte übrig bleibt.' };
      }
    }

    // A second set of a rank the player already has on the table is not laid
    // next to it ("3x7 beside 3x7") but MERGED into the existing one. The
    // union is re-validated as ONE set, so a joker already lying there moves
    // to a suit that is still free (a joker "as diamonds" must yield when both
    // real diamonds arrive). The v1.3-v1.53 "Doppel-Satz" ban was dropped
    // because it deadlocked the mandatory discard pickup (the taken card had
    // to open a new combination but could not join the fixed-suit set). The
    // merge cannot deadlock that way: whenever the union does not fit (only
    // possible past MAX_SET_SIZE, i.e. with jokers), the second set is laid
    // separately as before - every previously legal move stays legal.
    let existingSet = null;
    let merged = null;
    if (result.type === 'set') {
      existingSet = this.tableMelds.find((m) => m.ownerId === player.id && m.type === 'set' && m.rank === result.rank) || null;
      if (existingSet) {
        merged = validateSet(existingSet.slots.map((s) => s.real || s.joker).concat(cards));
        if (!merged.valid) {
          existingSet = null;
          merged = null;
        }
      }
    }
    const hadDuty = !!this.mustLayOffCardId;
    this._pushUndo(player);
    if (existingSet) {
      // Every card keeps the player who laid it (the union can only carry the
      // owner's own cards, but the tag is data the client renders).
      const laidBy = new Map(existingSet.slots.map((s) => [(s.real || s.joker).id, s.playerId]));
      existingSet.slots = merged.slots.map((slot) => ({ ...slot, playerId: laidBy.get((slot.real || slot.joker).id) || player.id }));
    } else {
      // Jeder Slot bekommt vermerkt, welcher Spieler diese konkrete Karte
      // dort platziert hat - so kann das Frontend "meine" Karten in Auslagen
      // optisch hervorheben (auch wenn andere Spieler später weitere Karten
      // an dieselbe Auslage anlegen).
      const taggedSlots = result.slots.map((slot) => ({ ...slot, playerId: player.id }));
      // ownerId: Auslagen gehören ihrem Ersteller - NUR er darf anlegen/tauschen.
      this.tableMelds.push({ id: nextMeldId(), ownerId: player.id, type: result.type, suit: result.suit || null, rank: result.rank || null, slots: taggedSlots });
    }
    // Feel: Punkte-Popup-Ereignis für den Client (rein kosmetisch). seq
    // unterscheidet aufeinanderfolgende Ereignisse gleicher Höhe.
    // WICHTIG: exakt die Wertung der Rundenabrechnung (sumValues über die
    // tatsächlich gelegten Karten) - Joker zählen dort 20, wie das Ass.
    // Die frühere Slot-Summe übersprang Joker (s.real fehlt) und zeigte
    // z. B. für Q♦-Joker-A♦ nur 30 statt der amtlichen 50 (Foto-Report).
    this._pointsEvent(
      player.id,
      cards.reduce((sum, cd) => sum + cardValue(cd), 0),
      cards.some((cd) => isPikDame(cd))
    );

    player.hand = player.hand.filter((c) => !cardIds.includes(c.id));
    for (const cid of cardIds) this._publicMemoryRemove(player.id, cid);
    player._everLaidThisRound = true;
    player.laidOutCards.push(...cards);

    if (this.mustLayOffCardId && cardIds.includes(this.mustLayOffCardId)) {
      this.mustLayOffCardId = null;
      this.resolvePendingDiscardPickup(player);
    }
    this._sealUndoIfDutyDone(hadDuty);

    if (existingSet) {
      this.addLog(`${player.name} erweitert den eigenen Satz um ${cards.length} Karten.`);
    } else {
      this.addLog(`${player.name} legt eine neue ${result.type === 'set' ? 'Satz' : 'Folge'}-Auslage aus.`);
    }
    this._turnsWithoutMeld = 0;
    // A laid Pik Dame electrifies the table. Only the cards laid NOW count -
    // a merge must not re-celebrate a queen already lying in the set.
    if (cards.some((cd) => isPikDame(cd))) {
      this._celebratePikDame(player.id);
    } else {
      // Eine dicke Auslage (viele Punkte auf einmal) - kleiner Stolz-Moment.
      const meldValue = cards.reduce((sum, cd) => sum + (cd.isJoker ? 0 : cardValue(cd)), 0);
      if (meldValue >= 25) {
        this.maybeBotEmote(player.id, '😎', 0.3);
        this._noteTableEvent('big_meld', player.id);
      }
    }
    this.checkRoundEnd(player);
    this.broadcastState();
    return { ok: true };
  }

  /** Lay off SEVERAL hand cards onto one own meld in a single action
   *  ("two tens onto the ten set with one tap"). All-or-nothing: a greedy
   *  simulation on a copy (tryLayOff is pure) finds a working order first -
   *  runs may require it (J before Q onto 8-9-10) - and only then are the
   *  cards applied through the audited single-card path, so every guard
   *  (turn, ownership, forced lay-off, going-out rule) keeps applying. */
  /**
   * Alle Wege finden, die gewählten Karten an eine Auslage anzulegen -
   * inklusive der Frage, welchen Rang/welche Farbe ein Joker dabei vertritt.
   * Zurück kommen nur UNTERSCHIEDLICHE Endergebnisse: Verschiedene
   * Reihenfolgen mit demselben Ergebnis sind keine Mehrdeutigkeit.
   * @returns {{steps: {cardId: string, asSuit?: string, side?: string}[]}[]}
   */
  _solveLayOffCombination(meld, cards, forcedFirstId) {
    const solutions = [];
    const seenResults = new Set();
    // A set joker's suit is a label (Rules.makeRoomInSet moves it), never a different result.
    const signature = (m) =>
      m.slots
        .map((s) => (s.real ? `${s.real.rank}${s.real.suit}` : `J:${s.representsRank}${m.type === 'set' ? '' : s.representsSuit}`))
        // SORTIERT vergleichen: Bei einem SATZ ist die Slot-Reihenfolge
        // bedeutungslos - zwei Zehnen in anderer Reihenfolge sind dasselbe
        // Ergebnis, keine Mehrdeutigkeit. Bei einer FOLGE unterscheiden sich
        // echte Alternativen ohnehin im Karteninhalt (5-6-7-8-9 gegen
        // 6-7-8-9-10), nicht bloß in der Reihenfolge.
        .sort()
        .join('|');
    let budget = 400; // Suchbudget - schützt vor pathologischen Auswahlen

    const walk = (curMeld, remaining, steps) => {
      if (budget-- <= 0 || solutions.length > 1) return;
      if (remaining.length === 0) {
        const sig = signature(curMeld);
        if (!seenResults.has(sig)) {
          seenResults.add(sig);
          solutions.push({ steps });
        }
        return;
      }
      for (let i = 0; i < remaining.length; i++) {
        const card = remaining[i];
        // Die Pflichtkarte aus der Ablagestapel-Aufnahme muss zuerst liegen.
        if (steps.length === 0 && forcedFirstId && remaining.some((r) => r.id === forcedFirstId) && card.id !== forcedFirstId) {
          continue;
        }
        for (const opt of enumerateLayOffOptions(curMeld, card)) {
          walk(
            opt.meld,
            remaining.filter((_, j) => j !== i),
            steps.concat({ cardId: card.id, asSuit: opt.asSuit, side: opt.side })
          );
        }
      }
    };

    walk(meld, cards.slice(), []);
    return solutions;
  }

  layOffCards(playerId, meldId, cardIds) {
    const err = this.assertTurn(playerId, 'meld');
    if (err) return err;
    if (!Array.isArray(cardIds) || cardIds.length === 0) return { error: 'Keine Karten gewählt.' };
    if (cardIds.length === 1) return this.layOffCard(playerId, meldId, cardIds[0]);

    const player = this.currentPlayer();
    const meld = this.tableMelds.find((m) => m.id === meldId);
    if (!meld) return { error: 'Auslage nicht gefunden.' };
    if (meld.ownerId !== player.id) {
      return { error: 'Du kannst nur an deine EIGENEN Auslagen anlegen - jeder Spieler hat seinen eigenen Stapel.' };
    }
    const cards = cardIds.map((id) => player.hand.find((cd) => cd.id === id));
    if (cards.some((cd) => !cd)) return { error: 'Karte nicht auf der Hand.' };
    // Going-out rule: at least one hand card must remain for the final discard
    const restIncoming = this.pendingDiscardRest && this.discardPile.length > 0;
    if (player.hand.length - cards.length < 1 && !restIncoming) {
      return { error: 'Zum Ausmachen musst du deine letzte Karte abwerfen - mindestens eine Handkarte muss übrig bleiben.' };
    }
    if (this.pendingDiscardRest && !cardIds.includes(this.mustLayOffCardId)) {
      return { error: 'Die aufgenommene Ablagekarte muss SOFORT gelegt werden, bevor etwas anderes passiert.' };
    }

    // Kombinationssuche über ALLE Reihenfolgen UND Joker-Plätze. Ein Joker
    // allein ist an einer Folge meist mehrdeutig (oben oder unten anlegen) -
    // zusammen mit den anderen gewählten Karten bleibt aber oft nur EINE
    // Möglichkeit übrig (Spieler-Report: 7♦8♦9♦ + Joker + Bube♦ kann nur
    // Joker=10♦ heißen). Solange das Ergebnis eindeutig ist, wird nicht mehr
    // nachgefragt. tryLayOff/enumerateLayOffOptions sind rein - der echte
    // Tisch wird während der Suche nie angefasst.
    const forcedFirstId = this.pendingDiscardRest ? this.mustLayOffCardId : null;
    const solutions = this._solveLayOffCombination(meld, cards, forcedFirstId);
    if (solutions.length === 0) {
      return { error: 'Nicht alle gewählten Karten passen zusammen an diese Auslage.' };
    }
    if (solutions.length > 1) {
      return {
        error:
          'Diese Auswahl lässt sich auf mehrere Arten anlegen (der Joker passt an verschiedene Stellen) - bitte einzeln anlegen.',
      };
    }

    // Anwenden über den geprüften Einzelkarten-Pfad, mit den gefundenen Plätzen.
    // ONE undo entry for the whole batch: "Rückgängig" takes back the action
    // the player performed, not one card of it.
    this._pushUndo(player);
    this._undoBatch = true;
    try {
      for (const step of solutions[0].steps) {
        const r = this.layOffCard(playerId, meldId, step.cardId, step.asSuit, step.side);
        if (r && r.error) return r; // nach der Suche eigentlich unerreichbar
        if (r && r.options) return { error: 'Diese Kombination bitte einzeln anlegen.' };
      }
    } finally {
      this._undoBatch = false;
    }
    return { ok: true };
  }

  layOffCard(playerId, meldId, cardId, asSuit, side) {
    const err = this.assertTurn(playerId, 'meld');
    if (err) return err;
    {
      const p = this.currentPlayer();
      const restIncoming = this.pendingDiscardRest && this.discardPile.length > 0;
      const isMustCard = this.mustLayOffCardId && cardId === this.mustLayOffCardId;
      if (p.hand.length <= 1 && !restIncoming && !isMustCard) {
        return { error: 'Zum Ausmachen musst du deine letzte Karte abwerfen - mindestens eine Handkarte muss übrig bleiben.' };
      }
    }
    if (this.pendingDiscardRest && cardId !== this.mustLayOffCardId) {
      return { error: 'Die aufgenommene Ablagekarte muss SOFORT gelegt werden, bevor etwas anderes passiert.' };
    }
    // Die PFLICHTKARTE selbst darf NICHT per einfachem Anlegen an eine
    // BESTEHENDE Auslage entladen werden. canUseDiscardTop erlaubt die
    // Aufnahme ausdrücklich NUR, weil die Karte mit HANDKARTEN eine neue
    // Kombination bildet ("Anlegbarkeit an bestehende Auslagen berechtigt
    // NICHT zur Aufnahme") - wird die Pflicht dann trotzdem per Anlegen
    // erfüllt, wird genau diese Rechtfertigung umgangen: die Handkarten
    // bleiben unberührt, obwohl sie der einzige Grund waren, die Karte
    // überhaupt nehmen zu dürfen (Spieler-Report: Herz Dame aufgenommen,
    // weil sie mit Herz König + Joker eine Folge bildet, dann aber einfach
    // an den bestehenden Damen-Drilling angelegt - König und Joker blieben
    // unangetastet auf der Hand). layoutMeld (neue Kombination mit Hand-
    // karten) oder swapJoker (eigenständiger, unveränderter Ausstiegsweg)
    // bleiben die einzigen gültigen Wege.
    if (this.mustLayOffCardId && cardId === this.mustLayOffCardId) {
      return {
        error:
          'Die aufgenommene Karte muss in einer NEUEN Kombination mit deinen Handkarten ausgelegt werden - genau das hat die Aufnahme gerechtfertigt. Anlegen an eine bestehende Auslage reicht dafür nicht.',
      };
    }
    const player = this.currentPlayer();
    const meld = this.tableMelds.find((m) => m.id === meldId);
    if (!meld) return { error: 'Auslage nicht gefunden.' };
    if (meld.ownerId !== player.id) {
      return { error: 'Du kannst nur an deine EIGENEN Auslagen anlegen - jeder Spieler hat seinen eigenen Stapel.' };
    }
    const card = player.hand.find((c) => c.id === cardId);
    if (!card) return { error: 'Karte nicht in der Hand gefunden.' };

    let result;
    if (card.isJoker && !asSuit && !side) {
      // Noch keine explizite Wahl vom Client -> prüfen, ob mehrere Anlege-
      // Möglichkeiten existieren (z. B. Joker an Folge: oben ODER unten;
      // Joker an Satz: mehrere freie Farben).
      const options = enumerateLayOffOptions(meld, card);
      if (options.length === 0) {
        return { error: 'Karte passt nicht an diese Auslage.' };
      }
      if (options.length > 1) {
        return {
          ambiguous: true,
          options: options.map((o) => ({
            id: o.id, type: meld.type, label: o.label, asSuit: o.asSuit, side: o.side,
            preview: previewSlots(o.meld.slots, card.id),
          })),
        };
      }
      result = options[0].meld;
    } else {
      result = tryLayOff(meld, card, { asSuit, side });
    }
    if (!result) return { error: 'Karte passt nicht an diese Auslage.' };

    const hadDuty = !!this.mustLayOffCardId;
    if (!this._undoBatch) this._pushUndo(player);
    // Nur der NEU hinzugekommene Slot bekommt den aktuellen Spieler markiert;
    // bereits vorhandene Slots (result.slots enthält sie unverändert) behalten
    // ihre ursprüngliche playerId.
    meld.slots = result.slots.map((slot) => (slot.playerId ? slot : { ...slot, playerId: player.id }));
    player.hand = player.hand.filter((c) => c.id !== cardId);
    this._publicMemoryRemove(player.id, cardId);
    player.laidOutCards.push(card);

    if (this.mustLayOffCardId === cardId) {
      this.mustLayOffCardId = null;
      this.resolvePendingDiscardPickup(player);
    }
    this._sealUndoIfDutyDone(hadDuty);

    this.addLog(`${player.name} legt ${cardLabel(card)} an eine Auslage an.`);
    this._turnsWithoutMeld = 0;
    this._pointsEvent(player.id, cardValue(card), isPikDame(card));
    if (isPikDame(card)) {
      this._celebratePikDame(player.id);
    }
    this.checkRoundEnd(player);
    this.broadcastState();
    return { ok: true };
  }

  swapJoker(playerId, meldId, handCardId) {
    const err = this.assertTurn(playerId, 'meld');
    if (err) return err;
    if (this.pendingDiscardRest && handCardId !== this.mustLayOffCardId) {
      return { error: 'Die aufgenommene Ablagekarte muss SOFORT gelegt werden, bevor etwas anderes passiert.' };
    }
    // Die PFLICHTKARTE darf auch per JOKER-TAUSCH nicht entladen werden -
    // dieselbe Umgehung wie beim einfachen Anlegen (siehe layOffCard):
    // Aufnahme wird durch eine neue Kombination MIT Handkarten gerechtfertigt
    // ("Anlegbarkeit an bestehende Auslagen berechtigt NICHT zur Aufnahme"),
    // und ein Tausch in eine bestehende Auslage verbraucht ebenso keine
    // einzige Handkarte wie das Anlegen. Tischentscheidung nach dem
    // Anlegen-Fix: die Ausnahme muss konsequent auch hier gelten - einzig
    // layoutMeld (neue Kombination) erfüllt die Pflicht noch. Kein
    // Deadlock-Risiko: canUseDiscardTop garantiert bereits bei der Aufnahme,
    // dass eine reine Hand-Kombination existiert.
    if (this.mustLayOffCardId && handCardId === this.mustLayOffCardId) {
      return {
        error:
          'Die aufgenommene Karte muss in einer NEUEN Kombination mit deinen Handkarten ausgelegt werden - Joker-Tausch reicht dafür nicht.',
      };
    }
    const player = this.currentPlayer();
    const meld = this.tableMelds.find((m) => m.id === meldId);
    if (!meld) return { error: 'Auslage nicht gefunden.' };
    if (meld.ownerId !== player.id) {
      return { error: 'Du kannst nur Joker aus deinen EIGENEN Auslagen tauschen - fremde Stapel sind tabu.' };
    }
    const handCard = player.hand.find((c) => c.id === handCardId);
    if (!handCard) return { error: 'Karte nicht in der Hand gefunden.' };
    // The last hand card is ALWAYS discarded - no going out via a joker swap
    // (table rule, like layoutMeld/layOffCard). The swap consumes a hand card
    // and the freed joker leaves the game, so one card must remain after it.
    if (player.hand.length <= 1) {
      return { error: 'Die letzte Handkarte muss abgeworfen werden - ein Joker-Tausch ist damit nicht möglich.' };
    }

    const result = tryJokerSwap(meld, handCard);
    if (!result) return { error: 'Diese Karte passt nicht auf einen Joker in dieser Auslage.' };

    this._pushUndo(player);
    // Der Slot, in dem jetzt die echte Karte liegt, gehört jetzt diesem
    // Spieler (er hat den Joker dort ausgetauscht) - alle anderen Slots
    // behalten ihre bisherige playerId.
    meld.slots = result.meld.slots.map((slot) =>
      slot.real && slot.real.id === handCard.id ? { ...slot, playerId: player.id } : slot
    );
    player.hand = player.hand.filter((c) => c.id !== handCardId);
    this._publicMemoryRemove(player.id, handCardId);
    // Der ausgetauschte Joker darf NICHT wieder aufgenommen werden - er bleibt
    // sichtbar in einem eigenen Ablagebereich liegen und ist für den Rest der
    // Runde aus dem Spiel.
    this.retiredJokers.push(result.freedJoker);
    player.laidOutCards.push(handCard);
    player._jokerSwaps = (player._jokerSwaps || 0) + 1;

    // KEIN mustLayOffCardId-Reset hier (anders als bei layoutMeld/layOffCard):
    // Die Pflichtkarte kann diesen Punkt gar nicht erreichen - der Guard am
    // Funktionsanfang hat sie bereits abgelehnt. Joker-Tausch entlädt die
    // Pflicht nicht mehr (Tischentscheidung).

    this.addLog(`${player.name} tauscht ${cardLabel(handCard)} gegen einen Joker in einer Auslage. Der Joker scheidet aus dem Spiel aus.`);
    // Defensive only: the guard above keeps a card for the discard, so the
    // hand cannot run empty here anymore (it once did - the player then sat
    // in the discard duty with nothing to discard).
    this.checkRoundEnd(player);
    this.broadcastState();
    return { ok: true };
  }

  // --- Aktion: Abwerfen -------------------------------------------------------

  discard(playerId, cardId) {
    const err = this.assertTurn(playerId, 'meld'); // Abwerfen ist erst nach dem Ziehen erlaubt
    if (err) return err;
    if (this.mustLayOffCardId) {
      return { error: 'Die aufgenommene Ablagekarte muss zuerst in einer neuen Kombination mit Handkarten ausgelegt werden.' };
    }
    const player = this.currentPlayer();
    const card = player.hand.find((c) => c.id === cardId);
    if (card) {
      MoveLogger.record(this, playerId, 'discard', StateEncoder.typeIndex(card), card);
    }
    if (!card) return { error: 'Karte nicht in der Hand gefunden.' };

    player.hand = player.hand.filter((c) => c.id !== cardId);
    this._publicMemoryRemove(player.id, cardId);

    if (player.hand.length === 0) {
      // Letzte Karte wird VERDECKT abgelegt und Runde endet sofort
      this.discardPile.unshift({ ...card, faceDown: true });
      this.addLog(`${player.name} legt die letzte Karte verdeckt ab und beendet die Runde!`);
      this._bossTurnEnd(player);
      this.finishRound(player.id);
      return { ok: true, roundEnded: true };
    }

    this.discardPile.unshift(card);
    this.addLog(`${player.name} wirft ${cardLabel(card)} ab.`);
    // Boss floor: a knockout ends the fight at once, in the middle of the round.
    if (this._bossTurnEnd(player)) {
      this.finishRound(null, { bossKo: true });
      return { ok: true, roundEnded: true };
    }
    this.advanceTurn();
    return { ok: true };
  }

  checkRoundEnd(player) {
    if (player.hand.length === 0) {
      this.addLog(`${player.name} hat alle Karten ausgelegt - Runde endet!`);
      this.finishRound(player.id);
    }
  }

  /**
   * Aufgeben per Konsens: Ein Spieler stimmt fürs Aufgeben der laufenden Runde
   * (Toggle). Erst wenn ALLE Menschen in `_consentHumans()` zustimmen, endet die Runde -
   * SOFORT für alle. Es gibt keinen Gewinner-Bonus für irgendwen; alle Spieler
   * werden wie normale Mitspieler gewertet (Ausgelegtes minus Resthand). So kann
   * niemand die Runde im Alleingang beenden - alle aktiven Spieler werden gefragt.
   */
  toggleForfeitVote(playerId) {
    if (this.phase !== 'playing' && this.phase !== 'roundEnd') return { error: 'Es läuft gerade keine Partie.' };
    const p = this.players.find((x) => x.id === playerId && !x.isBot);
    if (!p) return { error: 'Nur Mitspieler am Tisch können aufgeben.' };
    if (!this._forfeitVotes) this._forfeitVotes = new Set();
    if (this._forfeitVotes.has(playerId)) this._forfeitVotes.delete(playerId);
    else this._forfeitVotes.add(playerId);
    const humans = this._consentHumans();
    if (this._forfeitVotes.has(playerId)) {
      this.addLog(`${p.name} möchte das Spiel aufgeben (${this._forfeitVotes.size}/${humans.length}).`);
    }
    this._evaluateForfeitVotes();
    this.broadcastState();
    return { ok: true };
  }

  _evaluateForfeitVotes() {
    if (!this._forfeitVotes) this._forfeitVotes = new Set();
    const humans = this._consentHumans();
    if (humans.length === 0 || !humans.every((h) => this._forfeitVotes.has(h.id))) return;
    this._forfeitGame();
  }

  /** All active players agreed to give up the whole MATCH. Ends the game right
   *  away and shows the final standings (current cumulative totals). It is an
   *  abort: no official winner and NOT recorded as a completed game. */
  _forfeitGame(logText = '🏳️ Spiel einvernehmlich aufgegeben - alle waren einverstanden. Partie beendet.') {
    this._forfeitVotes = new Set();
    clearTimeout(this._turnTimer);
    this._turnTimer = null;
    this.turnDeadline = null;
    clearTimeout(this._botTimer);
    this.paused = false;
    this.phase = 'gameOver';
    const currentIds = new Set(this.players.map((p) => p.id));
    const finalTotals = {};
    for (const [pid, s] of Object.entries(this.totals || {})) {
      if (currentIds.has(pid)) finalTotals[pid] = s;
    }
    this.gameOverInfo = {
      gameOver: true,
      forfeited: true,
      winnerId: null,
      finalTotals,
      totalTurns: this.gameTurnCount || 0,
      totalRounds: this.roundNumber || 0,
    };
    this.addLog(logText);
    // Abgebrochene Spiele werden markiert - der Trainings-Loader überspringt
    // sie (halbe Partien lehren halbe Strategien).
    MoveLogger.flush(this, 'forfeit');
    this._endAttempt('abandoned', 'forfeit');
    this.broadcastState();
  }

  /** Kompatibilität: alter Direkt-Aufruf leitet jetzt auf die Abstimmung um. */
  forfeitRound(playerId) {
    return this.toggleForfeitVote(playerId);
  }

  // --- Rundenende / Wertung ------------------------------------------------

  finishRound(winnerId, options = {}) {
    this.phase = 'roundEnd';
    this._undoStack = [];
    const playersData = {};
    for (const p of this.players) {
      playersData[p.id] = { laidOutCards: p.laidOutCards, handCards: p.hand };
    }
    // "Hand aus": Der Gewinner hat im allerersten Zug der Runde (turnIndexInRound
    // war noch nie erhöht worden) seine komplette Hand ausgelegt und abgeworfen.
    // Gilt nur, wenn es überhaupt einen echten Gewinner gibt (nicht bei "Aufgeben").
    // "Hand aus": the winner had NOTHING laid out before this very turn -
    // the whole hand went down in one go. The old check (turnIndexInRound
    // === 0 = round ends on the very first turn of the round) was
    // practically never true, so the doubling rule and the hand-aus badge
    // never fired (player report).
    const winnerPlayer = winnerId ? this.players.find((p) => p.id === winnerId) : null;
    // Strict === false: the snapshot is guaranteed in real play (set at
    // round start and every turn change); anything undefined (hand-built
    // states) conservatively gives NO doubling.
    const isHandAus = !!(winnerPlayer && winnerPlayer._laidAtTurnStart === false);
    const roundResult = scoreRound(winnerId, playersData, { isHandAus, houseRules: this.houseRules });
    // Engine facts for the badges, next to the score breakdown: runs that
    // wrap K-A-2, the longest run, a swallowed 10+ card pile. Only the
    // engine knows them, and the record must carry them - Badges.js is a
    // pure function over the record.
    for (const p of this.players) {
      const b = roundResult[p.id] && roundResult[p.id].breakdown;
      if (!b) continue;
      let ringRuns = 0;
      let longestRun = 0;
      let royalSuit = null;
      for (const m of this.tableMelds) {
        if (m.ownerId !== p.id || m.type !== 'run' || !m.slots.length) continue;
        // Royal flush: 10-J-Q-K-A as REAL cards (no joker in those spots).
        const reals = m.slots.filter((sl) => sl.real).map((sl) => sl.real);
        if (['10', 'J', 'Q', 'K', 'A'].every((r) => reals.some((c) => c.rank === r))) {
          if (!royalSuit || reals[0].suit === 'S') royalSuit = reals[0].suit;
        }
        const first = m.slots[0].real ? m.slots[0].real.rank : m.slots[0].representsRank;
        // Slots run in ring order from the first rank; passing the Ace back
        // to the 2 means the window wraps.
        if (rankIndex(first) + m.slots.length > RANKS.length) ringRuns += 1;
        if (m.slots.length > longestRun) longestRun = m.slots.length;
      }
      b.ringRuns = ringRuns;
      b.longestRun = longestRun;
      b.bigPileTake = !!p._bigPileTake;
      // A full set: all eight cards of one rank (both decks) in one meld.
      b.fullSets = this.tableMelds.filter((m) => m.ownerId === p.id && m.type === 'set' && m.slots.length >= 8).length;
      b.acesLaid = (p.laidOutCards || []).filter((cd) => !cd.isJoker && cd.rank === 'A').length;
      b.jokerSwaps = p._jokerSwaps || 0;
      b.pileTakes = p._pileTakes || 0;
      b.turns = p._turns || 0;
      b.royalFlush = royalSuit; // suit letter, 'S' wins over others; null = none
    }
    this.totals = applyRoundScores(this.totals, roundResult);
    this.lastRoundResult = roundResult;
    this.lastRoundWinnerId = winnerId || null; // for the winner highlight
    this.lastRoundWasHandAus = isHandAus;

    // Cumulative per-game totals (shown as a toggle at game over)
    if (!this.gameStatsTotals) this.gameStatsTotals = {};
    for (const p of this.players) {
      const t = this.gameStatsTotals[p.id] || { pikDames: 0, jokers: 0 };
      t.pikDames += p.laidOutCards.filter((cd) => isPikDame(cd)).length;
      t.jokers += p.laidOutCards.filter((cd) => cd.isJoker).length;
      this.gameStatsTotals[p.id] = t;
    }

    // Statistiken für die Rundenanzeige (siehe publicState -> roundStats)
    this.lastRoundStats = this.players.map((p) => ({
      id: p.id,
      name: p.name,
      laidOutCount: p.laidOutCards.length,
      handCount: p.hand.length,
      // AUF DER HAND erwischt (Minuspunkte) - am Rundenende meist 0:
      pikDameCount: p.hand.filter((c) => c.rank === 'Q' && c.suit === 'S').length,
      jokerInHandCount: p.hand.filter((c) => c.isJoker).length,
      // AUSGELEGT (die interessante Zahl fuer die Runden-Tabelle):
      pikDameLaidOut: p.laidOutCards.filter((c) => isPikDame(c)).length,
      jokersLaidOut: p.laidOutCards.filter((c) => c.isJoker).length,
      meldsLaidOut: this.tableMelds.filter((m) =>
        m.slots.some((s) => p.laidOutCards.some((c) => (s.real ? s.real.id : s.joker.id) === c.id))
      ).length,
      // Per-card breakdown for the result overlay: plus lines from the melds,
      // minus lines from the hand (the winner's hand is empty). Grouped by
      // value class, so "why -125?" answers itself.
      laidLines: scoreLines(p.laidOutCards),
      handLines: scoreLines(p.hand),
    }));

    // Defensive Absicherung: checkGameOver bekommt NUR die Gesamtpunkte der
    // aktuell am Tisch sitzenden Spieler übergeben (nicht das komplette
    // this.totals-Objekt), damit niemals ein veralteter/verwaister Eintrag
    // (z. B. von einem Spieler, der das Spiel verlassen hat) versehentlich
    // ein vorzeitiges Spielende auslösen kann.
    const currentPlayerIds = new Set(this.players.map((p) => p.id));
    const totalsForGameOverCheck = {};
    for (const [pid, score] of Object.entries(this.totals)) {
      if (currentPlayerIds.has(pid)) totalsForGameOverCheck[pid] = score;
    }
    // "2 gegen 2": every seat is scored as above, the team sums decide the match.
    const teams = this.teams();
    const teamTotals = teams ? Teams.teamSums(teams, totalsForGameOverCheck) : null;
    this.addLog(
      `Rundenwertung: ${Object.entries(totalsForGameOverCheck)
        .map(([pid, score]) => `${this.players.find((p) => p.id === pid)?.name || pid}=${score}`)
        .join(', ')}${teams ? ` (${[0, 1].map((t) => `${this._teamLabel(t)}=${teamTotals[t]}`).join(', ')})` : ''}`
    );
    // Kartenhaus: the match is its one round, won by the human only with a star.
    const towerCfg = this.towerStage ? BotTower.stageConfig(this.towerStage, this.towerMonth) : null;
    let over;
    if (towerCfg && towerCfg.boss && this.bossFight) {
      // A boss floor: rounds follow until one side is down (BossFight.js).
      const fight = this.bossFight;
      const human = this.players.find((p) => !p.isBot);
      const bot = this.players.find((p) => p.isBot);
      const wasEnraged = fight.enraged;
      if (!fight.over) BossFight.roundEnd(fight, towerCfg.boss, { myHand: human ? sumValues(human.hand) : 0, bossHand: bot ? sumValues(bot.hand) : 0 });
      over = fight.over
        ? { gameOver: true, winnerId: fight.won ? human && human.id : bot && bot.id, finalTotals: totalsForGameOverCheck }
        : { gameOver: false };
      if (!fight.over && fight.enraged && !wasEnraged) this.addLog('Der Boss ist wütend: Seine Treffer zählen ab jetzt 25 % mehr.');
    } else if (towerCfg) {
      over = {
        gameOver: true,
        winnerId: BotTower.stageWinner(totalsForGameOverCheck, winnerId, this.players.find((p) => !p.isBot)?.id, towerCfg.handicap, BotTower.hasMod(towerCfg, 'goOut')),
        finalTotals: totalsForGameOverCheck,
      };
    } else if (teams) {
      // No single winner: winnerId stays null, so nothing credits one teammate alone.
      const t = checkTeamGameOver(teamTotals, this.houseRules);
      over = t.gameOver
        ? { gameOver: true, winnerId: null, teamMode: true, winnerTeam: t.winnerTeam, winnerIds: teams[t.winnerTeam].slice(), teams, teamTotals, teamNames: this.teamNames.slice(), targetScore: this.targetScore(), finalTotals: totalsForGameOverCheck }
        : { gameOver: false, tieBreak: !!t.tieBreak, tiedTeams: t.tieBreak ? [0, 1] : undefined, tiedScore: t.tiedScore };
    } else {
      over = checkGameOver(totalsForGameOverCheck, this.houseRules);
    }
    // Gleichstand an der Spitze: Es geht weiter. Ohne Ansage wirkt das wie
    // ein Fehler ("warum ist das Spiel nicht vorbei?").
    if (over.tieBreak) {
      const names = over.tiedTeams
        ? over.tiedTeams.map((t) => this._teamLabel(t)).join(' und ')
        : over.tiedIds
          .map((pid) => this.players.find((p) => p.id === pid)?.name || pid)
          .join(' und ');
      this.addLog(`Gleichstand bei ${over.tiedScore} Punkten (${names}) - es wird eine weitere Runde gespielt.`);
    }

    // Bots reagieren aufs Rundenende: der Sieger jubelt, der Rest grummelt
    // oder nimmt's mit Humor - alles dem Zufall überlassen.
    if (winnerId) {
      this.maybeBotEmote(winnerId, '🎉', 0.5, { force: true });
      // Ein Hand-aus (im allerersten Zug ausgemacht) verblüfft den Tisch.
      if (this.lastRoundWasHandAus) {
        this.botsReact(winnerId, '😲', 0.6, { force: true });
      } else {
        for (const p of this.players) {
          if (p.isBot && p.id !== winnerId) {
            this.maybeBotEmote(p.id, Math.random() < 0.5 ? '😤' : '😂', 0.25, { force: true });
          }
        }
      }
    }

    this._roundEndQuip(winnerId, roundResult, over);
    // Context for human emotes: who got caught with the Queen, who won, who lost most.
    for (const p of this.players) {
      if ((((roundResult || {})[p.id] || {}).breakdown || {}).pikDameCount > 0) this._noteTableEvent('queen_caught', p.id);
    }
    if (winnerId) {
      const losers = this.players.filter((p) => p.id !== winnerId && roundResult && roundResult[p.id]);
      const worst = Math.min(...losers.map((p) => roundResult[p.id].roundScore));
      this._noteTableEvent('round_won', winnerId, losers.filter((p) => roundResult[p.id].roundScore === worst).map((p) => p.id));
    }

    this.lastRoundBets = this._resolveBets();
    // Runde in die Verlaufsaufzeichnung der laufenden Partie aufnehmen.
    this.roundHistory.push({
      roundNumber: this.roundNumber,
      dealerId: this.players[this.dealerIndex]?.id || null,
      winnerId,
      isHandAus,
      results: Object.fromEntries(
        Object.entries(roundResult).map(([pid, r]) => [pid, { roundScore: r.roundScore, breakdown: r.breakdown }])
      ),
      totalsAfter: { ...this.totals },
      bets: this.lastRoundBets,
      ...(teams ? { teamScores: Teams.teamSums(teams, Object.fromEntries(Object.entries(roundResult).map(([pid, r]) => [pid, r.roundScore]))), teamTotalsAfter: teamTotals } : {}),
    });

    if (over.gameOver) {
      this.phase = 'gameOver';
      this.gameOverInfo = {
        ...over,
        totalTurns: this.gameTurnCount || 0,
        totalRounds: this.roundNumber || 0,
        // Erzählte Schlüsselmomente der Partie (max 3, nach Dramatik):
        // strukturiert, der Client formatiert lokalisiert.
        highlights: this._collectHighlights(),
        funTitle: this._collectFunTitle(),
      };
      MoveLogger.flush(this); // persist human moves for imitation learning
      this.addLog(`Spiel beendet! Gewinner: ${over.teamMode ? this._teamLabel(over.winnerTeam) : this.players.find((p) => p.id === over.winnerId)?.name}`);

      this.lastGameRecord = {
        challengeDate: this.challengeDate || undefined,
        towerStage: this.towerStage || undefined,
        towerMonth: this.towerMonth || undefined,
        // A boss floor's verdict (BotTower.outcomeFromRecord): life left, rounds, who won.
        boss: this.bossFight ? { me: this.bossFight.me, boss: this.bossFight.boss, adds: this.bossFight.adds.slice(), round: this.bossFight.round, over: this.bossFight.over, won: this.bossFight.won } : undefined,
        // A seat given up mid-game counts as a bot from then on: no stats, XP or history for the leaver.
        players: this.players.map((p) => {
          const bot = p.isBot || !!p.leftGame;
          return { id: p.id, name: p.name, isBot: bot, leftGame: p.leftGame || undefined, botDifficulty: bot ? p.botDifficulty : undefined };
        }),
        rounds: this.roundHistory,
        finalTotals: this.totals,
        betHits: { ...this.betHits },
        winnerId: over.winnerId,
        // Team mode: both winners, the seating and the shared totals (Teams.isRecordWinner).
        ...(over.teamMode ? { teamMode: true, teams: over.teams, winnerIds: over.winnerIds, winnerTeam: over.winnerTeam, teamTotals: over.teamTotals, teamNames: over.teamNames, targetScore: over.targetScore } : {}),
        houseRules: this.houseRules,
        startedAt: this.gameStartedAt,
        finishedAt: Date.now(),
      };

      if (this.onGameOver) {
        const results = this.players
          .filter((p) => !p.isBot && !p.leftGame) // nur echte Spielerprofile persistieren
          .map((p) => {
            // Per-player facts for records & cumulative badge counters -
            // computed here because roundHistory lives in the manager.
            const facts = { bestRound: 0, pdLaid: 0, pdCaught: 0, jokersLaid: 0, handAusWins: 0,
              fullSets: 0, aceRounds: 0, jokerSwaps: 0, blitzRounds: 0, pileTakes: 0 };
            for (const round of this.roundHistory) {
              const r = round.results && round.results[p.id];
              const b = r && r.breakdown;
              if (r && r.roundScore > facts.bestRound) facts.bestRound = r.roundScore;
              if (b) {
                facts.pdLaid += b.pikDameLaidOut || 0;
                facts.pdCaught += b.pikDameCount || 0;
                facts.jokersLaid += b.jokersLaidOut || 0;
                facts.fullSets += b.fullSets || 0;
                if ((b.acesLaid || 0) >= Badges.ACES_ROUND) facts.aceRounds += 1;
                facts.jokerSwaps += b.jokerSwaps || 0;
                facts.pileTakes += b.pileTakes || 0;
                if (round.winnerId === p.id && b.turns > 0 && b.turns <= Badges.BLITZ_TURNS) facts.blitzRounds += 1;
              }
              if (round.isHandAus && round.winnerId === p.id) facts.handAusWins += 1;
            }
            // A team win counts for both teammates; the score stays the player's own.
            const won = Teams.isRecordWinner(over, p.id);
            // Last place (ties at the bottom included) feeds the "red lantern" streak;
            // with two teams the losing team is last.
            const lowest = Math.min(...this.players.map((pl) => this.totals[pl.id] || 0));
            facts.lastPlace = over.teamMode ? !won : p.id !== over.winnerId && (this.totals[p.id] || 0) <= lowest;
            Object.assign(facts, Badges.matchFacts(this.lastGameRecord, p.id));
            return { id: p.id, name: p.name, score: this.totals[p.id] || 0, won, facts };
          });
        try {
          this.onGameOver(results, this.lastGameRecord);
        } catch (e) {
          this.addLog(`Statistik konnte nicht gespeichert werden: ${e.message}`);
        }
      }
      this._endAttempt('finished');
    } else if (isHandAus) {
      // Die Verdopplung ist eine OPTIONALE Hausregel (handAusDoubles, standardmäßig
      // AUS). Das Protokoll behauptete sie bisher unabhängig davon - die Wertung
      // selbst war immer korrekt gesperrt (Spieler-Report). Ohne die Regel bleibt
      // "Hand aus" die reine Leistungsmeldung, ohne Punktversprechen.
      const doubles = !!(this.houseRules && this.houseRules.handAusDoubles);
      this.addLog(
        doubles
          ? `Hand aus! Die komplette Rundenwertung wird verdoppelt.`
          : `Hand aus! ${winnerPlayer ? winnerPlayer.name : '?'} hat die komplette Hand in einem Zug ausgelegt.`
      );
    }
    // The match goes on: what this round decided is due now, not at the match's end.
    // Humans who stay only; the tutorial and the Kartenhaus award no match badges.
    if (!over.gameOver && this.onRoundEnd && !this.tutorialMode && !this.towerStage) {
      try {
        this.onRoundEnd({
          players: this.players.filter((p) => !p.isBot && !p.leftGame).map((p) => ({ id: p.id, name: p.name })),
          rounds: this.roundHistory,
        });
      } catch (e) {
        this.addLog(`Abzeichen der Runde konnten nicht vergeben werden: ${e.message}`);
      }
    }
    // The tutorial ends with the scoring of round 1, its attempt with it.
    if (this.tutorialMode && this.roundNumber === 1) this._endAttempt('finished');
    this.broadcastState();
  }

  /**
   * Startet eine neue Partie mit denselben (noch vorhandenen) Spielern:
   * Gesamtpunkte, Rundenzählung und Verlaufsaufzeichnung werden
   * zurückgesetzt, Sitzplätze/Namen bleiben erhalten.
   */
  /** Lobby readiness (game start AND rematch): toggles the caller's flag.
   *  With more than one connected human at the table, the game only starts
   *  once everyone confirmed - nobody gets yanked into round 1 mid-coffee. */
  markLobbyReady(playerId) {
    if (this.phase !== 'lobby') return { error: 'Bereitschaft gibt es nur in der Lobby.' };
    const p = this.players.find((x) => x.id === playerId && !x.isBot);
    if (!p) return { error: 'Nur Mitspieler am Tisch können sich bereit melden.' };
    if (!this._lobbyReady) this._lobbyReady = new Set();
    if (this._lobbyReady.has(playerId)) {
      this._lobbyReady.delete(playerId);
      this.addLog(`${p.name} ist doch noch nicht bereit.`);
    } else {
      this._lobbyReady.add(playerId);
      this.addLog(`${p.name} ist bereit.`);
    }
    this.broadcastState();
    return { ok: true };
  }

  /** Start gate: with 2+ connected humans everyone must be ready.
   *  minHumans: a Stammtisch is a group table and never starts with one human. */
  lobbyStartGate({ minHumans = 1 } = {}) {
    if (this.phase !== 'lobby') return {};
    // Count SEATED humans, not just connected ones: a player who minimised the
    // app (and thus dropped the socket) must still actively press 'ready' -
    // the game does not start behind their back. If they never return, the
    // lobby takeover below frees their seat so the table is not stuck forever.
    const humans = this.players.filter((p) => !p.isBot);
    if (humans.length < minHumans) {
      return { error: `Am Stammtisch braucht es mindestens ${minHumans} Spieler - teile den Code, damit jemand dazukommt.` };
    }
    if (humans.length <= 1) return {};
    const ready = humans.filter((h) => this._lobbyReady && this._lobbyReady.has(h.id)).length;
    if (ready < humans.length) {
      return { error: `Noch nicht alle bereit (${ready}/${humans.length}).` };
    }
    return {};
  }

  /**
   * The 3 most dramatic moments of the match, from roundHistory: a caught
   * Queen (-100) beats everything, then 'Hand aus', then a melded Queen,
   * then the single best round score. One entry per type, ordered by round.
   */
  /** Cosmetic points popup event (client renders it; never gameplay). */
  _pointsEvent(playerId, points, queen) {
    if (!points) return;
    this._pointsSeq = (this._pointsSeq || 0) + 1;
    this.lastPointsEvent = { seq: this._pointsSeq, playerId, points, queen: !!queen };
  }

  /** Tongue-in-cheek anti-award: who caught the Queen most this match. */
  _collectFunTitle() {
    const caught = new Map();
    for (const round of this.roundHistory || []) {
      for (const [pid, r] of Object.entries(round.results || {})) {
        const n = r && r.breakdown && r.breakdown.pikDameCount;
        if (n) caught.set(pid, (caught.get(pid) || 0) + n);
      }
    }
    let best = null;
    for (const [pid, n] of caught) if (!best || n > best.n) best = { pid, n };
    if (!best) return null;
    const p = this.players.find((pl) => pl.id === best.pid);
    return p ? { type: 'queenMagnet', name: p.name, count: best.n } : null;
  }

  _collectHighlights() {
    const nameOf = (pid) => {
      const p = this.players.find((pl) => pl.id === pid);
      return p ? p.name : '?';
    };
    const found = [];
    let bestRound = { score: -Infinity };
    for (const round of this.roundHistory || []) {
      for (const [pid, r] of Object.entries(round.results || {})) {
        const b = r && r.breakdown;
        if (!b) continue;
        if (b.pikDameCount > 0 && !found.some((h) => h.type === 'queenCaught')) {
          found.push({ type: 'queenCaught', round: round.roundNumber, name: nameOf(pid), drama: 4 });
        }
        if (b.pikDameLaidOut > 0 && !found.some((h) => h.type === 'queenLaid')) {
          found.push({ type: 'queenLaid', round: round.roundNumber, name: nameOf(pid), drama: 2 });
        }
        if (r.roundScore > bestRound.score) {
          bestRound = { type: 'bestRound', round: round.roundNumber, name: nameOf(pid), score: r.roundScore, drama: 1 };
        }
      }
      if (round.isHandAus && round.winnerId && !found.some((h) => h.type === 'handAus')) {
        found.push({ type: 'handAus', round: round.roundNumber, name: nameOf(round.winnerId), drama: 3 });
      }
    }
    if (bestRound.score > 0) found.push(bestRound);
    return found
      .sort((a, b) => b.drama - a.drama)
      .slice(0, 3)
      .sort((a, b) => a.round - b.round)
      .map(({ drama, ...h }) => h);
  }

  prepareRematch() {
    const gi = this.gameOverInfo;
    // Team mode: the winning team's top scorer deals.
    const lastWinnerId = gi && gi.teamMode && Array.isArray(gi.winnerIds)
      ? gi.winnerIds.slice().sort((a, b) => ((gi.finalTotals || {})[b] || 0) - ((gi.finalTotals || {})[a] || 0))[0] || null
      : gi ? gi.winnerId : null;
    this._lobbyReady = new Set(); // Revanche: alle melden sich frisch bereit
    this.gameStatsTotals = {};
    this.totals = {};
    for (const p of this.players) this.totals[p.id] = 0;
    this.gameOverInfo = null;
    this.gameTurnCount = 0;
    this.lastRoundResult = null;
    this.lastRoundStats = null;
    this._turnsWithoutMeld = 0;
    this.lastRoundWasHandAus = false;
    this.roundHistory = [];
    this.lastRoundBets = [];
    this.betHits = {};
    this.lastGameRecord = null;
    this.gameStartedAt = null;
    this.phase = 'lobby';
    this.roundNumber = 0;
    this.dealerIndex = 0;
    this.explicitDealerSet = false;
    // Whoever gave the last match up is not at the rematch: a lobby bot takes the seat.
    if (this.players.some((p) => p.leftGame)) {
      for (const p of this.players) if (p.leftGame) delete this.totals[p.id];
      if (this.teamMode) {
        // A fresh bot on the very seat: the teams stay as they were.
        this.players.forEach((p, i) => { if (p.leftGame) this.players[i] = this._createBot(); });
      } else {
        this.players = this.players.filter((p) => !p.leftGame);
      }
      this.syncLobbyBots();
    }
    // The winner deals the rematch, so the lucky cut goes to someone else.
    // Not in the challenge: its retry must replay round 1 identically.
    const winnerIdx = this.players.findIndex((p) => p.id === lastWinnerId);
    if (winnerIdx >= 0 && !this.challengeDate) {
      this.dealerIndex = winnerIdx;
      this.explicitDealerSet = true;
    }
    this.broadcastState();
  }

  // --- Validierung -----------------------------------------------------------

  /** Bots on the table that belong to a connected human? No - just the humans
   *  who are currently connected (host succession). */
  _connectedHumans() {
    return this.players.filter((p) => !p.isBot && p.connected);
  }

  /** Humans the ready, pause and forfeit gates wait for: connected, or gone for
   *  less than the takeover grace (a minimised app is no consent). The pending
   *  takeover clock counts too: a restart re-arms it for seats live at SIGTERM. */
  _consentHumans() {
    return this.players.filter((p) => !p.isBot && !p.leftGame
      && (!this.isBotControlled(p) || !!(this._takeoverTimers && this._takeoverTimers.has(p.id))));
  }

  /** A laid/attached Pik Dame electrifies the table (same reaction wherever it
   *  happens - melded or laid off). */
  _celebratePikDame(playerId) {
    this._noteTableEvent('queen_laid', playerId);
    this.maybeBotQuip(playerId, 'queen_laid', 0.45);
    this.maybeBotEmote(playerId, '🎉', 0.3, { force: true, fast: true, minHand: 3 });
    this.botsReact(playerId, '😱', 0.4, { force: true, fast: true, minHand: 3 });
  }

  /** In-game pause by unanimous consent. Toggling a vote; once every human in
   *  `_consentHumans()` agrees the game pauses (or, while paused, resumes). Bots, the turn
   *  timer and all turn actions are frozen while paused. */
  togglePauseVote(playerId) {
    if (this.phase !== 'playing') return { error: 'Pause gibt es nur im laufenden Spiel.' };
    const p = this.players.find((x) => x.id === playerId && !x.isBot);
    if (!p) return { error: 'Nur Mitspieler am Tisch können pausieren.' };
    if (!this._pauseVotes) this._pauseVotes = new Set();
    if (this._pauseVotes.has(playerId)) this._pauseVotes.delete(playerId);
    else this._pauseVotes.add(playerId);
    this._evaluatePauseVotes();
    this.broadcastState();
    return { ok: true };
  }

  _evaluatePauseVotes() {
    if (!this._pauseVotes) this._pauseVotes = new Set();
    const humans = this._consentHumans();
    if (humans.length === 0 || !humans.every((h) => this._pauseVotes.has(h.id))) return;
    this.paused = !this.paused;
    this._pauseVotes = new Set();
    if (this.paused) {
      clearTimeout(this._turnTimer);
      this._turnTimer = null;
      this.turnDeadline = null;
      clearTimeout(this._botTimer);
      this.addLog('⏸️ Spiel pausiert - alle waren einverstanden.');
    } else {
      this.addLog('▶️ Spiel fortgesetzt.');
      this.maybeRunBotTurn(); // re-arms the timer and continues a bot turn if due
    }
  }

  assertTurn(playerId, expectedPhase) {
    if (this.phase !== 'playing') return { error: 'Es läuft gerade keine Runde.' };
    if (this.paused) return { error: 'Das Spiel ist pausiert.' };
    const cp = this.currentPlayer();
    if (!cp || cp.id !== playerId) return { error: 'Du bist nicht am Zug.' };
    if (expectedPhase === 'draw' && this.turnPhase !== 'draw') {
      return { error: 'Du hast bereits gezogen.' };
    }
    if (expectedPhase === 'meld' && this.turnPhase !== 'meld') {
      return { error: 'Du musst zuerst eine Karte ziehen.' };
    }
    return null;
  }

  // --- Bot-Steuerung -----------------------------------------------------------

  /** Optional house rule: a per-turn countdown for HUMANS. When it runs
   *  out, the bot logic finishes that one turn (transparent log line);
   *  the table never stalls on a daydreamer. Bots are untouched - they
   *  act on their own timer anyway. Zero server ticks: one timeout per
   *  turn, the deadline is broadcast for the client-side countdown. */
  _armTurnTimer() {
    clearTimeout(this._turnTimer);
    this._turnTimer = null;
    this.turnDeadline = null;
    const secs = (this.houseRules && this.houseRules.turnTimerSeconds) || 0;
    if (!secs || this.phase !== 'playing' || this.paused) return;
    const cp = this.currentPlayer();
    // No countdown for bots, bot-controlled seats OR disconnected humans:
    // during the takeover grace the seat is protected by ITS clock - a
    // 30/60s turn timer must never fire before the 75s grace does.
    if (!cp || cp.isBot || !cp.connected || this.isBotControlled(cp)) return;
    this.turnDeadline = Date.now() + secs * 1000;
    const forId = cp.id;
    this._turnTimer = setTimeout(() => this._onTurnTimeout(forId), secs * 1000);
    if (this._turnTimer.unref) this._turnTimer.unref();
  }

  _onTurnTimeout(playerId) {
    this._turnTimer = null;
    this.turnDeadline = null;
    if (this.phase !== 'playing') return;
    const cp = this.currentPlayer();
    if (!cp || cp.id !== playerId || cp.isBot) return;
    // A stale timer from before a disconnect must not preempt the grace
    // window - the takeover logic owns disconnected seats.
    if (!cp.connected) return;
    this.addLog(`⏰ Zeit abgelaufen - der Zug von ${cp.name} wird automatisch zu Ende gespielt.`);
    this.runBotTurn(playerId, { forced: true });
  }

  maybeRunBotTurn() {
    if (this.paused) return; // frozen while paused
    this._armTurnTimer();
    if (this.phase !== 'playing') return;
    const cp = this.currentPlayer();
    if (!cp || !this.isBotControlled(cp)) return;
    // Immer nur EIN pendender Timer pro Spiel - und beim Loeschen der
    // Session wird er via destroy() abgebrochen, damit keine Referenzen
    // auf verwaiste Spiele haengen bleiben (RAM-Hygiene bei vielen Sessions).
    clearTimeout(this._botTimer);
    this._botTimer = setTimeout(() => {
      // ONNX runtime path is opt-in (PIKDAME_ONNX=1) and fully guarded: any
      // failure falls back to the normal synchronous heuristic turn. With the
      // flag off this is byte-for-byte the previous behaviour.
      if (this._botTurnUsesOnnx(cp)) {
        this._runBotTurnWithOnnx(cp.id).catch(() => {
          try { this.runBotTurn(cp.id); } catch (e) { /* swallow */ }
        });
      } else {
        this.runBotTurn(cp.id);
      }
    }, (700 + Math.random() * 600) * botPaceFactor(this.houseRules));
    if (this._botTimer.unref) this._botTimer.unref();
  }

  /** Only Zen plays the net: the medium model was as strong as zen (measured),
   *  so the lower levels stay heuristic and form a ladder. The daily challenge
   *  is always heuristic, so its board stays comparable. */
  _botTurnUsesOnnx(cp) {
    if (this.challengeDate || this._seatLevel(cp) !== 'zen') return false;
    const OnnxPolicy = require('./OnnxPolicy');
    // Team tables only with a model that reads the team features (encoder v2); v1 keeps the heuristic.
    return OnnxPolicy.enabled() && (!this.teamMode || OnnxPolicy.supportsTeams('zen'));
  }

  /** The level a seat plays: a bot its own; a human's stand-in Zen, at a team table the table's level. */
  _seatLevel(cp) {
    return this.teamMode && !cp.isBot && !cp.botDifficulty ? this._tableBotLevel() : botDifficultyOf(cp);
  }

  /**
   * ONNX-assisted bot turn: reuses the externalDiscard='pause' seam so the
   * (async) model can choose the discard, then resumes. Guarded end to end;
   * on any miss it falls through to the heuristic discard. Only ever invoked
   * when PIKDAME_ONNX is set.
   */
  async _runBotTurnWithOnnx(botId, opts = {}) {
    const cp = this.players.find((p) => p.id === botId);
    if (!cp) return;
    // opts.forced (server tooling only, like runBotTurn): the net plays a human seat.
    const controlled = () => !!opts.forced || this.isBotControlled(cp);
    const OnnxPolicy = require('./OnnxPolicy');
    const difficulty = this._seatLevel(cp);
    // Draw-source decision via the model (only when taking the pile is legal).
    try {
      const SE = StateEncoder;
      if (SE.pileTakeLegal(this, botId)) {
        const src = await OnnxPolicy.chooseDrawSource(this, botId, difficulty);
        if (!controlled()) return; // a human took the seat while the model thought
        if (src === 'drawPile' || src === 'discardPile') cp.forcedDrawSource = src;
      }
    } catch (e) {
      // heuristic draw
    }
    const prev = cp.externalDiscard;
    cp.externalDiscard = 'pause';
    this._agentAwaitingDiscard = null;
    try {
      this.runBotTurn(botId, { forced: !!opts.forced });
    } finally {
      cp.externalDiscard = prev;
    }
    const pending = this._agentAwaitingDiscard;
    this._agentAwaitingDiscard = null;
    if (!pending || pending.botId !== botId) return; // turn already resolved (went out etc.)
    let chosen = null;
    try {
      chosen = await OnnxPolicy.chooseDiscardCard(this, botId, difficulty);
    } catch (e) {
      chosen = null;
    }
    // Taken over meanwhile: the human discards themselves.
    if (!controlled() || this.phase !== 'playing' || this.currentPlayer()?.id !== botId) return;
    if (!chosen) {
      // Heuristic fallback for the discard among the legal ids.
      const legal = pending.legalIds
        .map((id) => cp.hand.find((c) => c.id === id))
        .filter(Boolean);
      chosen = require('./Bot').chooseDiscard(cp.hand, this.tableMelds.filter((m) => m.ownerId !== botId), {
        difficulty,
      }) || legal[0];
    }
    if (chosen && cp.hand.find((c) => c.id === chosen.id)) {
      this.discard(botId, chosen.id);
    }
  }

  /** Bricht pendende Timer ab - wird beim Entfernen der Session aufgerufen. */
  destroy() {
    this._destroyed = true;
    this._pendingBroadcast = false;
    clearTimeout(this._botTimer);
    clearTimeout(this._turnTimer);
    clearTimeout(this._cutTimer);
    if (this._takeoverTimers) {
      for (const t of this._takeoverTimers.values()) clearTimeout(t);
      this._takeoverTimers.clear();
    }
    this._botTimer = null;
    for (const t of this._emoteTimers) clearTimeout(t);
    this._emoteTimers.clear();
  }

  /**
   * Bots reagieren mit Emotes auf das Spielgeschehen - aber unberechenbar:
   * nur mit gegebener Wahrscheinlichkeit, leicht zeitversetzt (300-1800ms,
   * wie echtes Zögern) und pro Bot höchstens alle 5 Sekunden.
   */
  maybeBotEmote(botId, emoji, chance, opts = {}) {
    if (!this.onBotEmote) return;
    const bot = this.players.find((p) => p.id === botId);
    if (!bot || !bot.isBot) return;
    // A bot on the verge of going out (fewer than opts.minHand cards) stays
    // quiet - used for Pik-Dame highlights, where a near-winning bot
    // celebrating or gasping looks off.
    if (opts.minHand && (bot.hand ? bot.hand.length : 0) < opts.minHand) return;
    if (Math.random() > chance) return;
    const now = Date.now();
    // Highlights (Pik Dame! Rundenende!) duerfen die Drosselung durchbrechen,
    // Alltags-Reaktionen (Grummeln, Bluff) bleiben auf max. 1 pro 5s je Bot.
    if (!opts.force && now - (this._lastBotEmote[botId] || 0) < 5000) return;
    this._lastBotEmote[botId] = now;
    // Highlights im Moment des Geschehens (Pik Dame!, Glücksgriff) nutzen ein
    // kurzes Fenster - mit bis zu 1,8s wirkte die Reaktion 'nach dem Zug'
    // (Spieler-Feedback). Antworten auf menschliche Emotes dürfen träger sein:
    // gesehen, kurz überlegt, reagiert.
    const delay = this._emoteDelayForTest !== undefined
      ? this._emoteDelayForTest
      : opts.fast
        ? 150 + Math.random() * 550
        : opts.reply
          ? 700 + Math.random() * 1500
          : 300 + Math.random() * 1500;
    const t = setTimeout(() => {
      this._emoteTimers.delete(t);
      // Still a bot? A human may have taken the seat over in the meantime.
      if (this.players.some((p) => p.id === botId && p.isBot)) this.onBotEmote(botId, emoji);
    }, delay);
    this._emoteTimers.add(t);
  }

  /**
   * Social layer: at most ONE bot answers a HUMAN emote (bots never answer
   * bots - no cascades), with a table-wide 8s cooldown. Who answers and with
   * what comes from EmoteReplies.planReply: recent table events first (the
   * beaten bot grumbles, the caught bot blushes), then the bot at turn for
   * ⏳/👀, else a random bot from the base pool.
   */
  respondToHumanEmote(senderId, emoji) {
    const sender = this.players.find((p) => p.id === senderId);
    if (!sender || sender.isBot) return;
    const now = Date.now();
    if (now - (this._lastEmoteReplyAt || 0) < 8000) return;
    const current = this.currentPlayer && this.phase === 'playing' ? this.currentPlayer() : null;
    const r = EmoteReplies.planReply({
      emoji,
      senderId,
      bots: this.players.filter((p) => p.isBot).map((p) => p.id),
      currentBotId: current && current.isBot ? current.id : null,
      events: this._tableEvents,
      now,
      sameTeam: (a, b) => this.teamMode && this.teamOf(a) !== null && this.teamOf(a) === this.teamOf(b),
    });
    if (!r || !r.botId) return;
    this._lastEmoteReplyAt = now;
    this.maybeBotEmote(r.botId, r.emoji, r.chance, { force: true, reply: true });
  }

  /** Remembers a table moment a human emote may refer to (EmoteReplies). */
  _noteTableEvent(kind, actorId, victimIds) {
    if (!actorId) return;
    this._tableEvents = EmoteReplies.pushEvent(this._tableEvents, { kind, actorId, victimIds: victimIds || [], at: Date.now() });
  }

  /** A bot says a short line - rare on purpose: a chance per moment and one
   *  line per table every QUIP_GAP_MS at most. The client may mute them. */
  maybeBotQuip(botId, moment, chance) {
    if (!this.onBotQuip || !isQuipMoment(moment)) return;
    const bot = this.players.find((p) => p.id === botId);
    if (!bot || !bot.isBot) return;
    const now = Date.now();
    if (now - (this._lastQuipAt || 0) < GameManager.QUIP_GAP_MS) return;
    if (Math.random() > chance) return;
    this._lastQuipAt = now;
    const delay = this._emoteDelayForTest !== undefined ? this._emoteDelayForTest : 400 + Math.random() * 900;
    const t = setTimeout(() => {
      this._emoteTimers.delete(t);
      if (this.players.some((p) => p.id === botId && p.isBot)) this.onBotQuip(botId, moment);
    }, delay);
    if (t.unref) t.unref();
    this._emoteTimers.add(t);
  }

  /** One line per round end at most: a bot's match win, else its round win
   *  ("Hand aus" first), else a bot caught with the Queen of Spades. */
  _roundEndQuip(winnerId, roundResult, over) {
    if (over && over.gameOver) {
      // Team mode: a bot of the winning team speaks for it.
      const speaker = over.teamMode ? (over.winnerIds || []).find((id) => this.players.some((p) => p.id === id && p.isBot)) : over.winnerId;
      this.maybeBotQuip(speaker, 'game_win', 0.7);
      return;
    }
    const winner = this.players.find((p) => p.id === winnerId);
    if (winner && winner.isBot) {
      if (this.lastRoundWasHandAus) this.maybeBotQuip(winnerId, 'hand_aus', 0.8);
      else this.maybeBotQuip(winnerId, 'round_win', 0.35);
      return;
    }
    const caught = this.players.find((p) => p.isBot && ((((roundResult || {})[p.id] || {}).breakdown || {}).pikDameCount || 0) > 0);
    if (caught) this.maybeBotQuip(caught.id, 'queen_caught', 0.5);
  }

  /** Alle Bots AUSSER excludeId reagieren mit gegebener Chance. */
  botsReact(excludeId, emoji, chance, opts = {}) {
    for (const p of this.players) {
      if (p.isBot && p.id !== excludeId) this.maybeBotEmote(p.id, emoji, chance, opts);
    }
  }

  /**
   * Serialisiert den kompletten Spielzustand als plain JSON (alle Felder
   * sind bewusst reine Datenobjekte - Karten, Slots, Melds). Transiente
   * Felder (Callbacks, Timer) werden ausgelassen.
   */
  /**
   * SECURITY: remove all external-control fields from a game and its seats.
   * These fields (forcedDrawSource, externalDiscard, mcts* flags) may only be
   * set by the server's own training/inference code. They only ever choose
   * among LEGAL actions and never expose hidden state, but to be safe they are
   * scrubbed on restore and never persisted, so no crafted snapshot can inject
   * them. Used by deserialize().
   */
  static _sanitizeControlFields(game) {
    for (const p of game.players || []) {
      for (const f of SEAT_CONTROL_FIELDS) delete p[f];
    }
    game._agentAwaitingDiscard = null;
    game._noMcts = false;
  }

  serialize() {
    const state = {};
    for (const [key, value] of Object.entries(this)) {
      // Transiente Laufzeit-Felder gehören NICHT in den Snapshot:
      // _emoteTimers ist ein Set (würde in JSON zu {} degenerieren und nach
      // dem Restore '.add is not a function' werfen), _lastBotEmote ist nur
      // eine Drossel-Uhr, onBotEmote ein Hook.
      if (
        key === 'broadcast' ||
        key === 'onGameOver' ||
        key === 'onRoundEnd' ||
        key === 'onBotEmote' ||
        key === 'onBotQuip' ||
        key === 'tableBirthday' ||
        key === 'onAttemptEnd' ||
        key === '_lastQuipAt' ||
        key === '_botTimer' ||
        key === '_turnTimer' ||
        key === '_cutTimer' ||
        key === '_emoteTimers' ||
        key === '_takeoverTimers' ||
        key === '_nextRoundReady' ||
        key === '_lobbyReady' ||
        key === '_pauseVotes' ||
        key === '_forfeitVotes' ||
        key === '_agentAwaitingDiscard' ||
        key === '_noMcts' ||
        key === '_moveLog' ||
        key === '_pendingBroadcast' ||
        key === '_undoStack' ||
        key === '_undoBatch' ||
        key === '_teamNameChanges' ||
        key === '_lastBotEmote' ||
        key === '_tableEvents'
      ) continue;
      if (typeof value === 'function') continue;
      state[key] = value;
    }
    // Never persist per-seat external-control fields either.
    if (Array.isArray(state.players)) {
      state.players = state.players.map((p) => {
        const clean = { ...p };
        for (const f of SEAT_CONTROL_FIELDS) delete clean[f];
        return clean;
      });
    }
    return state;
  }

  /**
   * Spielt einen serialisierten Zustand in eine frische Instanz ein
   * (Deployment-Neustart). Alle Spieler gelten danach als getrennt - Bots
   * übernehmen, bis die Menschen per Reconnect zurückkommen; ein evtl.
   * laufender Bot-Zug wird wieder angestoßen.
   */
  deserialize(state) {
    Object.assign(this, state);
    this._undoStack = []; // transient: an undo window never survives a restart
    this._undoBatch = false;
    // A snapshot taken while a broadcast was queued held `true`: the table never sent its state again.
    this._pendingBroadcast = false;
    // SECURITY: strip every external-control field that could otherwise be
    // smuggled in via a tampered/persisted snapshot. These fields let an
    // external policy PICK among legal actions (they never expose hidden
    // cards, so they cannot reveal information), but they must only ever be
    // set by the server's own training/inference code - never survive a
    // restore. We wipe them from all seats and clear the game-level flags.
    GameManager._sanitizeControlFields(this);
    // Every human is disconnected after a restart; re-arm the takeover clocks
    // (lost with the process). Mark first: a seat that was live at SIGTERM got
    // no clock, so a restored challenge lost its hold and was cleaned up.
    for (const p of this.players || []) {
      if (!p.isBot) p.connected = false;
    }
    for (const p of this.players || []) {
      if (!p.isBot && !p.leftGame) this._scheduleTakeover(p.id);
    }
    // A snapshot from before the round bet: no window may open mid-round at deploy.
    for (const p of this.players || []) if (p.betClosed === undefined) p.betClosed = true;
    this._armTurnTimer(); // fresh deadline for a restored running turn
    // Neustart mitten im Abheben: Nach dem Restore gelten alle Spieler als
    // getrennt - niemand könnte die Stelle wählen. Automatisch abheben, damit
    // der Tisch sofort spielbereit ist, wenn die Menschen zurückkommen.
    this._cutTimer = null; // JSON hat den Timer zu einem toten Objekt degradiert
    if (this.phase === 'cutting') this._autoCut('Server-Neustart');
    // Transiente Felder IMMER frisch initialisieren: bereits gespeicherte
    // Snapshots (vor diesem Fix) enthalten _emoteTimers als {} - ohne diese
    // Zeilen wuerde der erste Bot-Emote nach einem Server-Neustart mit
    // '_emoteTimers.add is not a function' scheitern.
    this._emoteTimers = new Set();
    this._lastBotEmote = {};
    this._tableEvents = [];
    this._lastQuipAt = 0;
    this._botTimer = null;
    // Older snapshots have no team names; a restored name passes the cleaner again.
    this.teamNames = [0, 1].map((t) => (Array.isArray(this.teamNames) && sanitizeName(this.teamNames[t]).trim()) || null);
    this._teamNameChanges = [[], []];
    this.maybeRunBotTurn();
  }

  /**
   * Ein Platz wird von der Bot-Logik gesteuert, wenn es entweder ein echter
   * Bot ist, ODER ein menschlicher Spieler gerade die Verbindung verloren hat
   * (Reconnect-Robustheit: der Tisch blockiert nicht, bis er zurückkehrt).
   */
  /** Challenge, tutorial and Kartenhaus are single-player experiences. */
  /** Randomness of bot decisions (easy bots). Kartenhaus floors derive it from
   *  the deal, so a floor plays the same for the same moves (seed proofs). */
  _botRandom(tag) {
    if (!this.towerStage || typeof this.deckSeed !== 'number') return Math.random();
    const key = `${this.deckSeed}|${this.roundNumber}|${this.turnIndexInRound}|${this.currentPlayerIndex}|${tag}`;
    let h = 0x811c9dc5; // FNV-1a over the key, then one mulberry32 draw
    for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 0x01000193);
    return seededRandom(h >>> 0)();
  }

  isSoloMode() {
    return !!(this.challengeDate || this.tutorialMode || this.towerStage);
  }

  isBotControlled(player) {
    if (!player) return false;
    if (player.isBot) return true;
    // In Challenge/Tutorial uebernimmt NIEMALS ein Bot den menschlichen
    // Platz: Eine Bestenliste, in der ein Bot weitergespielt hat, waere
    // wertlos - und im Tutorial wuerde der Lernende beim Zurueckkommen ein
    // fremdes Spiel vorfinden. Stattdessen pausiert das Spiel und wird
    // notfalls abgebrochen (siehe _scheduleTakeover).
    if (this.isSoloMode()) return false;
    if (player.connected) return false;
    // Disconnected humans stay in control during the grace window.
    return !player.disconnectedAt || Date.now() - player.disconnectedAt >= GameManager.TAKEOVER_GRACE_MS;
  }

  /** One plan-and-execute pass of the bot's meld phase. Returns the number
   *  of cards that left the hand, or -1 if the round ended mid-pass. Called
   *  in a loop by runBotTurn: a discard-pile pickup lands the REST of the
   *  pile on the hand only AFTER the forced meld resolves, so a single
   *  pass missed freshly arrived combos (player report: three aces from a
   *  swallowed pile sat on the zen bot's hand until the round ended). */
  _runBotMeldPass(cp, botId, difficulty, passIndex) {
    let actions = 0;
    const meldPlan = Bot.planBotMelds(
      cp.hand,
      this.tableMelds.filter((m) => m.ownerId === botId).map((m) => ({ ...m, slots: m.slots.slice() })),
      { capMeldSize: cp.capMeldSize, mod3Trim: cp.mod3Trim }
    );

    // SOFORT-Regel: Enthält ein geplantes Meld die Pflichtkarte aus der
    // Ablagestapel-Aufnahme, muss es als ERSTES gelegt werden - sonst
    // blockiert der Guard alle anderen Aktionen.
    if (this.mustLayOffCardId) {
      meldPlan.newMelds.sort((a, b) => {
        const aHas = a.some((card) => card.id === this.mustLayOffCardId) ? 0 : 1;
        const bHas = b.some((card) => card.id === this.mustLayOffCardId) ? 0 : 1;
        return aHas - bHas;
      });
    }

    // Leichte Bots schieben das Auslegen oft auf (wie zögerliche Anfänger) -
    // außer eine Pflichtkarte MUSS gelegt werden.
    if (passIndex === 0 && difficulty === 'easy' && !this.mustLayOffCardId && this._botRandom('hold') < 0.4) {
      meldPlan.newMelds = [];
      meldPlan.layOffs = [];
    }

    for (const meldCards of meldPlan.newMelds) {
      const ids = meldCards.map((c) => c.id);
      let r = this.layoutMeld(botId, ids, {}, { byOrder: false });
      if (r && r.ambiguous) {
        // Bots brauchen keinen UI-Prompt - sie nehmen einfach die erste
        // (kanonische) Interpretation.
        r = this.layoutMeld(botId, ids, r.options[0].jokerAssignments);
      }
      if (r && !r.error) actions += ids.length;
      if (this.phase !== 'playing') return -1;
    }

    for (const lo of meldPlan.layOffs) {
      const stillHas = cp.hand.find((c) => c.id === lo.card.id);
      if (!stillHas) continue;
      let r = this.layOffCard(botId, lo.meldId, lo.card.id);
      if (r && r.ambiguous) {
        const choice = r.options[0];
        r = this.layOffCard(botId, lo.meldId, lo.card.id, choice.asSuit, choice.side);
      }
      if (r && !r.error) actions += 1;
      if (this.phase !== 'playing') return -1;
    }

    // Joker swaps: own hand cards that exactly match a joker in an OWN meld
    // are swapped in - the joker leaves the game, the hand card counts as
    // laid. Never the last hand card: it must be discarded (swapJoker refuses
    // it, findJokerSwaps does not plan it).
    for (const js of meldPlan.jokerSwaps || []) {
      const stillHas = cp.hand.find((c) => c.id === js.card.id);
      if (!stillHas) continue;
      const r = this.swapJoker(botId, js.meldId, js.card.id);
      if (r && !r.error) actions += 1;
      if (this.phase !== 'playing') return -1;
    }

    if (this.phase !== 'playing') return -1;
    return actions;
  }

  /** Guarantee the mandatory discard-pickup card gets laid this turn. Builds a
   *  fresh meld from the card plus a few hand cards (a valid meld provably
   *  exists - canUseDiscardTop checked it before the pickup). Returns true
   *  once it is laid. Only invoked in the rare case the greedy meld passes
   *  stranded it.
   *
   *  NEITHER a plain lay-off onto an existing meld NOR a joker swap can
   *  discharge the mandatory card anymore: both layOffCard and swapJoker
   *  refuse it outright now (see their comments) - either was a loophole
   *  that let the pickup's hand-combination justification go unused (player
   *  report, then extended by table decision to close swap too). A fresh
   *  meld via layoutMeld is the only remaining path, which is exactly what
   *  this fallback builds. */
  _forceLayMustCard(cp, botId) {
    const cardId = this.mustLayOffCardId;
    if (!cardId) return true;
    if (!cp.hand.some((c) => c.id === cardId)) return true; // already laid
    // build a fresh meld: the card plus 2-3 other hand cards. Any valid
    // 3-card run/set through the card is enough (longer runs contain one), and
    // layoutMeld only mutates on success, so failed tries are free.
    const tryMeld = (ids) => {
      let r = this.layoutMeld(botId, ids, {}, { byOrder: false });
      if (r && r.ambiguous && r.options && r.options[0]) {
        r = this.layoutMeld(botId, ids, r.options[0].jokerAssignments || {});
      }
      return !!(r && r.ok);
    };
    const others = cp.hand.filter((c) => c.id !== cardId).map((c) => c.id);
    for (let i = 0; i < others.length; i++) {
      for (let j = i + 1; j < others.length; j++) {
        if (tryMeld([cardId, others[i], others[j]])) return true;
        for (let k = j + 1; k < others.length; k++) {
          if (tryMeld([cardId, others[i], others[j], others[k]])) return true;
        }
      }
    }
    return false;
  }

  runBotTurn(botId, opts = {}) {
    if (this.phase !== 'playing') return;
    const cp = this.currentPlayer();
    if (!cp || cp.id !== botId) return;
    // opts.forced: turn-timer expiry lets the bot logic finish a HUMAN's
    // turn once - every rule check downstream still applies unchanged.
    if (!opts.forced && !this.isBotControlled(cp)) return;

    // Per-bot difficulty (adjustable in-game) with the house rule as default
    // Default (and thus also the stand-in for a temporarily replaced
    // human or a timed-out turn): the zen master - the strongest fair bot.
    // Team mode (fairness): a human seat's stand-in plays at the table's level, not as Zen.
    const difficulty = this._seatLevel(cp);
    // Kopie statt der echten Meld-Objekte: die Zieh-Planung unten rechnet mit
    // HYPOTHETISCHEN Haenden (u. a. 'Hand + kompletter Ablagestapel'). Bot.js
    // schuetzt sich seit dem Duplikat-Fund selbst, aber der Aufrufer soll gar
    // nicht erst echte Tischobjekte in eine Was-waere-wenn-Rechnung geben.
    const ownMelds = this.tableMelds
      .filter((m) => m.ownerId === botId)
      .map((m) => ({ ...m, slots: m.slots.slice() }));
    const plan = Bot.decideDraw(cp.hand, this.discardPile, ownMelds, {
      earlyDrawBiasTurns: cp.earlyDrawBiasTurns || 0,
      turnInRound: this.turnIndexInRound,
      preferDrawOnRedundantSet: cp.preferDrawOnRedundantSet || false,
    });
    // Leichte Bots übersehen die Ablage-Chance meistens (wie Anfänger).
    if (difficulty === 'easy' && plan.source === 'discardPile' && this._botRandom('pile') < 0.6) {
      plan.source = 'drawPile';
    }
    // Pile-usability check (medium and up), replacing the old blunt
    // "never exceed ~20 hand cards" cap: a big pickup is FINE when the bot
    // can actually put the cards to work (10 in hand + 10 usable from the
    // pile is a power move, not a problem). One extra meld-planning pass
    // on the hypothetical hand decides - only for piles > 4 cards, so the
    // cost is a rare O(hand²) lookahead, no measurable load. Skipped only
    // when the pile would mostly become dead weight.
    if (plan.source === 'discardPile' && difficulty !== 'easy' && this.discardPile.length > 4) {
      const hypothetical = [...cp.hand, ...this.discardPile];
      const lookahead = Bot.planBotMelds(hypothetical, ownMelds);
      const usable =
        lookahead.newMelds.reduce((n, m) => n + m.length, 0) + lookahead.layOffs.length;
      const leftover = hypothetical.length - usable;
      const worthIt =
        usable >= Math.ceil(this.discardPile.length / 2) || leftover <= cp.hand.length + 3;
      if (!worthIt) plan.source = 'drawPile';
    }
    // Endgame guard (medium and up): taking the discard pile means taking
    // ALL of it. If a Queen of Spades hides BELOW the top card, swallowing
    // the pile is a -100 liability whenever the round is about to end -
    // either because the bot itself is close to going out (small own hand)
    // OR because any opponent is (<= 3 cards: the Queen would very likely
    // still be stuck in hand at scoring time). A Queen ON TOP stays
    // attractive: it must be melded immediately (+100).
    if (plan.source === 'discardPile' && difficulty !== 'easy') {
      const roundNearlyOver =
        cp.hand.length <= 4 ||
        this.players.some((p) => p.id !== botId && p.hand.length <= 3);
      if (roundNearlyOver && this.discardPile.slice(1).some((card) => isPikDame(card))) {
        plan.source = 'drawPile';
      }
    }
    // General value-exposure risk (medium and up): the Queen check above
    // only ever caught HER specifically. Any other buried point pile (two
    // kings, a stray ace) is just as costly if the round ends before the
    // bot gets a chance to unload them. Compares the point value the bot
    // would be LEFT holding (after a full meld-planning lookahead) WITH
    // vs WITHOUT the pickup - only relevant once the round could end soon.
    if (plan.source === 'discardPile' && difficulty !== 'easy') {
      const roundNearlyOver =
        cp.hand.length <= 4 ||
        this.players.some((p) => p.id !== botId && p.hand.length <= 3);
      if (roundNearlyOver) {
        const withPickup = Bot.planBotMelds([...cp.hand, ...this.discardPile], ownMelds);
        const withoutPickup = Bot.planBotMelds(cp.hand, ownMelds);
        const valueOf = (cards) => cards.reduce((sum, cd) => sum + cardValue(cd), 0);
        const exposureDelta = valueOf(withPickup.finalHand) - valueOf(withoutPickup.finalHand);
        // A stray face card or two (~10-15 points) is normal noise; a
        // buried double-digit swing is the kind of gift that costs rounds.
        if (exposureDelta > 15) plan.source = 'drawPile';
      }
    }
    // Gelegentlicher Bluff: kurz vor dem Ziehen das Pik-Dame-Emote zeigen -
    // selten genug, dass niemand weiß, ob es etwas bedeutet.
    // The 'hoping for the Queen' bluff only makes sense while at least one
    // of the two Queens of Spades could still show up - once both are laid
    // out on the table, the wish would just look silly.
    const queensOnTable = this.tableMelds.reduce(
      (n, m) => n + m.slots.filter((s) => s.real && isPikDame(s.real)).length,
      0
    );
    if (plan.source !== 'discardPile' && queensOnTable < 2) this.maybeBotEmote(botId, 'pikdame', 0.08);
    // External draw decision (RL agent / ONNX): a forced source set before the
    // turn overrides the heuristic AND its guards. 'discardPile' only takes
    // effect when the pile is non-empty and the take is rule-legal (the caller
    // guarantees legality; we still guard here).
    if (cp.forcedDrawSource === 'drawPile' || cp.forcedDrawSource === 'discardPile') {
      plan.source = cp.forcedDrawSource;
      cp.forcedDrawSource = null;
    }
    if (plan.source === 'discardPile' && this.discardPile.length > 0) {
      const taken = this.drawFromDiscard(botId);
      // Die Aufnahme kann jetzt regelbedingt abgelehnt werden (sie ließe
      // keine Karte zum Abwerfen übrig). Ohne Rückfall auf den
      // Nachziehstapel bliebe der Bot in der Ziehphase stehen.
      if (taken && taken.error && this.turnPhase === 'draw' && this.phase === 'playing') {
        this.drawFromPile(botId);
      }
    } else {
      const drawn = this.drawFromPile(botId);
      // Familienregel-Endspiel: Der Stapel ist leer, aber die oberste
      // Ablagekarte IST aufnehmbar - dann ist die Aufnahme der einzige Zug.
      // Ohne dieses Ausweichen drehte ein Bot, dessen Heuristik "ziehen"
      // wollte, im Kreis (2 von 150 Simulationsspielen hingen exakt hier).
      if (drawn && drawn.error && this.turnPhase === 'draw' && this.phase === 'playing') {
        this.drawFromDiscard(botId);
      }
    }
    if (this.phase !== 'playing') return; // Sicherheitscheck, falls die Runde inzwischen endete

    // Plan/execute in passes until nothing new fits (max 4 as a hard cap):
    // pass 1 lays the forced meld and triggers the pile pickup, pass 2 puts
    // the freshly arrived cards to work, pass 3 confirms exhaustion.
    for (let pass = 0; pass < 4; pass++) {
      const acted = this._runBotMeldPass(cp, botId, difficulty, pass);
      if (acted < 0) return; // round ended mid-pass
      if (acted === 0) break;
    }

    // RULE GUARANTEE: a card taken from the discard pile MUST be laid this turn
    // (canUseDiscardTop already verified a lay exists). The greedy meld passes
    // occasionally don't lay it (their planner may spend the needed cards/joker
    // elsewhere) - so if it is still stranded, lay it explicitly here. Without
    // this the bot used to discard a DIFFERENT card and keep the taken one,
    // breaking the rule.
    if (this.mustLayOffCardId) {
      if (this._forceLayMustCard(cp, botId)) {
        // Laying it releases the rest of the pile - work those cards too.
        for (let pass = 0; pass < 4; pass++) {
          const acted = this._runBotMeldPass(cp, botId, difficulty, pass);
          if (acted < 0) return;
          if (acted === 0) break;
        }
      }
    }


    // Prio 1 für Bots: Pik-Dame/Joker niemals unnötig auf der Hand behalten.
    const foreignMelds = this.tableMelds.filter((m) => m.ownerId !== botId);
    // Kontext für kluge Bots: alle sichtbaren Karten (Auslagen + offene
    // Ablage) für die Kartenzählung, kleinste Gegnerhand fürs Endspiel.
    // Public memory of OTHER hands: cards the whole table watched enter a
    // hand (pile pickups) and that have not visibly left it yet. Never
    // contains face-down draws - fair play by construction.
    const opponentKnownCards = Object.entries(this.publicKnownHands || {})
      .filter(([pid]) => pid !== botId)
      .flatMap(([, cards]) => cards);
    const visibleCards = [
      ...this.tableMelds.flatMap((m) => m.slots.map((s) => s.real || { isJoker: true })),
      ...this.discardPile.filter((cd) => !cd.faceDown),
      ...opponentKnownCards,
    ];
    const lowestOpponentHand = Math.min(
      99,
      ...this.players.filter((p) => p.id !== botId).map((p) => p.hand.length)
    );
    // Punktestand-Kontext fuers Risikoprofil (nur Zen wertet ihn, siehe
    // Bot.chooseDiscard): Vorsprung/Rueckstand gegenueber dem staerksten
    // Gegner in der laufenden Partie (this.totals), nicht der Runde.
    const myTotal = this.totals[botId] || 0;
    const opponentTotalsArr = this.players.filter((p) => p.id !== botId).map((p) => this.totals[p.id] || 0);
    let scoreLead = myTotal - (opponentTotalsArr.length ? Math.max(...opponentTotalsArr) : 0);
    // Team mode A/B seam, investigated, not shipped (null effect, docs/developer/bots.md):
    // the lead is the team's (per seat), the partner's known cards make no discard dangerous.
    let dangerKnownCards = opponentKnownCards;
    if (this.teamMode && cp.teamAware) {
      const team = this.teamOf(botId);
      const tt = this.teamTotals();
      if (team !== null) scoreLead = (tt[team] - tt[1 - team]) / 2;
      const partner = this.partnerOf(botId);
      const partnerKnown = new Set(((partner && this.publicKnownHands && this.publicKnownHands[partner.id]) || []).map((c) => c.id));
      dangerKnownCards = opponentKnownCards.filter((c) => !partnerKnown.has(c.id));
    }
    // Experimental Monte-Carlo discard risk (only when the seat opts in via
    // cp.mcEnabled - set by the self-play harness, never in production). In
    // the endgame it samples the next player's hidden hand and estimates the
    // chance each candidate discard hands them a fresh meld. Engine stays
    // pure: Bot.chooseDiscard merely blends the returned map.
    let mcRisk;
    let mcWeight;
    if (cp.mcEnabled && lowestOpponentHand <= 4) {
      const MonteCarlo = require('./MonteCarlo');
      const next = this.players[(this.currentPlayerIndex + 1) % this.players.length];
      if (next && next.id !== botId) {
        mcRisk = MonteCarlo.discardMeldRisk({
          ownHand: cp.hand,
          visibleCards,
          nextHandSize: next.hand.length,
          nextKnownCards: (this.publicKnownHands && this.publicKnownHands[next.id]) || [],
          candidates: cp.hand.filter((c) => !c.isJoker),
          samples: cp.mcSamples || 200,
        });
        mcWeight = typeof cp.mcWeight === 'number' ? cp.mcWeight : 6;
      }
    }
    let discardCard = Bot.chooseDiscard(cp.hand, foreignMelds, {
      difficulty,
      random: () => this._botRandom('discard'),
      scoreLead,
      visibleCards,
      opponentKnownCards: dangerKnownCards,
      mcRisk,
      mcWeight,
      // What the NEXT player recently spurned from the pile top: those
      // ranks are (probably) safe to throw at them.
      nextPlayerDeclined: (() => {
        const next = this.players[(this.currentPlayerIndex + 1) % this.players.length];
        return (next && this.declinedByPlayer && this.declinedByPlayer[next.id]) || [];
      })(),
      lowestOpponentHand,
      queenDumpMaxHand: cp.queenDumpMaxHand || 6,
      // A/B seam (off by default): does an OPPONENT already have a joker laid?
      relaxQueenBaitOnJoker: cp.relaxQueenBaitOnJoker || false,
      opponentHasLaidJoker: this.tableMelds.some(
        (m) => m.ownerId !== botId && m.slots.some((s) => s.joker || (s.real && s.real.isJoker))
      ),
      queensMelded: this.tableMelds.reduce(
        (n, m) => n + m.slots.filter((s) => s.real && isPikDame(s.real)).length,
        0
      ),
    });

    // Determinized-rollout discard: kept as opt-in only (cp.mctsEnabled, set
    // by the self-play harness). A batched A/B measured a small, statistically
    // INCONCLUSIVE effect (~+2 win-rate points at ~0.8 sigma) at a real ~500ms
    // per-decision cost, so it is NOT enabled for production zen; the learned
    // ONNX policy (PIKDAME_ONNX) is the path forward instead.
    const mctsActive = !this._noMcts && !cp.mctsForceOff && cp.mctsEnabled;
    if (
      mctsActive &&
      lowestOpponentHand <= (cp.mctsEndgameAt || 5) &&
      cp.hand.length <= (cp.mctsMaxHand || 9) &&
      discardCard
    ) {
      try {
        const Rollout = require('./Rollout');
        const shortlist = cp.hand.filter((c) => !c.isJoker && !isPikDame(c));
        const pool = shortlist.length > 0 ? shortlist : cp.hand.filter((c) => !c.isJoker);
        if (pool.length > 1) {
          const picked = Rollout.chooseDiscardByRollout(this.constructor, this, botId, pool, {
            determinizations: cp.mctsDeterminizations || 8,
            difficulty: 'zen',
          });
          if (picked) discardCard = picked;
        }
      } catch (e) {
        // Fall back to the heuristic discard already chosen above.
      }
    }

    // aus Jokern besteht. Dann werden die Joker an EIGENE Auslagen
    // angelegt, statt sie zu verschenken. Nur wenn wirklich keine Anlage
    // möglich ist (keine eigene Auslage / alles voll), bleibt regelbedingt
    // nur der Abwurf.
    if (!discardCard && !this.mustLayOffCardId && cp.hand.length > 0) {
      let placed = true;
      while (placed && cp.hand.length > 0 && this.phase === 'playing') {
        placed = false;
        const joker = cp.hand.find((cd) => cd.isJoker);
        if (!joker) break;
        for (const meld of this.tableMelds.filter((m) => m.ownerId === botId)) {
          let lr = this.layOffCard(botId, meld.id, joker.id);
          if (lr && lr.ambiguous) {
            const choice = lr.options[0];
            lr = this.layOffCard(botId, meld.id, joker.id, choice.asSuit, choice.side);
          }
          if (lr && lr.ok) { placed = true; break; }
        }
      }
      if (this.phase !== 'playing') return;
      if (cp.hand.length > 0) discardCard = cp.hand[0]; // unvermeidbarer Rest
    }
    if (this.mustLayOffCardId) {
      const forced = cp.hand.find((c) => c.id === this.mustLayOffCardId);
      if (forced) discardCard = null; // Pflichtkarte zuerst lösen, kann nicht abwerfen
    }

    // External discard decision maker (RL env server during training, ONNX
    // policy at runtime). Only for a FREE discard - forced pickup cards are
    // resolved by the logic above. When the seat pauses for an external
    // agent, we leave the state in meld phase and return; the caller supplies
    // the discard via discard(). When it decides synchronously (ONNX), it
    // returns a card id to throw.
    if (discardCard && !this.mustLayOffCardId && cp.externalDiscard) {
      const legal = cp.hand.filter((c) => !c.isJoker);
      if (legal.length > 0) {
        if (cp.externalDiscard === 'pause') {
          this._agentAwaitingDiscard = { botId, legalIds: legal.map((c) => c.id) };
          return; // env will call discard(botId, chosenId)
        }
        if (typeof cp.externalDiscard === 'function') {
          try {
            const chosenId = cp.externalDiscard(this, cp, legal);
            const chosen = chosenId && cp.hand.find((c) => c.id === chosenId);
            if (chosen) discardCard = chosen;
          } catch (e) {
            // fall back to the heuristic discardCard
          }
        }
      }
    }

    if (discardCard) {
      this.discard(botId, discardCard.id);
    } else {
      // Sehr seltener Edge Case: Bot konnte Pflichtkarte nicht auslegen/anlegen.
      const fallback =
        cp.hand.find((c) => !c.isJoker && c.id !== this.mustLayOffCardId) ||
        cp.hand.find((c) => c.id !== this.mustLayOffCardId);
      if (fallback) {
        this.mustLayOffCardId = null; // Notausgang, um die Partie nicht zu blockieren
        this.pendingDiscardRest = false; // Rest bleibt einfach als Ablagestapel liegen
        this.discard(botId, fallback.id);
      } else if (cp.hand.length > 0) {
        // Die Pflichtkarte ist die einzige verbliebene Handkarte und konnte
        // nicht ausgelegt werden - auch dann muss der Zug zu Ende gehen,
        // sonst bleibt der Tisch für immer stehen.
        this.mustLayOffCardId = null;
        this.discard(botId, cp.hand[0].id);
      }
    }
  }

  // --- Zustand für Clients -----------------------------------------------------

  /**
   * Per-viewer slice of the cut reveal. Lucky cards are public; an ordinary
   * revealed card (incl. the stopper after a lucky run) is private to the
   * cutter - it stays face-down in the deck for everyone else.
   */
  _cutRevealFor(forPlayerId) {
    const r = this.lastCutReveal;
    if (!r || !Array.isArray(r.luckyCards)) return null; // also guards old snapshots
    const isCutter = forPlayerId === r.cutterId;
    if (r.luckyCards.length === 0) {
      if (!isCutter || !r.stopper) return null;
      return { round: r.round, cutterId: r.cutterId, cards: [r.stopper], luckyCount: 0 };
    }
    const cards = isCutter && r.stopper ? [...r.luckyCards, r.stopper] : [...r.luckyCards];
    return { round: r.round, cutterId: r.cutterId, cards, luckyCount: r.luckyCards.length };
  }

  /** Round-end result as ONE viewer may see it: what an opponent still held
   *  (per-card value classes, a Queen of Spades or jokers caught on the hand)
   *  is hidden - it reveals their play style. Only the viewer's own row keeps
   *  it. Scores, laid-out values and hand counts stay: they are public (the
   *  minus sum follows from round score minus the laid cards anyway). Bots
   *  never read these fields. The game-end titles built from roundHistory
   *  are a deliberate exception (table decision). */
  _roundStatsFor(forPlayerId) {
    if (!this.lastRoundStats) return null;
    return this.lastRoundStats.map((s) => {
      if (s.id === forPlayerId) return s;
      const { handLines, pikDameCount, jokerInHandCount, ...rest } = s;
      return rest;
    });
  }

  /** Round bet: who ends the round holding the Queen of Spades. Off in solo and team modes. */
  betEnabled() {
    return !this.teamMode && !this.towerStage && !this.challengeDate && !this.tutorialMode;
  }

  /** Stores a human's guess (a seat id or 'nobody') until their first draw of the round. */
  placeBet(playerId, target) {
    if (!this.betEnabled() || this.phase !== 'playing') return false;
    const p = this.players.find((pl) => pl.id === playerId);
    if (!p || p.isBot || p.leftGame || p.betClosed) return false;
    if (typeof target !== 'string' || (target !== 'nobody' && !this.players.some((pl) => pl.id === target))) return false;
    p.bet = target;
    return true;
  }

  /** Only the viewer's own guess: nothing else may leak before the round sheet. */
  _betFor(forPlayerId) {
    const p = this.players.find((pl) => pl.id === forPlayerId);
    if (!p || p.isBot || !this.betEnabled()) return undefined;
    return { open: this.phase === 'playing' && !p.betClosed, target: p.bet || null };
  }

  /** At finishRound: one line per betting human who stayed; hits count for the record. */
  _resolveBets() {
    if (!this.betEnabled()) return [];
    if (!this.betHits) this.betHits = {}; // snapshot from before the round bet
    const caught = new Set(this.players.filter((p) => (p.hand || []).some((c) => isPikDame(c))).map((p) => p.id));
    const lines = [];
    for (const p of this.players) {
      if (p.isBot || p.leftGame || !p.bet) continue;
      const hit = p.bet === 'nobody' ? caught.size === 0 : caught.has(p.bet);
      lines.push({ playerId: p.id, target: p.bet, hit });
      if (hit) this.betHits[p.id] = (this.betHits[p.id] || 0) + 1;
    }
    return lines;
  }

  _roundResultFor(forPlayerId) {
    if (!this.lastRoundResult) return null;
    const out = {};
    for (const [pid, r] of Object.entries(this.lastRoundResult)) {
      if (pid === forPlayerId || !r || !r.breakdown) {
        out[pid] = r;
        continue;
      }
      const { pikDameCount, ...breakdown } = r.breakdown;
      out[pid] = { ...r, breakdown };
    }
    return out;
  }

  publicState(forPlayerId) {
    return {
      phase: this.phase,
      roundNumber: this.roundNumber,
      turnIndexInRound: this.turnIndexInRound,
      currentPlayerId: this.players[this.currentPlayerIndex]?.id || null,
      dealerId: this.players[this.dealerIndex]?.id || null,
      turnPhase: this.turnPhase,
      mustLayOffCardId: this.mustLayOffCardId,
      drawPileCount: this.drawPile.length,
      // Pause-Status + Abstimmungsstand: Der Server pausierte bisher korrekt,
      // aber diese Felder fehlten in der publicState-POSITIVLISTE - der
      // Client sah weder Overlay noch Button-Zustand, während alle Züge
      // serverseitig mit 'Das Spiel ist pausiert' abgelehnt wurden. Der
      // Pause-Knopf wirkte dadurch komplett kaputt.
      paused: !!this.paused,
      pauseVotes: this._pauseVotes ? [...this._pauseVotes] : [],
      // Feel: jüngstes Punkte-Ereignis (Popup); seq-basiert entdupliziert.
      lastPointsEvent: this.lastPointsEvent || null,
      discardTop: this.discardPile[0] || null,
      discardPileCount: this.discardPile.length,
      tableMelds: this.tableMelds,
      retiredJokers: this.retiredJokers,
      houseRules: this.houseRules,
      // Level for bots created later (lobby control "Bot-Stärke").
      botLevel: this.defaultBotDifficulty || 'medium',
      maxSeats: this.maxSeats,
      // "2 gegen 2": teams by seat ([[A ids], [B ids]]), their shared totals and optional names.
      teamMode: !!this.teamMode,
      teams: this.teams(),
      teamTotals: this.teamTotals(),
      teamNames: this.teamMode ? this.teamNames.slice() : null,
      // The match target (a team's shared total: 2000).
      targetScore: this.targetScore(),
      hostId: this.effectiveHostId(),
      isHost: this.isHost(forPlayerId),
      paused: !!this.paused,
      cutterId: this.phase === 'cutting' ? this.cutterId : null,
      cutDeadline: this.phase === 'cutting' ? this.cutDeadline : null,
      lastCutReveal: this._cutRevealFor(forPlayerId),
      challengeDate: this.challengeDate || null,
      tutorialMode: this.tutorialMode || false,
      towerStage: this.towerStage || null,
      towerMonth: this.towerMonth || null,
      // The floor's rules against the human (the table shows the blocked discard pile).
      towerMods: (this.towerStage && (BotTower.stageConfig(this.towerStage, this.towerMonth) || {}).mods) || null,
      // A boss floor: life points, guards and what the last turn did (BossFight.publicView).
      bossFight: this.bossFight && this._boss() ? BossFight.publicView(this.bossFight, this._boss()) : null,
      // Head start and the two-star margin of this floor, for the floor card and its rules (never the seed).
      towerHandicap: this.towerStage ? (BotTower.stageConfig(this.towerStage, this.towerMonth) || {}).handicap || 0 : null,
      towerClearMargin: this.towerStage ? BotTower.CLEAR_MARGIN : null,
      soloPausedUntil: this.soloPausedUntil || null,
      abandoned: this.abandoned || false,
      // The felt's birthday mark (client.js tableMarkFor): a flag only, no date, no seat.
      birthdayToday: this._birthdayToday(),
      canUndoMeld: !!(
        this.phase === 'playing' &&
        this.turnPhase === 'meld' &&
        this._undoStack &&
        this._undoStack.length > 0 &&
        this.players[this.currentPlayerIndex] &&
        this.players[this.currentPlayerIndex].id === forPlayerId
      ),
      canUndoPileTake: !!(
        this.phase === 'playing' &&
        this.turnPhase === 'meld' &&
        this.pendingDiscardRest &&
        this.mustLayOffCardId &&
        this.players[this.currentPlayerIndex] &&
        this.players[this.currentPlayerIndex].id === forPlayerId
      ),
      // Server truth for the discard glow: may the viewer take the top card
      // RIGHT NOW? Only ever set for the player to move in the draw phase
      // (derived from their own hand + the public top card, so it leaks
      // nothing); null for everyone else.
      discardTakeable: this._discardTakeableFor(forPlayerId),
      pauseVotes: this._pauseVotes ? [...this._pauseVotes] : [],
      forfeitVotes: this._forfeitVotes ? [...this._forfeitVotes] : [],
      // Seats the ready, pause and forfeit gates wait for (incl. ones within their grace).
      consentIds: this._consentHumans().map((p) => p.id),
      players: this.players.map((p) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        botDifficulty: p.isBot ? botDifficultyOf(p) : undefined,
        connected: p.connected,
        controlledByBot: this.isBotControlled(p),
        leftGame: p.leftGame || undefined,
        // Victory celebration the whole table sees when this seat wins (whitelist only, even from a snapshot).
        celebration: !p.isBot && !p.leftGame && isCelebration(p.celebration) ? p.celebration : undefined,
        // Table pet at this seat, for everyone to see (whitelist only, even from a snapshot).
        pet: !p.isBot && !p.leftGame && p.pet !== 'none' && isPet(p.pet) ? p.pet : undefined,
        handCount: p.hand.length,
        hand: p.id === forPlayerId ? p.hand : undefined,
      })),
      totals: this.totals,
      // Punkteverlauf pro Runde (fuer das Chart im Ergebnis-Overlay)
      scoreHistory: this.roundHistory.map((r) => (r.teamTotalsAfter
        ? { round: r.roundNumber, totals: r.totalsAfter, teamTotals: r.teamTotalsAfter }
        : { round: r.roundNumber, totals: r.totalsAfter })),
      // Alle offen abgelegten Karten (fuer die Ablage-Vorschau im Client);
      // eine verdeckt abgelegte Schlusskarte bleibt verdeckt.
      discardCards: this.discardPile.map((card) =>
        card.faceDown ? { faceDown: true } : { id: card.id, rank: card.rank, suit: card.suit, isJoker: !!card.isJoker }
      ),
      lastRoundResult: this._roundResultFor(forPlayerId),
      bet: this._betFor(forPlayerId),
      lastRoundBets: this.lastRoundBets || [],
      lastRoundWasHandAus: this.lastRoundWasHandAus || false,
      lastRoundStats: this._roundStatsFor(forPlayerId),
      nextRoundReady: this._nextRoundReady ? [...this._nextRoundReady] : [],
      lastRoundWinnerId: this.lastRoundWinnerId || null,
      lobbyReady: this._lobbyReady ? [...this._lobbyReady] : [],
      turnDeadline: this.turnDeadline || null,
      gameStatsTotals: this.gameStatsTotals || {},
      hasExportableGame: !!this.lastGameRecord,
      gameOverInfo: this.gameOverInfo || null,
      log: this.log.slice(-20),
    };
  }

  /** The table hook's answer (server.js decides where a birthday may show); decor never breaks a broadcast. */
  _birthdayToday() {
    if (!this.tableBirthday) return false;
    try {
      return this.tableBirthday() === true;
    } catch (e) {
      return false;
    }
  }

  /** True/false whether `playerId` could take the discard top now (draw
   *  phase, their turn); null when the question does not apply. */
  _discardTakeableFor(playerId) {
    if (this.phase !== 'playing' || this.turnPhase !== 'draw') return null;
    const cp = this.players[this.currentPlayerIndex];
    if (!cp || cp.id !== playerId) return null;
    const top = this.discardPile[0];
    if (!top) return null;
    if (top.faceDown) return false;
    try {
      return !!this.canTakeDiscardTop(cp, top);
    } catch (e) {
      return null; // a hint must never break the state broadcast
    }
  }

  /** Canonical, identical-for-everyone order of the table melds: sorted by
   *  the leading rank (a set's rank / a run's start card, jokers count as
   *  what they represent), sets narrowly before runs of the same rank, id
   *  as the stable tie-break so nothing ever jumps around. Called once per
   *  broadcast - idempotent and cheap, and it covers every mutation path. */
  _sortTableMelds() {
    const leadKey = (meld) => {
      if (meld.type === 'set') return rankIndex(meld.rank) * 10;
      const s0 = meld.slots[0];
      const r0 = s0 && (s0.real ? s0.real.rank : s0.representsRank);
      return rankIndex(r0) * 10 + 5;
    };
    this.tableMelds.sort(
      (a, b) => leadKey(a) - leadKey(b) || String(a.id).localeCompare(String(b.id))
    );
  }

  /**
   * Sends the current state to every human player.
   *
   * COALESCING: a single bot turn calls this up to 4x (draw, every meld/
   * lay-off, discard). Each call used to send a full state (~10 KB raw,
   * ~2 KB with permessage-deflate) per human, although nobody sees the
   * intermediate states - they all happen in the same tick. Now only ONE
   * final broadcast goes out per event-loop tick: same visibility for the
   * players, ~4x less serialisation and network load - the lever that
   * matters with many parallel games.
   *
   * opts.immediate=true forces an immediate send (e.g. before shutdown).
   */
  broadcastState(opts = {}) {
    if (this._destroyed) return;
    // The canonical meld order stays SYNCHRONOUS: it is game state, not a
    // network detail, and callers (tests included) rely on it.
    this._sortTableMelds();
    this._pruneTeamNames(); // after any lobby seat change, also synchronous
    if (opts.immediate) {
      this._pendingBroadcast = false;
      this._doBroadcastState();
      return;
    }
    if (this._pendingBroadcast) return; // a flush for this tick is already scheduled
    this._pendingBroadcast = true;
    // setImmediate: runs at the end of the current tick, i.e. AFTER all
    // partial steps of a move - unref'd so an otherwise idle process can
    // still exit.
    const t = setImmediate(() => {
      this._pendingBroadcast = false;
      if (this._destroyed) return;
      this._doBroadcastState();
    });
    if (t.unref) t.unref();
  }

  _doBroadcastState() {
    for (const p of this.players) {
      if (!p.isBot) {
        this.broadcast(p.id, { type: 'state', state: this.publicState(p.id) });
      }
    }
  }
}

// Grace before a bot takes over a disconnected human's seat (hosted mode:
// a quick app switch must not cost anyone their round).
GameManager.TAKEOVER_GRACE_MS = 75 * 1000;
// Einzelspieler-Modi: laengere Frist als bei der Bot-Uebernahme, weil hier
// niemand am Tisch wartet - dafuer endet sie hart im Abbruch.
GameManager.SOLO_GRACE_MS = 90 * 1000;
// The tutorial deck: its lessons name concrete cards - change it only with them.
GameManager.TUTORIAL_SEED = 22;
// Explizit pausiert (Pause-Knopf gedrueckt): grosszuegigere Frist, bevor ein
// Solo-Spiel ohne Wertung abgebrochen wird - 20 Minuten reichen fuer eine
// echte Unterbrechung (Essen, Anruf), ohne die Sitzung endlos offen zu halten.
GameManager.SOLO_PAUSED_GRACE_MS = 20 * 60 * 1000;
// Bot lines are seasoning: one per table every 20 s at most.
GameManager.QUIP_GAP_MS = 20 * 1000;
// Team names: a few changes per team and minute (each one reaches every seat).
GameManager.TEAM_NAME_CHANGES = 5;
GameManager.TEAM_NAME_WINDOW_MS = 60 * 1000;
GameManager.MIN_SEATS = MIN_SEATS;
GameManager.MAX_SEATS_LIMIT = MAX_SEATS_LIMIT;
GameManager.DEFAULT_MAX_SEATS = DEFAULT_MAX_SEATS;
GameManager.byJokerRank = byJokerRank;

module.exports = GameManager;
