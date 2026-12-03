// server.js
// Pik Dame server: Node's `http` module + `ws`, PostgreSQL for storage.
//
// Start: node server.js  (Standardport 8080, override via PORT env var)

const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const WebSocket = require('ws');
const GameManager = require('./game/GameManager');
const { createPlayerStore } = require('./game/PlayerStore');
const { createBadgeRarity } = require('./game/BadgeRarity');
const { computeEarnedBadges, computeRoundBadges, familyBadges, bossBadges, ROUND_BADGES } = require('./game/Badges');
const BotTower = require('./game/BotTower');
const { seasonalBacksFor } = require('./game/SeasonalBacks');
const {
  xpForGame,
  levelFromXp,
  seasonForDate,
  SEASON_ID_RE,
  questsForDate,
  evaluateQuests,
  questDef,
} = require('./game/Progression');
const { createPgAccountStore } = require('./game/PgAccountStore');
const { connectionStringFromEnv, createPool } = require('./game/Database');
const { createMailer } = require('./game/Mailer');
const { buildConfigReport, formatConfigReport } = require('./game/ConfigReport');
const { readImprint, renderImprintPage } = require('./game/Imprint');
const AdminPage = require('./game/AdminPage');
const AdminAccess = require('./game/AdminAccess');
const { createAdminStore } = require('./game/AdminStore');
const { createMonitor } = require('./game/Monitor');
const { createPasskeyService, deviceName } = require('./game/Passkeys');
const { normalizeEmote, emoteLevel } = require('./game/Emotes');
const { isCelebration, celebrationLevel } = require('./game/Celebrations');
const { isPet, petLevel } = require('./game/Pets');
const { parseGreetingDays, greetingWindow, greetingAtTable } = require('./game/GreetingDays');
const { holidayStatus } = require('./game/Holidays');
const { puzzleForDate, publicPuzzle, checkAnswer, checkMeld, perfectStreakOn, XP_FOR_SOLVED, PUZZLE_EPOCH } = require('./game/DailyPuzzle');
const { createStammtischStore, normalizeCode: normalizeStammtischCode } = require('./game/StammtischStore');
const { createGameHistoryStore, historyForPlayer } = require('./game/GameHistoryStore');
const { createYearStatsStore } = require('./game/YearStatsStore');
const { buildReview, isReviewSeason, yearOf, stammtischBreakdown } = require('./game/YearReview');
const { createYearReviewMailer, composeReviewMail, sampleReview, REVIEW_MAIL_CONSENT_VERSION } = require('./game/YearReviewMail');
const { SessionRegistry, sanitizeName } = require('./game/SessionRegistry');
const { isRecordWinner } = require('./game/Teams');
const { createPlayEvents, attemptEvent, attemptOpen, nameKey } = require('./game/PlayEvents');
const { createPuzzleAttempts } = require('./game/PuzzleAttempts');
const { TUTORIAL_VERSION } = require('./game/TutorialSteps');

const PORT = process.env.PORT || 8080;
const PUBLIC_DIR = path.join(__dirname, 'public');
const { createChallengeStore, seedForDate } = require('./game/ChallengeStore');
const { gameDay, addDays } = require('./game/GameDay');
const { createSecurityHeaders } = require('./game/SecurityHeaders');
// One level for every challenge game, retries included (comparable board).
// Medium, not zen: the daily is meant to be fun, not a grind.
const CHALLENGE_BOT_DIFFICULTY = 'medium';
// Eigenstaendige Themenseiten (public/<slug>.html). Eine Seite kann nur fuer
// EIN Hauptthema ranken - deshalb je eine Seite statt eines Sammelblocks.
const SEO_PAGES = ['romme-regeln', 'pik-dame-regeln', 'kartenspiele-zu-zweit', 'pik-dame-strategie', 'pik-dame-oder-hearts'];
// PostgreSQL is mandatory: without it nothing could be stored for good.
const DATABASE_URL = connectionStringFromEnv(process.env);
if (!DATABASE_URL) {
  console.error('PIKDAME_DATABASE_URL is not set - Pik Dame needs PostgreSQL (see docs/admin/configuration.md). Exiting.');
  process.exit(1);
}
const db = createPool(DATABASE_URL);
const challengeStore = createChallengeStore(db);
// Player profiles by name (players.json of older versions is imported once).
const playerStore = createPlayerStore(db);
// "Dein Pik-Dame-Jahr": per-year counters behind the December review (years.json is imported once).
const yearStats = createYearStatsStore(db);
yearStats.ready().catch((e) => console.error('[db] year stats not ready yet:', e.message));
// Share of players per badge for the trophy cabinet: one cached query, started with the server.
const badgeRarity = createBadgeRarity(db);
// PIKDAME_ACCOUNTS=0 switches the account feature off; the database stays required.
const accountStore = process.env.PIKDAME_ACCOUNTS === '0' ? null : createPgAccountStore(db);
const mailer = createMailer();
// Passkeys need accounts, the WebAuthn library and an https origin
// (PIKDAME_BASE_URL); otherwise null and the client hides them.
const passkeys = accountStore ? createPasskeyService({ baseUrl: process.env.PIKDAME_BASE_URL }) : null;
const ACCOUNTS_ENABLED = !!accountStore;
if (ACCOUNTS_ENABLED) {
  console.log(`Benutzerkonten: aktiv (Backend: postgres, Mail-Treiber: ${mailer.configured ? 'SMTP' : 'Log-Fallback'})`);
  // Behind a reverse proxy the confirmation link falls back to the Host
  // header when PIKDAME_BASE_URL is unset - which a registrant controls. A
  // forged Host would send the victim a link to the attacker's domain.
  if (!process.env.PIKDAME_BASE_URL && process.env.PIKDAME_TRUST_PROXY === '1') {
    console.log('[mail] WARNUNG: PIKDAME_BASE_URL ist nicht gesetzt - Bestätigungslinks werden aus dem Host-Header gebildet. Hinter einem Proxy die öffentliche URL setzen.');
  }
} else {
  console.log('Benutzerkonten: deaktiviert (PIKDAME_ACCOUNTS=0)');
}
// Parsed once; a broken entry is skipped and logged by position only (the values are personal).
const greetingDays = (() => {
  try {
    const { entries, invalid } = parseGreetingDays(process.env.PIKDAME_BIRTHDAY);
    if (invalid.length) console.log(`[greeting] PIKDAME_BIRTHDAY: ignored entry ${invalid.join(', ')} (expected MM-DD:account)`);
    return entries;
  } catch (e) {
    return [];
  }
})();
// Finished matches and the anonymous counters (games.json/stats.json of older versions are imported once).
const gameHistoryStore = createGameHistoryStore(db);
gameHistoryStore.load().catch((e) => console.error('[db] game counters not loaded yet:', e.message));
// Stammtisch: persistent group tables (code -> members, record, series).
// Scoped by code, so it stays on in public mode - see StammtischStore.
// stammtisch.json of older versions is imported once.
const stammtischStore = createStammtischStore(db);
// Kartenhaus, puzzle and tutorial attempts with the player's name, 90 days (admin "Festhänger").
const playEvents = createPlayEvents(db);
// Open daily-puzzle attempts (live day, named, not in public mode); kept in the session snapshot.
const puzzleAttempts = createPuzzleAttempts({ record: (event) => playEvents.record(event) });
// Names one connection may track puzzle attempts for: a device has one, a spammer many.
const PUZZLE_NAMES_PER_SOCKET = 5;

// --- Absturz-Diagnose ------------------------------------------------------
// Schreibt Fehler zusätzlich in eine Log-Datei, falls die Konsole in der
// verwendeten Umgebung (z. B. iOS CodeApp) nicht sichtbar/durchsuchbar ist.
// Liegt im data/-Verzeichnis: im Docker-Betrieb ist das ein Volume, das Log
// überlebt also Container-Neustarts und ist von außen einsehbar.
const DATA_DIR = process.env.PIKDAME_DATA_DIR || path.join(__dirname, 'data');
try {
  fs.mkdirSync(DATA_DIR, { recursive: true });
} catch (e) {
  /* existiert bereits */
}
// Start-Diagnose: ist das (gemountete) Datenverzeichnis wirklich beschreibbar?
// Der häufigste Grund für "Statistiken nach Neustart weg" ist ein Volume, das
// root gehört, während die App als non-root-User (UID 10001) läuft - Schreibvorgänge
// scheitern dann still. Diese Prüfung macht das SOFORT im Log sichtbar.
let DATA_DIR_WRITABLE = true; // for the config report
(function checkDataDirWritable() {
  try {
    const probe = path.join(DATA_DIR, '.write-test');
    fs.writeFileSync(probe, String(Date.now()));
    fs.unlinkSync(probe);
    const info = ['sessions-snapshot.json', 'monitor-history.json']
      .map((f) => {
        try {
          return `${f} ${fs.statSync(path.join(DATA_DIR, f)).size}B`;
        } catch (e) {
          return `${f} –`;
        }
      })
      .join(', ');
    console.log(`Datenverzeichnis beschreibbar: ${DATA_DIR} [${info}]`);
  } catch (e) {
    DATA_DIR_WRITABLE = false;
    console.error('');
    console.error('*** ⚠️  DATENVERZEICHNIS NICHT BESCHREIBBAR ***');
    console.error(`***     ${DATA_DIR}: ${e.message}`);
    console.error('***     Statistiken, Profile und Konten werden NICHT gespeichert und gehen bei');
    console.error('***     jedem Neustart verloren! Meist gehört das gemountete Volume root, der');
    console.error('***     App-User (UID 10001) darf nicht schreiben. Einmalig beheben, z. B.:');
    console.error('***       docker run --rm -v <projekt>_pikdame-data:/d alpine chown -R 10001:10001 /d');
    console.error('');
  }
})();
const CRASH_LOG_FILE = path.join(DATA_DIR, 'crash.log');
// Kartenhaus months from 2027-01: the server picks their deals (a throttled worker).
// PIKDAME_TOWER_GEN=0: this instance only reads the stored months and checks them (another one builds).
const towerMonths = require('./game/TowerMonths').createTowerMonths({
  store: require('./game/TowerMonthStore').createPgTowerStore(db, { legacyFile: path.join(DATA_DIR, 'tower-months.json') }),
  generate: process.env.PIKDAME_TOWER_GEN !== '0',
});
BotTower.setMonthSource(towerMonths.seedsFor);
function logCrash(context, err, extra = {}) {
  const entry = `[${new Date().toISOString()}] (${context}) ${err && err.stack ? err.stack : err} ${
    Object.keys(extra).length ? JSON.stringify(extra) : ''
  }\n`;
  console.error(entry);
  try {
    fs.appendFileSync(CRASH_LOG_FILE, entry);
  } catch (writeErr) {
    // Wenn nicht mal das Log geschrieben werden kann, zumindest nicht crashen.
    console.error('Konnte crash.log nicht schreiben:', writeErr.message);
  }
}

// Letztes Sicherheitsnetz: verhindert, dass eine unerwartete Exception oder
// eine abgelehnte Promise (z. B. in einem setTimeout-Callback der Bot-Logik)
// den GESAMTEN Serverprozess lautlos beendet. Der Server bleibt am Leben,
// der Fehler landet in crash.log.
process.on('uncaughtException', (err) => {
  logCrash('uncaughtException', err);
  // A server that cannot bind its port is useless - exit non-zero so the
  // orchestrator (Docker/K8s) sees a failure and restarts it, instead of the
  // process drifting out with exit code 0 once nothing keeps it alive.
  if (err && (err.code === 'EADDRINUSE' || err.code === 'EACCES') && err.syscall === 'listen') {
    process.exit(1);
  }
});
process.on('unhandledRejection', (reason) => {
  logCrash('unhandledRejection', reason instanceof Error ? reason : new Error(String(reason)));
});

/**
 * Ermittelt alle lokalen IPv4-Adressen des Geräts (ohne 127.0.0.1). Der
 * iPhone-Personal-Hotspot vergibt dem Host praktisch immer 172.20.10.1 aus
 * Apples reserviertem Hotspot-Subnetz - diese Adresse wird speziell markiert,
 * alle anderen gefundenen Adressen werden als mögliche Alternativen gelistet
 * (z. B. bei WLAN statt Hotspot).
 */
function getLocalIPv4Addresses() {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  for (const [name, entries] of Object.entries(interfaces)) {
    for (const entry of entries || []) {
      if (entry.family === 'IPv4' && !entry.internal) {
        addresses.push({ name, address: entry.address, isAppleHotspot: entry.address.startsWith('172.20.10.') });
      }
    }
  }
  return addresses;
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
};
// Music segments carry their content hash in the name (scripts/render-music.js),
// so a cached copy can never go stale; the manifest naming them revalidates.
const HASHED_MUSIC_RE = /^\/music\/[a-z0-9-]+\.[0-9a-f]{8}\.mp3$/;

/** Does the client already hold this exact representation?
 *  If-None-Match is a LIST, entries may be weak, and a compressing proxy
 *  rewrites the tag: Caddy's `encode` appends the encoder name, so the
 *  browser echoes back W/"...-zstd" and a naive === would never match -
 *  the 304 would silently never happen behind the production proxy.
 *  Comparison is therefore weak and suffix-tolerant. */
const ENCODING_SUFFIX = /-(?:gzip|zstd|br|deflate)"$/;
// The legal page carries the operator's data from PIKDAME_IMPRINT_*; rendered once,
// the ETag hashes the result so a changed .env never revalidates to a stale copy.
const IMPRINT = readImprint(process.env);
const IMPRINT_PAGE = Buffer.from(renderImprintPage(fs.readFileSync(path.join(PUBLIC_DIR, 'impressum.html'), 'utf8'), IMPRINT));
const IMPRINT_ETAG = `W/"imprint-${crypto.createHash('sha256').update(IMPRINT_PAGE).digest('hex').slice(0, 16)}"`;

function etagMatches(ifNoneMatch, etag) {
  if (!ifNoneMatch) return false;
  const normalize = (t) => t.trim().replace(/^W\//, '').replace(ENCODING_SUFFIX, '"');
  const mine = normalize(etag);
  return ifNoneMatch.split(',').some((t) => t.trim() === '*' || normalize(t) === mine);
}

// --- Statischer Datei-Server für den Ordner public/ -------------------------

function serveStatic(req, res) {
  let filePath = req.url.split('?')[0];
  if (filePath === '/statusz') {
    // noindex statt robots-Sperre: Der Client holt diese Antwort beim
    // Rendern (Versionsanzeige + Selbstaktualisierung). Wird sie gesperrt,
    // meldet die Search Console eine blockierte Ressource der Seite, die
    // gerade indexiert werden soll. Die Kopfzeile haelt sie trotzdem aus
    // dem Index.
    res.setHeader('X-Robots-Tag', 'noindex');
    // Beobachtbarkeit für den gehosteten Betrieb: Anzahlen + Speicher.
    // Enthält bewusst KEINE Namen/Codes - nur aggregierte Zahlen.
    let players = 0;
    for (const s of registry.sessions.values()) {
      for (const sock of s.sockets.values()) {
        if (sock && sock.readyState === WebSocket.OPEN) players += 1;
      }
    }
    const mem = process.memoryUsage();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        status: 'ok',
        version: APP_VERSION,
        accountsEnabled: ACCOUNTS_ENABLED,
        passkeysEnabled: !!passkeys,
        // Today's quest ids, so the START SCREEN can show them before the
        // player has joined anything (the profiles message only arrives on
        // join). Anonymous and identical worldwide by design - exactly like
        // the daily challenge deck.
        quests: (() => {
          const date = gameDay();
          return { date, ids: questsForDate(date) };
        })(),
        // Holiday decor windows (today/tomorrow), the same for everyone.
        occasions: holidayStatus(),
        // Which mail driver the process actually picked up. Answers the
        // "SMTP is set but nothing is sent" question without a shell on
        // the box: 'log' means the container never saw PIKDAME_SMTP_HOST.
        mailDriver: mailer.configured ? 'smtp' : 'log',
        uptimeSeconds: Math.round(process.uptime()),
        sessions: registry.size,
        connectedPlayers: players,
        rssMb: Math.round(mem.rss / 1024 / 1024),
        heapUsedMb: Math.round(mem.heapUsed / 1024 / 1024),
        publicMode: PUBLIC_MODE,
        node: process.version,
      })
    );
    return;
  }
  if (filePath === '/admin' || filePath.startsWith('/admin/')) {
    handleAdminRequest(req, res, filePath).catch((err) => {
      logCrash('admin', err, { path: filePath });
      if (!res.headersSent) { res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Interner Fehler'); }
      else res.end();
    });
    return;
  }
  // ---------------- Benutzerkonten-API ----------------
  if (filePath.startsWith('/api/') || filePath === '/verify' || filePath === '/unsubscribe') {
    // handleAccountRequest ist async: eine unerwartete Exception (z.B. aus
    // Postgres) darf weder als unhandledRejection enden noch die HTTP-Antwort
    // ewig offen lassen - der Client bekommt ein sauberes 500.
    handleAccountRequest(req, res, filePath).catch((err) => {
      logCrash('account-api', err, { path: filePath });
      if (!res.headersSent) sendJson(res, 500, { error: 'Interner Fehler - bitte erneut versuchen.' });
      else res.end();
    });
    return;
  }
  if (filePath === '/challengeboardz') {
    challengeBoardResponse(req, res).catch((err) => {
      logCrash('challenge-board', err);
      if (!res.headersSent) sendJson(res, 500, { error: 'Interner Fehler - bitte erneut versuchen.' });
      else res.end();
    });
    return;
  }
  if (filePath === '/changelogz') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(CHANGELOG_TEXT);
    return;
  }
  if (filePath === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('ok');
    return;
  }
  if (filePath === '/') filePath = '/index.html';
  // Themenseiten unter sprechender Adresse OHNE .html: /romme-regeln statt
  // /romme-regeln.html. Der canonical-Verweis der Seiten zeigt auf genau
  // diese Form - zwei erreichbare Adressen fuer denselben Inhalt waeren
  // doppelter Inhalt.
  if (SEO_PAGES.includes(filePath.slice(1))) filePath = `${filePath}.html`;
  if (filePath === '/impressum.html') {
    if (etagMatches(req.headers['if-none-match'], IMPRINT_ETAG)) {
      res.writeHead(304, { ETag: IMPRINT_ETAG, 'Cache-Control': 'no-cache' });
      res.end();
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME_TYPES['.html'], 'Cache-Control': 'no-cache', ETag: IMPRINT_ETAG });
    res.end(IMPRINT_PAGE);
    return;
  }
  const resolved = path.normalize(path.join(PUBLIC_DIR, filePath));

  // Verhindert Verzeichnis-Traversal außerhalb von public/
  if (!resolved.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Verboten');
    return;
  }

  fs.stat(resolved, (statErr, stat) => {
    if (statErr || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Nicht gefunden');
      return;
    }
    // 'no-cache' means REVALIDATE, not 'never cache' - but revalidation
    // needs a validator. Without one the browser re-downloaded every
    // bundle on every single navigation (client.js alone is ~220 kB raw).
    // Size + mtime + app version is enough: a redeploy changes at least
    // one of them, and the version also covers the stamp injected below.
    const etag = `W/"${stat.size.toString(16)}-${stat.mtimeMs.toString(16)}-${APP_VERSION}"`;
    const ext = path.extname(resolved);
    // Icons and fonts are content-stable between releases and are re-requested on
    // every cold start; everything else must revalidate so a new release
    // actually reaches the player.
    const cacheControl = filePath.startsWith('/icons/') || filePath.startsWith('/fonts/')
      ? 'public, max-age=86400'
      : HASHED_MUSIC_RE.test(filePath) ? 'public, max-age=31536000, immutable' : 'no-cache';
    if (etagMatches(req.headers['if-none-match'], etag)) {
      res.writeHead(304, { ETag: etag, 'Cache-Control': cacheControl });
      res.end();
      return;
    }
    fs.readFile(resolved, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Nicht gefunden');
        return;
      }
      // PWA auto-update, part 1: stamp the serving server's version INTO the
      // client bundle. A stale cached client carries a stale stamp - the
      // client compares it against /statusz and reloads itself once.
      if (resolved.endsWith(`${path.sep}client.js`)) {
        data = Buffer.concat([
          Buffer.from(`window.__PIKDAME_BUILD='${APP_VERSION}';\n`),
          data,
        ]);
      }
      // no-cache = ALWAYS revalidate (a tiny 304 when unchanged). Without it,
      // browsers kept week-old client.js against a nightly-updated server -
      // the source of 'raw badge codes' and invisibly firing new features.
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Cache-Control': cacheControl,
        ETag: etag,
      });
      res.end(data);
    });
  });
}

// CSP/HSTS etc. come from the app, not the proxy: they ship with this image.
const securityHeadersFor = createSecurityHeaders({
  html: fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8'),
  baseUrl: process.env.PIKDAME_BASE_URL,
});
const server = http.createServer((req, res) => {
  for (const [k, v] of Object.entries(securityHeadersFor(req.headers.host))) res.setHeader(k, v);
  serveStatic(req, res);
});

// --- WebSocket-Server ---------------------------------------------------------

// --- Konfiguration für gehosteten Betrieb (alles optional - der
// iPhone-/Hotspot-Betrieb läuft mit den Defaults unverändert) -------------
// PIKDAME_PUBLIC_MODE=1   -> Profile/Teams/Statistik deaktiviert (Fremde
//                            sollen keine Namen/Statistiken anderer sehen)
// PIKDAME_TRUST_PROXY=1   -> Client-IP aus X-Forwarded-For lesen (NUR hinter
//                            eigenem Reverse-Proxy setzen, sonst fälschbar!)
// PIKDAME_ALLOWED_ORIGIN  -> wenn gesetzt: WebSocket-Verbindungen nur von
//                            dieser Origin (z. B. https://spiel.example.org)
const APP_VERSION = require('./package.json').version;
let CHANGELOG_TEXT = '';
try {
  CHANGELOG_TEXT = require('fs').readFileSync(require('path').join(__dirname, 'CHANGELOG.md'), 'utf8');
} catch (e) {
  CHANGELOG_TEXT = `# Changelog\n\nVersion ${APP_VERSION}`;
}

const PUBLIC_MODE = process.env.PIKDAME_PUBLIC_MODE === '1';
const YEAR_REVIEW_PREVIEW = process.env.PIKDAME_YEAR_REVIEW_PREVIEW === '1';
const TRUST_PROXY = process.env.PIKDAME_TRUST_PROXY === '1';
const ALLOWED_ORIGIN = process.env.PIKDAME_ALLOWED_ORIGIN || null;
const HEARTBEAT_MS = Number(process.env.PIKDAME_HEARTBEAT_MS) || 30000;

function clientIp(req) {
  if (TRUST_PROXY) {
    const fwd = req.headers['x-forwarded-for'];
    if (typeof fwd === 'string' && fwd.length > 0) return fwd.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

// IP-basierter Brute-Force-Schutz: Fehlversuche pro IP über ein 15-Minuten-
// Fenster (das frühere Limit pro VERBINDUNG war umgehbar, indem man einfach
// neue Verbindungen öffnet). Map wird periodisch geleert - kein Wachstum.
const FAILED_JOIN_WINDOW_MS = 15 * 60 * 1000;
const FAILED_JOIN_LIMIT = 20;
const failedJoinsByIp = new Map(); // ip -> { count, windowStart }

// ---------------------------------------------------------------------------
// Benutzerkonten: HTTP-API (/api/register-passwordless, /api/login, /api/logout, /api/me)
// und der Bestätigungslink (GET /verify?token=...). Kleine JSON-Endpunkte,
// bewusst ohne Framework. IP-Rate-Limit gegen Brute-Force/Registrier-Spam.
// ---------------------------------------------------------------------------
const accountApiByIp = new Map(); // ip -> { count, windowStart }
// Two buckets. The strict one guards what can be abused: password checks,
// new accounts, mails, credential changes - 20 per 10 min per IP. Reads and
// fetching a passkey challenge cost nothing and prove nothing, so they get a
// generous bucket: a family behind one home router shares a single IP, and
// every opening of the account dialog makes a few of those calls.
const ACCOUNT_CHEAP_ENDPOINTS = new Set([
  '/api/me', '/api/ladder', '/api/account/methods',
  '/api/passkey/login/options', '/api/passkey/add/options',
  '/api/season-result/seen',
]);
const accountCheapByIp = new Map();
function accountRateLimited(ip, filePath = '') {
  const WINDOW_MS = 10 * 60 * 1000;
  const cheap = ACCOUNT_CHEAP_ENDPOINTS.has(filePath);
  const map = cheap ? accountCheapByIp : accountApiByIp;
  const MAX = cheap ? 200 : 20;
  const now = Date.now();
  let e = map.get(ip);
  if (!e || now - e.windowStart > WINDOW_MS) {
    e = { count: 0, windowStart: now };
    map.set(ip, e);
  }
  e.count += 1;
  return e.count > MAX;
}

function readJsonBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 10 * 1024) {
        resolve(null); // zu gross
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(body || '{}'));
      } catch (e) {
        resolve(null);
      }
    });
    req.on('error', () => resolve(null));
  });
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function sendJson(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}

// ---------------------------------------------------------------------------
// Configuration report + admin area (/admin)
// ---------------------------------------------------------------------------
// Admin = an account role from PIKDAME_ADMINS (synced on every start) or the CLI
// (scripts/admin-role.js), never from the web. Entering /admin takes a fresh
// step-up (passkey, else password) and gives a separate cookie session.
const adminStore = accountStore ? createAdminStore(db) : null;
const ADMIN_ENABLED = !!adminStore;
const ADMIN_EMAILS = AdminAccess.parseAdminEmails(process.env.PIKDAME_ADMINS);
// The one-line switch: '1' = passkey only; unset = passkey, else the account's password.
const ADMIN_PASSKEY_ONLY = process.env.PIKDAME_ADMIN_PASSKEY_ONLY === '1';
const ADMIN_COOKIE_SECURE = AdminAccess.httpsBase(process.env.PIKDAME_BASE_URL);
const ADMIN_COOKIE = AdminAccess.cookieName(ADMIN_COOKIE_SECURE);
let adminCount = null; // admin accounts at the last count (config report); null = unknown
let lastSmtpProbe = null; // { ok, reason, at }

function currentConfigReport() {
  let onnxActive = false;
  try {
    const OnnxPolicy = require('./game/OnnxPolicy');
    onnxActive = OnnxPolicy.enabled() && OnnxPolicy.available();
  } catch (e) { /* no runtime - heuristic */ }
  return buildConfigReport(process.env, {
    dataDir: DATA_DIR,
    dataDirWritable: DATA_DIR_WRITABLE,
    accountsEnabled: ACCOUNTS_ENABLED,
    onnxActive,
    admin: {
      listed: ADMIN_EMAILS.emails.size, invalid: ADMIN_EMAILS.invalid, active: adminCount,
      passkeyOnly: ADMIN_PASSKEY_ONLY, passkeysEnabled: !!passkeys,
    },
  });
}

async function runSmtpProbe() {
  const r = await mailer.probe();
  lastSmtpProbe = { ok: r.ok, reason: r.reason || '', at: Date.now() };
  return lastSmtpProbe;
}

// Failed step-ups (wrong password, refused passkey): per IP, per account, and
// across all IPs. Generous for a human typo, useless for guessing.
const adminFailsByIp = new Map(); // ip -> { count, windowStart }
const adminFailsByUser = new Map(); // account id -> { count, windowStart }
const ADMIN_FAIL_WINDOW_MS = 15 * 60 * 1000;
const ADMIN_FAIL_LIMIT = 10;
const ADMIN_USER_FAIL_LIMIT = 5;
const ADMIN_GLOBAL_FAIL_LIMIT = 30; // per minute
let adminGlobalFails = { count: 0, windowStart: 0 };
// Test mails per IP: the form must not turn the server into a mail cannon.
const adminMailsByIp = new Map();
function bump(map, ip, windowMs) {
  const now = Date.now();
  let e = map.get(ip);
  if (!e || now - e.windowStart > windowMs) { e = { count: 0, windowStart: now }; map.set(ip, e); }
  e.count += 1;
  return e.count;
}

function readFormBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 4 * 1024) { resolve(null); req.destroy(); }
    });
    req.on('end', () => resolve(new URLSearchParams(body)));
    req.on('error', () => resolve(null));
  });
}

// A separate function on purpose: scripts/gen-docs.js reads an inline
// env-var-or-fallback expression as the variable's documented default.
function mailSiteName() {
  const base = process.env.PIKDAME_BASE_URL;
  return base ? base : 'Pik Dame';
}

// Resource samples for the Monitoring tab - only collected once an admin exists
// or the area is used (nobody could look at them otherwise).
let adminMonitor = null;
function connectedPlayerCount() {
  let players = 0;
  for (const s of registry.sessions.values()) {
    for (const sock of s.sockets.values()) if (sock && sock.readyState === WebSocket.OPEN) players += 1;
  }
  return players;
}
function startAdminMonitor() {
  if (!ADMIN_ENABLED || adminMonitor) return;
  adminMonitor = createMonitor({
    dataDir: DATA_DIR,
    stats: () => ({ sessions: registry.size, players: connectedPlayerCount() }),
  });
  adminMonitor.start();
}

function adminRuntime() {
  let players = 0;
  for (const s of registry.sessions.values()) {
    for (const sock of s.sockets.values()) if (sock && sock.readyState === WebSocket.OPEN) players += 1;
  }
  return {
    version: APP_VERSION,
    uptimeSeconds: Math.round(process.uptime()),
    sessions: registry.size,
    connectedPlayers: players,
    rssMb: Math.round(process.memoryUsage().rss / 1024 / 1024),
    node: process.version,
  };
}

/** 'ip' | 'global' | 'user' when failed step-ups lock this attempt out, else null. */
function stepUpLocked(ip, userId) {
  const now = Date.now();
  const hit = (map, key, limit) => {
    const e = map.get(key);
    return !!e && now - e.windowStart <= ADMIN_FAIL_WINDOW_MS && e.count >= limit;
  };
  if (hit(adminFailsByIp, ip, ADMIN_FAIL_LIMIT)) return 'ip';
  if (now - adminGlobalFails.windowStart <= 60 * 1000 && adminGlobalFails.count >= ADMIN_GLOBAL_FAIL_LIMIT) return 'global';
  if (userId != null && hit(adminFailsByUser, userId, ADMIN_USER_FAIL_LIMIT)) return 'user';
  return null;
}

function noteStepUpFailure(ip, userId) {
  bump(adminFailsByIp, ip, ADMIN_FAIL_WINDOW_MS);
  bump(adminFailsByUser, userId, ADMIN_FAIL_WINDOW_MS);
  const now = Date.now();
  if (now - adminGlobalFails.windowStart > 60 * 1000) adminGlobalFails = { count: 0, windowStart: now };
  adminGlobalFails.count += 1;
}

/** Does this signed-in account hold the admin role? An address in PIKDAME_ADMINS whose
 *  account was confirmed after the last start gets its grant here, not only at the next one. */
async function adminRoleOf(user) {
  if (!adminStore || !user || !user.id) return false;
  if (await adminStore.isAdmin(user.id)) return true;
  if (!ADMIN_EMAILS.emails.has(AdminAccess.normEmail(user.email))) return false;
  try {
    const granted = await adminStore.ensureEnvGrant(user.id);
    if (granted) console.log(`[admin] Rolle aus PIKDAME_ADMINS vergeben: ${granted}`);
  } catch (e) {
    logCrash('admin-role', e);
    return false;
  }
  return adminStore.isAdmin(user.id);
}

/** PIKDAME_ADMINS -> roles, once per start (before the config report counts them). */
async function syncAdminRoles() {
  if (!adminStore) return;
  if (ADMIN_EMAILS.invalid.length) console.log(`[admin] PIKDAME_ADMINS: Eintrag ${ADMIN_EMAILS.invalid.join(', ')} ist keine E-Mail-Adresse (ignoriert)`);
  try {
    const r = await adminStore.syncEnvAdmins(ADMIN_EMAILS.emails);
    adminCount = r.admins;
    if (r.granted.length) console.log(`[admin] Rolle aus PIKDAME_ADMINS vergeben: ${r.granted.join(', ')}`);
    if (r.revoked.length) console.log(`[admin] Rolle aus PIKDAME_ADMINS entzogen: ${r.revoked.join(', ')}`);
    if (r.waiting) console.log(`[admin] PIKDAME_ADMINS: ${r.waiting} Adresse(n) noch ohne bestätigtes Konto - die Rolle folgt mit der Bestätigung`);
  } catch (e) {
    adminCount = null;
    console.error(`[admin] PIKDAME_ADMINS nicht abgeglichen: ${e.message}`);
  }
}

// Read-only views go into the audit coarsely: once per tab and admin session.
const adminViewsLogged = new Map(); // session token hash -> Set of tabs
function auditView(session, tab, ip) {
  let tabs = adminViewsLogged.get(session.tokenHash);
  if (!tabs) {
    if (adminViewsLogged.size >= 1000) adminViewsLogged.clear();
    tabs = new Set();
    adminViewsLogged.set(session.tokenHash, tabs);
  }
  if (tabs.has(tab)) return;
  tabs.add(tab);
  adminStore.audit({ userId: session.userId, userName: session.username, action: 'view', target: tab, ip });
}

const STEP_UP_REFUSED = {
  'passkey-required': 'Für den Admin-Bereich ist ein Passkey nötig. Lege im Spiel unter Konto → Anmeldewege einen an.',
  'no-method': 'Dein Konto hat weder Passkey noch Passwort. Lege im Spiel unter Konto → Anmeldewege einen Passkey an.',
};

/** POST /admin/step-up/start|verify: the game sign-in token (JSON body, never the URL) plus a
 *  fresh passkey assertion or the password; answered with the admin cookie. */
async function handleStepUp(req, res, filePath, ip) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Nur POST.' });
  const site = req.headers['sec-fetch-site'];
  if (site && site !== 'same-origin') return sendJson(res, 403, { error: 'Ungültige Anfrage.' });
  const lockedOut = (why) => {
    res.writeHead(429, { 'Content-Type': 'application/json; charset=utf-8', 'Retry-After': why === 'global' ? '60' : '900' });
    res.end(JSON.stringify({ error: 'Zu viele Fehlversuche - bitte in 15 Minuten erneut versuchen.', reason: 'locked' }));
  };
  const ipLocked = stepUpLocked(ip, null);
  if (ipLocked) return lockedOut(ipLocked);
  if (accountRateLimited(ip, filePath)) return sendJson(res, 429, { error: 'Zu viele Anfragen - bitte kurz warten.', reason: 'locked' });
  const body = await readJsonBody(req);
  if (!body) return sendJson(res, 400, { error: 'Ungültige Anfrage.' });
  const acc = await accountStore.accountForSession(body.token);
  if (!acc) return sendJson(res, 403, { error: 'Bitte zuerst im Spiel mit deinem Konto anmelden.', reason: 'signin' });
  if (!(await adminRoleOf(acc))) {
    await adminStore.audit({ userId: acc.id, userName: acc.username, action: 'step_up.denied', ip });
    return sendJson(res, 403, { error: 'Dein Konto hat keinen Zugang zum Admin-Bereich.', reason: 'forbidden' });
  }
  const locked = stepUpLocked(ip, acc.id);
  if (locked) return lockedOut(locked);
  const choice = AdminAccess.stepUpMethod({
    passkeys: acc.credentials.length, hasPassword: acc.hasPassword, passkeysEnabled: !!passkeys, passkeyOnly: ADMIN_PASSKEY_ONLY,
  });
  if (choice.refused) return sendJson(res, 403, { error: STEP_UP_REFUSED[choice.refused], reason: choice.refused });
  const method = choice.method;

  if (filePath === '/admin/step-up/start') {
    if (method === 'password') return sendJson(res, 200, { ok: true, method, username: acc.username, email: acc.email });
    const r = await passkeys.startStepUp({ credentials: acc.credentials, accountId: acc.id });
    return sendJson(res, 200, { ok: true, method, username: acc.username, flowId: r.flowId, options: r.options });
  }

  let failure = null;
  if (method === 'passkey') {
    const r = await passkeys.finishStepUp(body.flowId, body.response, (id) => accountStore.credentialById(id), acc.id);
    if (r.error) failure = r.error;
    else await accountStore.touchCredential(r.credentialId, r.newCounter);
  } else {
    const ok = await accountStore.checkPassword(acc.id, body.password);
    if (ok === null) return sendJson(res, 503, { error: 'Konto-Datenbank ist gerade nicht erreichbar - bitte später erneut versuchen.' });
    if (!ok) failure = 'Das Passwort stimmt nicht.';
  }
  if (failure) {
    noteStepUpFailure(ip, acc.id);
    await adminStore.audit({ userId: acc.id, userName: acc.username, action: 'step_up.failed', details: { reason: method }, ip });
    console.log(`[admin] Admin-Anmeldung fehlgeschlagen: ${acc.username} (${method})`);
    return sendJson(res, 401, { error: failure, reason: 'failed' });
  }
  const token = await adminStore.createSession({ userId: acc.id, loginToken: body.token, method });
  await adminStore.audit({ userId: acc.id, userName: acc.username, action: 'step_up.ok', details: { method }, ip });
  console.log(`[admin] Admin-Anmeldung: ${acc.username} (${method})`);
  res.writeHead(200, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Set-Cookie': AdminAccess.sessionCookie(token, { secure: ADMIN_COOKIE_SECURE }),
  });
  res.end(JSON.stringify({ ok: true }));
}

const ADMIN_HTML_HEADERS = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
};

async function handleAdminRequest(req, res, filePath) {
  // Without accounts there can be no admin: indistinguishable from any unknown path.
  if (!ADMIN_ENABLED) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Nicht gefunden');
    return;
  }
  // "/admin/" (browser autocomplete likes the trailing slash): redirect to the canonical path.
  if (filePath.length > 1 && filePath.endsWith('/')) {
    const query = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
    res.writeHead(302, { Location: filePath.replace(/\/+$/, '') + query, 'Cache-Control': 'no-store' });
    res.end();
    return;
  }
  const ip = clientIp(req);
  if (filePath === '/admin/step-up/start' || filePath === '/admin/step-up/verify') return handleStepUp(req, res, filePath, ip);

  const isPost = req.method === 'POST';
  const cookieToken = AdminAccess.readCookie(req.headers.cookie, ADMIN_COOKIE);
  // The charts' 15-second refresh is no activity: it neither keeps the session alive...
  const isPoll = filePath === '/admin/monitor/data';
  const session = cookieToken ? await adminStore.sessionFor(cookieToken, { touch: !isPoll }) : null;
  if (!session) {
    // ...nor gets the step-up page (admin-monitor.js reloads into it).
    if (isPoll) {
      res.writeHead(403, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ error: 'Admin-Sitzung abgelaufen.' }));
      return;
    }
    // A POST without a session does nothing; after the step-up the page reloads by GET.
    const headers = { ...ADMIN_HTML_HEADERS };
    if (cookieToken) headers['Set-Cookie'] = AdminAccess.clearedCookie({ secure: ADMIN_COOKIE_SECURE });
    res.writeHead(isPost ? 403 : 200, headers);
    res.end(AdminPage.renderStepUpPage());
    return;
  }
  startAdminMonitor();

  // SameSite=Strict keeps the cookie off cross-site forms; same origin and the
  // session's CSRF token on top.
  async function readAdminForm() {
    const site = req.headers['sec-fetch-site'];
    const form = await readFormBody(req);
    if ((site && site !== 'same-origin') || !form || !AdminAccess.csrfValid(form.get('csrf'), cookieToken)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Ungültige Anfrage');
      return null;
    }
    return form;
  }
  const csrf = AdminAccess.csrfToken(cookieToken);
  const audit = (action, target = null, details = {}) =>
    adminStore.audit({ userId: session.userId, userName: session.username, action, target, details, ip });
  // Admin accounts are marked in the list and cannot be deleted here (the role is the operator's).
  const adminNames = async () => new Set((await adminStore.listAdmins()).map((a) => a.username.toLowerCase()));
  let tab = 'config';
  let monitorRange = '1h';
  let notice = null;

  if (filePath === '/admin/logout') {
    if (!isPost) { res.writeHead(303, { Location: '/admin' }); res.end(); return; }
    const form = await readAdminForm();
    if (!form) return;
    await adminStore.endSession(cookieToken);
    adminViewsLogged.delete(session.tokenHash);
    await audit('logout');
    console.log(`[admin] Abgemeldet: ${session.username}`);
    res.writeHead(303, { Location: '/', 'Cache-Control': 'no-store', 'Set-Cookie': AdminAccess.clearedCookie({ secure: ADMIN_COOKIE_SECURE }) });
    res.end();
    return;
  }
  if (filePath === '/admin/mail') {
    if (!isPost) { res.writeHead(303, { Location: '/admin' }); res.end(); return; }
    const form = await readAdminForm();
    if (!form) return;
    if (form.get('action') === 'send') {
      const to = String(form.get('to') || '').trim();
      if (!AdminPage.validRecipient(to)) {
        notice = { ok: false, text: 'Bitte eine gültige Empfängeradresse eingeben.' };
      } else if (bump(adminMailsByIp, ip, 10 * 60 * 1000) > 5) {
        notice = { ok: false, text: 'Höchstens 5 Testmails in 10 Minuten.' };
      } else if (!mailer.configured) {
        notice = { ok: false, text: 'Kein SMTP-Server konfiguriert - die Mail steht nur im Log.' };
        await mailer.send({ to, subject: 'Pik Dame: Testmail', text: 'Testmail von der Admin-Seite.' });
        await audit('mail.test', to, { delivered: false });
      } else {
        const site = mailSiteName();
        const r = await mailer.send({
          to,
          subject: 'Pik Dame: Testmail',
          text: `Diese Testmail kommt von der Admin-Seite (${site}).\n\nWenn sie angekommen ist, funktioniert der Mailversand.\n`,
        });
        await audit('mail.test', to, { delivered: !!r.delivered });
        notice = r.delivered
          ? { ok: true, text: `Testmail an ${to} wurde vom SMTP-Server angenommen.` }
          : { ok: false, text: `Versand fehlgeschlagen: ${r.reason}` };
      }
    } else if (form.get('action') === 'review') {
      // The year-review mail as the player would get it: real numbers for a
      // name, else example numbers; the unsubscribe link is a dead dummy.
      const to = String(form.get('to') || '').trim();
      const player = String(form.get('player') || '').trim();
      if (!AdminPage.validRecipient(to)) {
        notice = { ok: false, text: 'Bitte eine gültige Empfängeradresse eingeben.' };
      } else if (bump(adminMailsByIp, ip, 10 * 60 * 1000) > 5) {
        notice = { ok: false, text: 'Höchstens 5 Testmails in 10 Minuten.' };
      } else {
        const year = yearOf(gameDay());
        const real = player ? await yearReviewFor(player, year) : null;
        const base = publicBase(req);
        const mail = composeReviewMail({
          review: real || sampleReview(year), name: player || 'Katzenfreund', lang: 'de',
          appUrl: `${base}/?jahr=${year}`, unsubscribeUrl: `${base}/unsubscribe?t=vorschau`,
        });
        const r = await mailer.send({ to, subject: `[Vorschau] ${mail.subject}`, text: mail.text, html: mail.html });
        await audit('mail.review_preview', to, { delivered: !!r.delivered });
        const what = real ? `Zahlen von ${player}` : player ? `Beispielzahlen - für ${player} gibt es ${year} keine Partie` : 'Beispielzahlen';
        notice = r.delivered
          ? { ok: true, text: `Jahresrückblick-Vorschau (${what}) an ${to} wurde vom SMTP-Server angenommen.` }
          : { ok: false, text: mailer.configured ? `Versand fehlgeschlagen: ${r.reason}` : 'Kein SMTP-Server konfiguriert - die Vorschau steht nur im Log.' };
      }
    } else {
      const r = await runSmtpProbe();
      await audit('mail.probe', null, { ok: r.ok });
      notice = mailer.configured
        ? { ok: r.ok, text: r.ok ? 'Anmeldung am SMTP-Server erfolgreich.' : `SMTP-Prüfung fehlgeschlagen: ${r.reason}` }
        : { ok: false, text: 'Kein SMTP-Server konfiguriert.' };
    }
  } else if (filePath === '/admin/users') {
    tab = 'users';
    if (isPost) {
      const form = await readAdminForm();
      if (!form) return;
      const action = form.get('action');
      const username = String(form.get('username') || '').trim();
      if (!ACCOUNTS_ENABLED) {
        notice = { ok: false, text: 'Benutzerkonten sind auf diesem Server nicht aktiv.' };
      } else if ((action === 'ask-delete' || action === 'delete') && (await adminNames()).has(username.toLowerCase())) {
        notice = { ok: false, text: `„${username}“ ist ein Admin-Konto und lässt sich hier nicht löschen. Erst die Rolle entziehen: aus PIKDAME_ADMINS nehmen oder node scripts/admin-role.js revoke <E-Mail>.` };
      } else if (action === 'ask-delete') {
        // Step 1 of 2: no script for a confirm() dialog, so the question and
        // the real delete button appear in the notice area.
        notice = {
          ok: false,
          text: `Benutzer „${username}“ wirklich löschen? Konto, Anmeldungen und Spielversuche werden entfernt, in beendeten Partien wird der Name unkenntlich, der Name ist danach wieder frei.`,
          html: AdminPage.confirmDeleteHtml(csrf, username),
        };
      } else if (action === 'delete') {
        const r = await accountStore.deleteUser(username);
        if (r.ok) console.log(`[admin] Benutzer gelöscht: ${r.username}`);
        // The name is a guest name again: favourites are an account feature.
        if (r.ok) try { await playerStore.setFavoriteBadges(r.username, []); } catch (e) { logCrash('admin-favorites', e); }
        // Its play attempts go too (privacy page); the account is gone, so a failure names the SQL.
        const attempts = r.ok ? await playEvents.deleteByName(r.username) : 0;
        // Its seats in finished matches stay for the others, without name and link.
        const seats = r.ok ? await gameHistoryStore.anonymizeName(r.username) : 0;
        if (seats === null) logCrash('admin-anonymize', new Error(`seats of ${nameKey(r.username)} not anonymised`));
        if (!r.ok) notice = { ok: false, text: r.error };
        else if (attempts === null) notice = { ok: false, text: `Benutzer „${r.username}“ wurde gelöscht, seine Spielversuche aber nicht (Datenbankfehler). Nachholen: DELETE FROM play_attempts WHERE player_key = '${nameKey(r.username)}';` };
        else notice = { ok: true, text: `Benutzer „${r.username}“ wurde gelöscht${attempts ? ` (mit ${attempts} Spielversuch${attempts === 1 ? '' : 'en'})` : ''}.` };
        if (r.ok) await audit('user.delete', r.username, attempts ? { attempts } : {});
      } else if (action === 'login-link') {
        if (bump(adminMailsByIp, ip, 10 * 60 * 1000) > 5) {
          notice = { ok: false, text: 'Höchstens 5 Mails in 10 Minuten.' };
        } else {
          const link = await accountStore.createLoginLink(username);
          if (!link) {
            notice = { ok: false, text: 'Anmelde-Links gibt es nur für bestätigte Konten.' };
          } else {
            const mail = await sendLoginLinkMail(req, link.username, link.email, link.token);
            console.log(`[admin] Anmelde-Link gesendet: ${link.username} (${mail.delivered ? 'zugestellt' : 'nur im Log'})`);
            await audit('user.login_link', link.username, { delivered: !!mail.delivered });
            notice = mail.delivered
              ? { ok: true, text: `Anmelde-Link an ${link.email} wurde vom SMTP-Server angenommen (15 Minuten gültig).` }
              : { ok: false, text: `Link erstellt, aber die Mail ging nicht raus (${mail.reason}) - der Link steht im Server-Log.` };
          }
        }
      } else if (action === 'resend') {
        if (bump(adminMailsByIp, ip, 10 * 60 * 1000) > 5) {
          notice = { ok: false, text: 'Höchstens 5 Mails in 10 Minuten.' };
        } else {
          let r = await accountStore.renewVerification(username);
          // Password-less sign-ups get the code + sign-in link mail: the plain
          // confirmation link would leave them without any way to sign in.
          if (r.ok && r.passwordless) r = { ok: true, passwordless: true, ...(await accountStore.renewSignupCode(r.email)) };
          if (r.error || !r.verifyToken) {
            notice = { ok: false, text: r.error || 'Benutzer nicht gefunden.' };
          } else {
            const mail = r.passwordless
              ? await sendSetupMail(req, r.username, r.email, r.verifyToken, r.code)
              : await sendVerificationMail(req, r.username, r.email, r.verifyToken);
            console.log(`[admin] Bestätigungsmail neu gesendet: ${r.username} (${mail.delivered ? 'zugestellt' : 'nur im Log'})`);
            await audit('user.resend', r.username, { delivered: !!mail.delivered });
            notice = mail.delivered
              ? { ok: true, text: r.passwordless
                ? `Neue Mail mit Code und Link an ${r.email} wurde vom SMTP-Server angenommen. Der Code gilt 15 Minuten, der Link 48 Stunden; die alten gelten nicht mehr.`
                : `Neue Bestätigungsmail an ${r.email} wurde vom SMTP-Server angenommen. Der Link ist 48 Stunden gültig, der alte gilt nicht mehr.` }
              : { ok: false, text: `Neuer Link erstellt, aber die Mail ging nicht raus (${mail.reason}) - der Link steht im Server-Log.` };
          }
        }
      } else {
        notice = { ok: false, text: 'Unbekannte Aktion.' };
      }
    }
  } else if (filePath === '/admin/monitor' || filePath === '/admin/monitor/data') {
    tab = 'monitor';
    startAdminMonitor();
    const wanted = new URL(req.url, 'http://localhost').searchParams.get('range');
    monitorRange = ['1h', '24h', '7d', '30d'].includes(wanted) ? wanted : '1h';
    if (filePath === '/admin/monitor/data') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' });
      res.end(JSON.stringify(AdminPage.monitorData(adminMonitor.series(monitorRange), adminMonitor.current())));
      return;
    }
  } else if (filePath === '/admin/stuck') {
    tab = 'stuck';
  } else if (filePath === '/admin/audit') {
    tab = 'audit';
  } else if (filePath !== '/admin') {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Nicht gefunden');
    return;
  }

  let users = null;
  let admins = null;
  if (tab === 'users' && ACCOUNTS_ENABLED && typeof accountStore.listUsers === 'function') {
    [users, admins] = await Promise.all([accountStore.listUsers(500), adminNames().catch(() => new Set())]);
  }
  let audits = null;
  if (tab === 'audit') {
    const page = Number(new URL(req.url, 'http://localhost').searchParams.get('page')) || 1;
    audits = await adminStore.auditPage({ page }).catch((e) => ({ error: e.message }));
  }
  if (tab === 'config') adminCount = await adminStore.adminCount().catch(() => adminCount);
  if (!isPost) auditView(session, tab, ip);
  let stuck = null;
  if (tab === 'stuck') {
    const params = new URL(req.url, 'http://localhost').searchParams;
    const mode = ['puzzle', 'tutorial'].includes(params.get('mode')) ? params.get('mode') : 'tower';
    const player = sanitizeName(params.get('player') || '', 24);
    if (mode === 'puzzle') {
      const days = AdminPage.PUZZLE_RANGES.includes(Number(params.get('days'))) ? Number(params.get('days')) : AdminPage.PUZZLE_DEFAULT_DAYS;
      const to = gameDay();
      const [report, attempts] = await Promise.all([
        playEvents.puzzleReport({ from: addDays(to, 1 - days), to }),
        player ? playEvents.playerAttempts(player, { mode }) : null,
      ]);
      stuck = { mode, days, player, report, attempts };
    } else if (mode === 'tutorial') {
      const version = /^v\d{1,4}$/.test(params.get('version') || '') ? params.get('version') : TUTORIAL_VERSION;
      stuck = { mode, version, current: TUTORIAL_VERSION, report: await playEvents.tutorialReport(version) };
    } else {
      const current = BotTower.monthOf(gameDay());
      const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(params.get('month') || '') ? params.get('month') : current;
      const [report, attempts] = await Promise.all([
        playEvents.towerReport(month),
        player ? playEvents.playerAttempts(player) : null,
      ]);
      stuck = { mode, current, month, player, report, attempts };
    }
  }

  res.writeHead(200, ADMIN_HTML_HEADERS);
  res.end(AdminPage.renderAdminPage({
    tab,
    report: currentConfigReport(),
    runtime: adminRuntime(),
    version: APP_VERSION,
    smtpProbe: lastSmtpProbe,
    notice,
    csrf,
    mailConfigured: mailer.configured,
    users,
    admins,
    stuck,
    audit: audits,
    session,
    monitor: tab === 'monitor' ? { current: adminMonitor.current(), range: monitorRange } : null,
  }));
}

// Guest -> account: players who played under a name first and registered it
// later keep their progress. The name-based profile (PlayerStore) is theirs
// already - joinSession only lets a verified account's owner use the name -
// and this carries its level numbers into the account, once per account,
// never into the season (see PgAccountStore.importProfile). Best effort: never
// blocks verify or login.
async function importGuestProfile(username) {
  if (!ACCOUNTS_ENABLED || typeof accountStore.importProfile !== 'function') return null;
  try {
    const profile = await playerStore.getPlayerByName(username);
    if (!profile) return null;
    const r = await accountStore.importProfile(username, {
      xp: profile.xp || 0,
      games: profile.gamesPlayed || 0,
      wins: profile.gamesWon || 0,
    });
    if (r && r.imported) console.log(`[account] Gast-Fortschritt übernommen: ${username} (${profile.xp || 0} EP, ${profile.gamesPlayed || 0} Spiele)`);
    return r;
  } catch (err) {
    logCrash('import-profile', err, { player: username });
    return null;
  }
}

// Season finale: an ended season is written down once (idempotent in the store,
// so a restart or a second instance is harmless); checked again per new season.
let seasonsCheckedFor = null;
async function maybeFinalizeSeasons() {
  if (!ACCOUNTS_ENABLED || typeof accountStore.finalizeSeasons !== 'function') return;
  const season = seasonForDate(gameDay());
  if (seasonsCheckedFor === season) return;
  seasonsCheckedFor = season;
  try {
    const done = await accountStore.finalizeSeasons(season);
    if (!done) seasonsCheckedFor = null; // database down: next request tries again
    for (const d of done || []) console.log(`[season] Saison ${d.season} abgeschlossen: ${d.ranked} in der Wertung, ${d.awards} Abzeichen`);
  } catch (err) {
    seasonsCheckedFor = null;
    logCrash('season-finale', err);
  }
}

/** The account's finished seasons for /api/me and /api/ladder. Fails soft:
 *  a failing /api/me would sign the client out. */
async function seasonInfoFor(username) {
  if (typeof accountStore.seasonResultsFor !== 'function') return {};
  try {
    await maybeFinalizeSeasons();
    const results = (await accountStore.seasonResultsFor(username)) || [];
    const view = (r) => ({ season: r.season, place: r.place, award: r.award, seasonXp: r.seasonXp, ranked: r.ranked });
    const unseen = results.find((r) => !r.seen);
    return {
      lastSeason: results[0] ? view(results[0]) : null,
      seasonAwards: results.filter((r) => r.award).map(view),
      ...(unseen ? { seasonResult: view(unseen) } : {}),
    };
  } catch (err) {
    logCrash('season-info', err);
    return {};
  }
}

// The confirmation mail - at registration and when the admin page sends it
// again. Base URL from the environment (Docker), else from the request.
function publicBase(req) {
  return (process.env.PIKDAME_BASE_URL || `http://${req.headers.host || 'localhost'}`).replace(/\/$/, '');
}

function sendVerificationMail(req, username, email, verifyToken) {
  const verifyUrl = `${publicBase(req)}/verify?token=${verifyToken}`;
  return mailer.send({
    to: email,
    subject: 'Pik Dame: E-Mail-Adresse bestätigen',
    text: `Hallo ${username},\n\nwillkommen bei Pik Dame! Bitte bestätige deine E-Mail-Adresse über diesen Link:\n\n${verifyUrl}\n\nDer Link ist 48 Stunden gültig. Falls du dich nicht registriert hast, ignoriere diese Mail einfach.\n`,
  });
}

// Confirmation mail of the password-less sign-up: a 6-digit code for the open
// dialog (the passkey is then created on the device that signed up) and a link
// for those who prefer to click. Either one confirms and signs in; the choice
// "Passkey or password" comes after that.
function sendSetupMail(req, username, email, verifyToken, code) {
  const url = `${publicBase(req)}/?verify=${verifyToken}`;
  return mailer.send({
    to: email,
    subject: `Pik Dame: Dein Bestätigungscode ${code}`,
    text: `Hallo ${username},\n\nwillkommen bei Pik Dame! Dein Bestätigungscode:\n\n    ${code}\n\nGib ihn im offenen Registrierungsfenster ein (15 Minuten gültig). Oder bestätige über diesen Link:\n\n${url}\n\nDanach bist du angemeldet und wählst, wie du dich künftig anmeldest: mit einem Passkey (Face ID, Touch ID, Passwort-Manager) oder mit einem Passwort.\n\nFalls du dich nicht registriert hast, ignoriere diese Mail einfach.\n`,
  });
}

// E-mail login link: the way back in after losing a passkey or forgetting the
// password. 15 minutes, single use; the link signs in, and the account dialog
// then offers to add a passkey or set a password.
function sendLoginLinkMail(req, username, email, token) {
  const url = `${publicBase(req)}/?login=${token}`;
  return mailer.send({
    to: email,
    subject: 'Pik Dame: Dein Anmelde-Link',
    text: `Hallo ${username},\n\nmit diesem Link meldest du dich bei Pik Dame an:\n\n${url}\n\nDer Link ist 15 Minuten gültig und funktioniert nur einmal. Danach kannst du im Konto-Bereich einen neuen Passkey anlegen oder ein Passwort festlegen.\n\nFalls du keinen Link angefordert hast, ignoriere diese Mail einfach - ohne den Link passiert nichts.\n`,
  });
}

// Login-link requests per target address: the form must not become a way to
// flood someone's inbox (the per-IP account limit alone would allow 20).
const loginLinkRequests = new Map(); // lower(name|mail) -> { count, windowStart }

async function handleAccountRequest(req, res, filePath) {
  // GET /verify?token=... - der Link aus der Bestätigungs-Mail (HTML-Antwort)
  if (filePath === '/verify') {
    const url = new URL(req.url, 'http://localhost');
    const result = ACCOUNTS_ENABLED
      ? await accountStore.verifyEmail(url.searchParams.get('token'))
      : { error: 'Konten sind auf diesem Server nicht verfügbar.' };
    const ok = !!result.ok;
    if (ok) await importGuestProfile(result.username);
    res.writeHead(ok ? 200 : 400, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`<!DOCTYPE html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pik Dame - E-Mail-Bestätigung</title>
<body style="font-family:sans-serif;background:#14171c;color:#eef1f4;display:flex;min-height:100dvh;align-items:center;justify-content:center;text-align:center;padding:20px">
<div><h1>${ok ? '✅ E-Mail bestätigt!' : '❌ Bestätigung fehlgeschlagen'}</h1>
<p>${ok ? `Willkommen, ${escapeHtml(result.username)}! Du kannst dich jetzt im Spiel anmelden.` : escapeHtml(result.error)}</p>
<p><a href="/" style="color:#2fd6b0">Zurück zum Spiel</a></p></div></body></html>`);
    return;
  }

  // Unsubscribe link from the year-review mail. GET only asks (mailbox link
  // scanners open links); POST switches off: the page's button and the RFC 8058
  // one-click from the mail client (List-Unsubscribe=One-Click).
  if (filePath === '/unsubscribe') {
    if (req.method !== 'GET' && req.method !== 'POST') return sendJson(res, 405, { error: 'Nur GET oder POST.' });
    const token = new URL(req.url, 'http://localhost').searchParams.get('t');
    const store = ACCOUNTS_ENABLED && typeof accountStore.unsubscribeReviewMail === 'function' ? accountStore : null;
    const post = req.method === 'POST';
    const r = !store ? { error: 'invalid' } : post ? await store.unsubscribeReviewMail(token) : await store.reviewUnsubInfo(token);
    if (post && r.ok) console.log(`[account] Jahresrückblick-Mail abbestellt: ${r.username}`);
    const en = r.lang === 'en';
    let page;
    if (!r.ok) {
      page = { title: 'Link ungültig · Invalid link', text: 'Dieser Abmeldelink ist ungültig oder abgelaufen. This unsubscribe link is invalid or expired.' };
    } else if (post || !r.active) {
      page = en
        ? { title: post ? 'Unsubscribed' : 'Already unsubscribed', text: 'You will not get the year-review mail any more. You can switch it back on in your account.' }
        : { title: post ? 'Abbestellt' : 'Schon abbestellt', text: 'Du bekommst den Jahresrückblick nicht mehr per Mail. Wieder einschalten kannst du ihn in deinem Konto.' };
    } else {
      page = en
        ? { title: 'Unsubscribe from the year review?', text: 'Then the Pik Dame year review will not come by mail any more. In the game you can still see it in December.', button: 'Unsubscribe' }
        : { title: 'Jahresrückblick abbestellen?', text: 'Dann kommt der Pik-Dame-Jahresrückblick nicht mehr per Mail. Im Spiel kannst du ihn im Dezember trotzdem ansehen.', button: 'Abbestellen' };
    }
    // A plain form, no script: the CSP allows posting to our own origin only.
    const form = page.button
      ? `<form method="post" action="/unsubscribe?t=${escapeHtml(token)}"><button type="submit" style="min-height:44px;padding:10px 28px;border:0;border-radius:999px;background:#2fd6b0;color:#0b1f1a;font:inherit;font-weight:700;cursor:pointer">${escapeHtml(page.button)}</button></form>`
      : '';
    res.writeHead(r.ok ? 200 : 400, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`<!DOCTYPE html><html lang="${en ? 'en' : 'de'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pik Dame - ${escapeHtml(page.title)}</title>
<body style="font-family:sans-serif;background:#14171c;color:#eef1f4;display:flex;min-height:100dvh;align-items:center;justify-content:center;text-align:center;padding:20px">
<div style="max-width:28em"><h1>${escapeHtml(page.title)}</h1><p>${escapeHtml(page.text)}</p>${form}
<p><a href="/" style="color:#2fd6b0">${en ? 'Back to the game' : 'Zurück zum Spiel'}</a></p></div></body></html>`);
    return;
  }

  if (!ACCOUNTS_ENABLED) return sendJson(res, 404, { error: 'Konten sind auf diesem Server nicht verfügbar.' });
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Nur POST.' });
  // clientIp honours PIKDAME_TRUST_PROXY. Behind Caddy every request used to
  // arrive from the proxy's address, so the WHOLE site shared one bucket of
  // 20 account calls per 10 minutes - the 21st registration or login of the
  // evening was refused for everyone.
  const ip = clientIp(req);
  if (accountRateLimited(ip, filePath)) return sendJson(res, 429, { error: 'Zu viele Anfragen - bitte kurz warten.' });
  const body = await readJsonBody(req);
  if (!body) return sendJson(res, 400, { error: 'Ungültige Anfrage.' });

  if (filePath === '/api/login') {
    const r = await accountStore.login(body.username, body.password);
    if (r.error) return sendJson(res, 401, { error: r.error });
    // Accounts verified before the import existed get it on their next login.
    await importGuestProfile(r.username);
    return sendJson(res, 200, { ok: true, token: r.token, username: r.username });
  }
  if (filePath === '/api/logout') {
    await accountStore.logout(body.token);
    // Signing out of the game also ends the admin sessions stepped up from this sign-in.
    if (adminStore && body.token) await adminStore.endSessionsForLogin(String(body.token)).catch((e) => logCrash('admin-logout', e));
    return sendJson(res, 200, { ok: true });
  }
  // ---------------- Passkeys ----------------
  if (filePath.startsWith('/api/passkey/') && !passkeys) {
    return sendJson(res, 404, { error: 'Passkeys sind auf diesem Server nicht verfügbar.' });
  }
  // ---------------- Sign-up: e-mail first ----------------
  // Name + e-mail only. The code (or the link) from the mail confirms the
  // address AND signs in; the passkey or password is chosen after that, so no
  // sign-in method ever exists for an unconfirmed address.
  if (filePath === '/api/register-passwordless') {
    const r = await accountStore.registerWithoutPassword(body.username, body.email);
    if (r.error) return sendJson(res, 400, { error: r.error });
    console.log(`[account] Registrierung: ${r.username}`);
    const mail = await sendSetupMail(req, r.username, String(body.email).trim(), r.verifyToken, r.code);
    // mailConfigured separates "no relay set up" (code in the log, by design)
    // from "relay configured but FAILED" - both used to read as the former.
    return sendJson(res, 200, { ok: true, mailDelivered: !!mail.delivered, mailConfigured: !!mailer.configured });
  }
  if (filePath === '/api/verify-code') {
    const r = await accountStore.verifyCodeAndSignIn(body.email, body.code);
    if (r.error) return sendJson(res, 400, { error: r.error });
    await importGuestProfile(r.username);
    console.log(`[account] E-Mail per Code bestätigt: ${r.username}`);
    return sendJson(res, 200, { ok: true, token: r.token, username: r.username });
  }
  if (filePath === '/api/verify-code/resend') {
    // Same per-address cap as the login link; the answer never says whether
    // an unconfirmed sign-up exists for the address.
    const key = 'code:' + String(body.email || '').trim().toLowerCase().slice(0, 254);
    const now = Date.now();
    let e = loginLinkRequests.get(key);
    if (!e || now - e.windowStart > 15 * 60 * 1000) { e = { count: 0, windowStart: now }; loginLinkRequests.set(key, e); }
    e.count += 1;
    if (e.count > 3) return sendJson(res, 429, { error: 'Höchstens 3 neue Codes in 15 Minuten - bitte kurz warten.' });
    const r = await accountStore.renewSignupCode(body.email);
    if (r) await sendSetupMail(req, r.username, r.email, r.verifyToken, r.code);
    return sendJson(res, 200, { ok: true });
  }
  if (filePath === '/api/verify-signin') {
    const r = await accountStore.verifyAndSignIn(body.token);
    if (r.error) return sendJson(res, 400, { error: r.error });
    await importGuestProfile(r.username);
    return sendJson(res, 200, { ok: true, token: r.token, username: r.username });
  }
  if (filePath === '/api/passkey/login/options') {
    const r = await passkeys.startLogin();
    return sendJson(res, 200, { ok: true, flowId: r.flowId, options: r.options });
  }
  if (filePath === '/api/passkey/login/verify') {
    const r = await passkeys.finishLogin(body.flowId, body.response, (id) => accountStore.credentialById(id));
    if (r.error) return sendJson(res, 401, { error: r.error });
    if (!r.user.verified) return sendJson(res, 401, { error: 'Bitte zuerst die E-Mail-Adresse bestätigen (Link in der Mail).' });
    await accountStore.touchCredential(r.credentialId, r.newCounter);
    const s2 = await accountStore.sessionForUser(r.user.id);
    if (s2.error) return sendJson(res, 401, { error: s2.error });
    await importGuestProfile(s2.username);
    // Lets the client tell the authenticator the account's current names
    // (WebAuthn Signal API): passkeys created before the e-mail became their
    // user name, or after a change, show up right in the password manager.
    const passkeyUser = r.user.webauthnUserId
      ? { rpId: passkeys.rpID, userId: r.user.webauthnUserId, name: r.user.email, displayName: s2.username }
      : null;
    return sendJson(res, 200, { ok: true, token: s2.token, username: s2.username, passkeyUser });
  }
  // Signed-in account management: the session token identifies the account.
  const needAccount = async () => {
    const acc = await accountStore.accountForSession(body.token);
    if (!acc) sendJson(res, 401, { error: 'Nicht angemeldet.' });
    return acc;
  };
  if (filePath === '/api/passkey/add/options') {
    const acc = await needAccount();
    if (!acc) return;
    const handle = acc.webauthnUserId || (await accountStore.setWebauthnUserId(acc.id, passkeys.newUserHandle()));
    const r = await passkeys.startRegistration({
      // Name = e-mail (unique, what the sign-in field takes, and where a later
      // password lands in the same password-manager entry); display name =
      // the player name shown in the passkey picker.
      username: acc.email, displayName: acc.username, userHandle: handle, excludeIds: acc.credentials.map((c) => c.id), data: { accountId: acc.id },
    });
    return sendJson(res, 200, { ok: true, flowId: r.flowId, options: r.options });
  }
  if (filePath === '/api/passkey/add/verify') {
    const acc = await needAccount();
    if (!acc) return;
    const r = await passkeys.finishRegistration(body.flowId, body.response);
    if (r.error) return sendJson(res, 400, { error: r.error });
    if (r.flow.accountId !== acc.id) return sendJson(res, 400, { error: 'Die Passkey-Anfrage gehört zu einem anderen Konto.' });
    const added = await accountStore.addCredential(acc.id, { ...r.credential, name: deviceName(req.headers['user-agent']) });
    if (added.error) return sendJson(res, 400, { error: added.error });
    console.log(`[account] Passkey hinzugefügt: ${acc.username}`);
    return sendJson(res, 200, { ok: true });
  }
  if (filePath === '/api/passkey/delete') {
    const acc = await needAccount();
    if (!acc) return;
    const r = await accountStore.deleteCredential(acc.id, body.id);
    return sendJson(res, r.error ? 400 : 200, r);
  }
  if (filePath === '/api/account/methods') {
    const acc = await needAccount();
    if (!acc) return;
    return sendJson(res, 200, {
      ok: true,
      hasPassword: acc.hasPassword,
      passkeysAvailable: !!passkeys,
      passkeys: acc.credentials.map((c) => ({ id: c.id, name: c.name, createdAt: c.createdAt, lastUsedAt: c.lastUsedAt, synced: c.backedUp })),
      reviewMail: !!acc.reviewMail,
    });
  }
  if (filePath === '/api/account/review-mail') {
    // Opt-in for the year-review mail; consent is an explicit tap, never a default.
    const acc = await needAccount();
    if (!acc) return;
    if (typeof body.enabled !== 'boolean') return sendJson(res, 400, { error: 'Ungültige Anfrage.' });
    // The version of the consent text goes along: proof of what was agreed to (Art. 7 (1) GDPR).
    const r = await accountStore.setReviewMail(acc.id, body.enabled, body.lang === 'en' ? 'en' : 'de', REVIEW_MAIL_CONSENT_VERSION);
    if (!r.error) console.log(`[account] Jahresrückblick-Mail ${body.enabled ? 'an' : 'aus'}: ${acc.username}`);
    return sendJson(res, r.error ? 503 : 200, r);
  }
  if (filePath === '/api/password/set') {
    const acc = await needAccount();
    if (!acc) return;
    const r = await accountStore.setPassword(acc.id, body.password);
    return sendJson(res, r.error ? 400 : 200, r);
  }
  if (filePath === '/api/password/remove') {
    const acc = await needAccount();
    if (!acc) return;
    const r = await accountStore.removePassword(acc.id);
    return sendJson(res, r.error ? 400 : 200, r);
  }
  // ---------------- E-mail login link ----------------
  if (filePath === '/api/login-link') {
    const key = String(body.usernameOrEmail || '').trim().toLowerCase().slice(0, 254);
    // Same answer whether or not the account exists - the form must not tell
    // strangers which names or addresses have an account.
    const answer = { ok: true };
    if (!key) return sendJson(res, 400, { error: 'Bitte Benutzername oder E-Mail-Adresse angeben.' });
    const now = Date.now();
    let e = loginLinkRequests.get(key);
    if (!e || now - e.windowStart > 15 * 60 * 1000) { e = { count: 0, windowStart: now }; loginLinkRequests.set(key, e); }
    e.count += 1;
    if (loginLinkRequests.size > 5000) loginLinkRequests.clear();
    if (e.count > 3) return sendJson(res, 200, answer);
    const link = await accountStore.createLoginLink(key);
    if (link) {
      const mail = await sendLoginLinkMail(req, link.username, link.email, link.token);
      console.log(`[account] Anmelde-Link angefordert: ${link.username} (${mail.delivered ? 'zugestellt' : 'nur im Log'})`);
    }
    return sendJson(res, 200, answer);
  }
  if (filePath === '/api/login-link/consume') {
    const r = await accountStore.consumeLoginLink(body.token);
    if (r.error) return sendJson(res, 401, { error: r.error });
    await importGuestProfile(r.username);
    console.log(`[account] Anmeldung per Link: ${r.username}`);
    return sendJson(res, 200, { ok: true, token: r.token, username: r.username });
  }
  if (filePath === '/api/me') {
    const u = await accountStore.sessionUser(body.token);
    if (!u) return sendJson(res, 401, { error: 'Nicht angemeldet.' });
    const greeting = greetingWindow(greetingDays, u.username);
    const season = await seasonInfoFor(u.username);
    // Only shows the admin link: /admin checks the role again on every request.
    const isAdmin = await adminRoleOf(u);
    // The address goes to its own account only (this bearer token): never into WS, profiles, boards or logs.
    return sendJson(res, 200, {
      ok: true, username: u.username, email: u.email, emailVerified: u.emailVerified, isAdmin, ...(greeting ? { greeting } : {}), ...season,
    });
  }
  if (filePath === '/api/season-result/seen') {
    const u = await accountStore.sessionUser(body.token);
    if (!u) return sendJson(res, 401, { error: 'Nicht angemeldet.' });
    if (!SEASON_ID_RE.test(String(body.season || '')) || typeof accountStore.markSeasonResultSeen !== 'function') {
      return sendJson(res, 400, { error: 'Ungültige Anfrage.' });
    }
    await accountStore.markSeasonResultSeen(u.username, body.season);
    return sendJson(res, 200, { ok: true });
  }
  if (filePath === '/api/ladder') {
    // Season ladder. The board itself is public (usernames + XP only, no
    // e-mail, no counts that could identify anyone); a token merely adds
    // "where do I stand" so the caller does not need a second request.
    if (typeof accountStore.ladder !== 'function') {
      return sendJson(res, 200, { ok: true, season: null, board: [], me: null });
    }
    const season = seasonForDate(gameDay());
    const board = (await accountStore.ladder(season, 20)) || [];
    let me = null;
    let seasonInfo = {};
    if (body.token) {
      const u = await accountStore.sessionUser(body.token);
      if (u) {
        me = await accountStore.progressFor(u.username);
        const { lastSeason = null, seasonAwards = [] } = await seasonInfoFor(u.username);
        seasonInfo = { lastSeason, seasonAwards };
      }
    }
    return sendJson(res, 200, { ok: true, season, board, me, ...seasonInfo });
  }
  return sendJson(res, 404, { error: 'Unbekannter Endpunkt.' });
}
function registerFailedJoin(ip) {
  const now = Date.now();
  let entry = failedJoinsByIp.get(ip);
  if (!entry || now - entry.windowStart > FAILED_JOIN_WINDOW_MS) {
    entry = { count: 0, windowStart: now };
    failedJoinsByIp.set(ip, entry);
  }
  entry.count += 1;
  return entry.count;
}
function ipIsBlocked(ip) {
  const entry = failedJoinsByIp.get(ip);
  if (!entry) return false;
  if (Date.now() - entry.windowStart > FAILED_JOIN_WINDOW_MS) return false;
  return entry.count >= FAILED_JOIN_LIMIT;
}
const ipCleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of failedJoinsByIp) {
    if (now - entry.windowStart > FAILED_JOIN_WINDOW_MS) failedJoinsByIp.delete(ip);
  }
  // Auch die Account-API-Zaehler verfallen lassen - sonst wuechse die Map
  // im Docker-Dauerbetrieb mit jeder jemals gesehenen IP unbegrenzt.
  for (const [ip, entry] of accountCheapByIp) {
    if (now - entry.windowStart > 10 * 60 * 1000) accountCheapByIp.delete(ip);
  }
  for (const [ip, entry] of accountApiByIp) {
    if (now - entry.windowStart > 10 * 60 * 1000) accountApiByIp.delete(ip);
  }
  for (const map of [adminFailsByIp, adminFailsByUser, adminMailsByIp]) {
    for (const [key, entry] of map) if (now - entry.windowStart > ADMIN_FAIL_WINDOW_MS) map.delete(key);
  }
}, 5 * 60 * 1000);
ipCleanupTimer.unref();

// maxPayload: guards a public server against deliberately huge messages
// (16 KB is plenty for every legitimate game command).
const wss = new WebSocket.Server({
  server,
  maxPayload: 16 * 1024,
  // permessage-deflate: a state broadcast is ~10 KB of repetitive JSON
  // (up to ~14 KB late in a round). Caddy's `encode` only covers HTTP, never
  // WebSocket frames, so without this every move cost each player the full
  // size over mobile data. Frames under 1 KB (acks, emotes) go out as-is.
  // The 16 KB window (14 bits) is the real lever: it holds the WHOLE
  // previous state, and with context takeover (ws default) the next state
  // compresses as a diff against it - measured ~200 B per state instead of
  // ~1.9 KB with the former 1 KB window (bot game, 216 states). That is what
  // keeps the game playable on EDGE/train connections. Cost: ~96 KB zlib
  // memory per connection (window 64 KB + memLevel 6 hash 32 KB).
  // Browsers negotiate it on their own.
  perMessageDeflate: {
    threshold: 1024,
    serverMaxWindowBits: 14,
    zlibDeflateOptions: { memLevel: 6 },
  },
  verifyClient: ({ origin, req }, done) => {
    // Origin-Check nur, wenn explizit konfiguriert (im LAN/Hotspot ist die
    // Origin variabel - deshalb opt-in).
    if (ALLOWED_ORIGIN && origin && origin !== ALLOWED_ORIGIN) {
      return done(false, 403, 'Origin nicht erlaubt');
    }
    done(true);
  },
});

// --- Heartbeat: Zombie-Verbindungen erkennen -------------------------------
// Im Internet (Mobilfunk, NAT-Timeouts) bleiben Verbindungen oft halb offen,
// ohne dass je ein 'close'-Event kommt. Ohne Heartbeat merkt der Server nie,
// dass ein Spieler weg ist -> markDisconnected feuert nicht -> der Bot
// übernimmt nie und der Tisch wartet ewig. Wer auf den Ping nicht antwortet,
// wird terminiert - terminate() löst 'close' aus und damit die Bot-Übernahme.
const heartbeatTimer = setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.isAlive === false) {
      ws.terminate();
      continue;
    }
    ws.isAlive = false;
    try {
      ws.ping();
    } catch (e) {
      /* Socket bereits kaputt - terminate folgt im nächsten Zyklus */
    }
  }
}, HEARTBEAT_MS);
heartbeatTimer.unref();

function sendError(ws, error) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ type: 'error', error }));
  }
}

// Database writes nobody awaits inline (a finished match, a Kartenhaus floor):
// the shutdown waits for them before the pool closes. Tracked promises never reject.
const pendingWrites = new Set();
function trackWrite(promise) {
  pendingWrites.add(promise);
  const done = () => pendingWrites.delete(promise);
  promise.then(done, done);
  return promise;
}

/** The end of a Kartenhaus or tutorial attempt into play_attempts, in the background.
 *  `game` is the GameManager or a snapshot's state. Never throws. */
function logAttempt(game, info, at = Date.now()) {
  if (PUBLIC_MODE) return; // no names are kept there (and no Kartenhaus)
  try {
    const event = attemptEvent(game, info, at);
    if (event) playEvents.record(event);
  } catch (err) {
    logCrash('play-events', err);
  }
}

/** The table's birthday flag (state.birthdayToday): a greeting day of a seat its account
 *  verified at join (session.accountSeats), where greetingAtTable allows it. */
function birthdayAtTable(session) {
  const seats = session.accountSeats;
  if (!greetingDays.length || !seats || !seats.size) return false;
  const g = session.game;
  const accounts = g.players
    .filter((p) => !p.isBot && !p.leftGame && seats.get(p.id) === String(p.name).toLowerCase())
    .map((p) => p.name);
  return greetingAtTable(greetingDays, { accounts, solo: g.isSoloMode(), stammtisch: !!session.stammtisch, publicMode: PUBLIC_MODE });
}

// Jede Session bekommt ihren eigenen GameManager, dessen sendTo NUR die
// Sockets dieser Session erreicht - Spiele sind vollständig voneinander
// isoliert. Profil-/Verlaufs-Stores bleiben pro Server-Instanz geteilt.
const registry = new SessionRegistry((session) => {
  const sendTo = (playerId, message) => {
    const ws = session.sockets.get(playerId);
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  };
  return new GameManager(sendTo, {
    deckSeed: typeof session.deckSeed === 'number' ? session.deckSeed : undefined,
    challengeDate: session.challengeDate || undefined,
    tutorialMode: !!session.tutorialMode,
    towerStage: Number.isInteger(session.towerStage) ? session.towerStage : undefined,
    towerMonth: typeof session.towerMonth === 'string' ? session.towerMonth : undefined,
    // Abbruch eines Solo-Spiels: Der Rueckruf kennt hier den Code, den der
    // Aufrufer beim Erzeugen noch nicht hatte.
    onAbandon: typeof session.onAbandon === 'function'
      ? () => session.onAbandon(session.code)
      : undefined,
    onAttemptEnd: (info) => logAttempt(session.game, info),
    // Bot-Emotes gehen denselben Weg wie Spieler-Emotes: an alle am Tisch.
    onBotEmote: (botId, emoji) => {
      for (const [, sock] of session.sockets) {
        if (sock && sock.readyState === WebSocket.OPEN) {
          sock.send(JSON.stringify({ type: 'emote', playerId: botId, emoji }));
        }
      }
    },
    // Only the moment id: the client holds the bilingual lines (BotQuips.js).
    onBotQuip: (botId, moment) => broadcastToSession(session, { type: 'quip', playerId: botId, moment }),
    tableBirthday: () => birthdayAtTable(session),
    // A round the match goes on after: its round badges now, not at the match's end.
    onRoundEnd: (record) => {
      if (PUBLIC_MODE) return;
      // Computed before any await: the record grows with the next round.
      const due = record.players.map((p) => ({ ...p, ids: computeRoundBadges(record, p.id) })).filter((p) => p.ids.length);
      if (due.length) trackWrite(awardRoundBadges(session, due));
    },
    onGameOver: (results, gameRecord) => {
      // Kartenhaus: one round scored in stars (the first one pays XP) - no match stats or history.
      if (gameRecord.towerStage) {
        trackWrite(recordTowerStage(gameRecord, sendTo, session));
        return;
      }
      // Anonymous counters always; the match itself (names) not in public mode.
      // A flag, never the Stammtisch code: history is readable by name, codes stay secret.
      trackWrite(gameHistoryStore.saveGame(gameRecord, { keepHistory: !PUBLIC_MODE, stammtisch: !!session.stammtisch })
        .catch((err) => logCrash('game-history', err)));
      // Stammtisch record + rematch series: scoped by the table's code, so it
      // runs in public mode too. Best-effort like everything below.
      if (session.stammtisch) {
        const code = session.stammtisch;
        trackWrite(stammtischStore.recordGame(code, gameRecord).then((booked) => {
          if (booked) broadcastToSession(session, { type: 'stammtisch', summary: booked.summary, seriesEvent: booked.seriesEvent, goalEvents: booked.goalEvents });
        }).catch((err) => logCrash('stammtisch', err, { code })));
      }
      // Im öffentlichen Modus werden KEINE Namen/Statistiken persistiert -
      // Fremde sollen nichts voneinander sehen, und zwei "Max" aus
      // verschiedenen Gruppen teilen sich kein Profil.
      if (PUBLIC_MODE) return;
      // Counters the record alone does not know (challenger / Stammtisch badges).
      for (const r of results) r.facts = { ...(r.facts || {}), challenge: !!gameRecord.challengeDate, stammtisch: !!session.stammtisch };
      trackWrite(bookFinishedGame(session, results, gameRecord, sendTo));

      // Daily challenge: record the human's score and hand out the board.
      if (gameRecord.challengeDate) {
        const human = (gameRecord.players || []).find((p) => !p.isBot);
        if (human) trackWrite(sendChallengeResult(gameRecord, human, sendTo));
      }
    },
  });
}, {
  maxSessions: Number(process.env.PIKDAME_MAX_SESSIONS) || 500,
  // A table removed with its solo attempt still open (idle, 24 h limit): abandoned.
  onRemove: (session) => session.game && session.game.abandonAttempt('expired'),
});

// Inaktive Sessions regelmäßig entsorgen (sonst wächst der Speicher eines
// lange laufenden öffentlichen Containers unbegrenzt).
const cleanupTimer = setInterval(() => {
  const removed = registry.cleanup();
  if (removed > 0) console.log(`Session-Cleanup: ${removed} inaktive Session(s) entfernt. Aktiv: ${registry.size}`);
}, 5 * 60 * 1000);
cleanupTimer.unref();

// --- Deployment-proof sessions -------------------------------------------
// Otherwise a `docker pull && restart` would abort every running table.
// The full game state of every session is written to the data/ volume
// (periodically and on shutdown) and restored on the next start - clients
// reconnect on their own (session code + stored playerId).
const SNAPSHOT_FILE = path.join(DATA_DIR, 'sessions-snapshot.json');

// Snapshots older than this are not restored: they belong to a container
// that has been gone for a long time, and resurrecting those tables would
// only confuse players who long since moved on.
const SNAPSHOT_MAX_AGE_MS = 30 * 60 * 1000;
// Periodic snapshot interval - bounds what a hard kill (OOM, SIGKILL, host
// reboot) can lose; before, the snapshot was only written on SIGTERM.
const SNAPSHOT_INTERVAL_MS = 60 * 1000;
let lastSnapshotBody = null;

function writeSessionsSnapshot({ quiet = false } = {}) {
  try {
    const snapshot = [];
    for (const session of registry.sessions.values()) {
      snapshot.push({
        code: session.code,
        createdAt: session.createdAt,
        lastActivity: session.lastActivity,
        playerTokens: session.playerTokens ? Object.fromEntries(session.playerTokens) : {},
        stammtisch: session.stammtisch || null,
        state: session.game.serialize(),
      });
    }
    // Skip the disk write when nothing changed since the last snapshot
    // (idle server, paused tables) - savedAt is left out of the comparison.
    // Open puzzle attempts ride along: they are the same kind of in-memory state.
    const body = `"sessions":${JSON.stringify(snapshot)},"puzzleAttempts":${JSON.stringify(puzzleAttempts.serialize())}`;
    if (body === lastSnapshotBody) return;
    fs.writeFileSync(`${SNAPSHOT_FILE}.tmp`, `{"savedAt":${Date.now()},${body}}`, 'utf8');
    fs.renameSync(`${SNAPSHOT_FILE}.tmp`, SNAPSHOT_FILE);
    lastSnapshotBody = body;
    if (!quiet) console.log(`Session-Snapshot geschrieben: ${snapshot.length} Session(s).`);
  } catch (e) {
    console.error('Session-Snapshot fehlgeschlagen:', e.message);
  }
}

function restoreSessionsSnapshot() {
  let raw;
  try {
    raw = fs.readFileSync(SNAPSHOT_FILE, 'utf8');
  } catch (e) {
    return; // no snapshot - regular cold start
  }
  try {
    const { savedAt, sessions, puzzleAttempts: openPuzzles } = JSON.parse(raw);
    // Any age: a puzzle day still running goes on, one that is over ends as abandoned.
    puzzleAttempts.restore(openPuzzles, gameDay());
    const tooOld = typeof savedAt === 'number' && Date.now() - savedAt > SNAPSHOT_MAX_AGE_MS;
    if (tooOld) console.log('Session-Restore übersprungen: Snapshot ist zu alt.');
    let restored = 0;
    for (const snap of sessions || []) {
      const session = tooOld ? null : registry.restore(snap);
      if (!session) {
        // The table is gone for good: its open solo attempt ends here.
        if (attemptOpen(snap && snap.state)) logAttempt(snap.state, { outcome: 'abandoned', reason: 'restart' }, savedAt || Date.now());
        continue;
      }
      session.playerTokens = new Map(Object.entries(snap.playerTokens || {}));
      if (snap.stammtisch) session.stammtisch = String(snap.stammtisch);
      session.game.deserialize(snap.state);
      restored += 1;
    }
    if (restored > 0) console.log(`Session-Restore: ${restored} Session(s) aus dem Snapshot wiederhergestellt.`);
  } catch (e) {
    console.error('Session-Restore fehlgeschlagen (Snapshot wird verworfen):', e.message);
  }
  // A snapshot is single-use - delete it so a crash loop does not keep
  // loading the same old state.
  try {
    fs.unlinkSync(SNAPSHOT_FILE);
  } catch (e) {
    /* already gone */
  }
}
restoreSessionsSnapshot();

// --- Daily challenge: one attempt per player and day ----------------------
// A ranked game whose session is gone (not restored, or cleaned up since) was
// lost by the server, not given up: its player may start again. Boot + on demand.
// Also starts the schema check and the one-time challenges.json import at boot. Never throws.
async function freeLostChallengeAttempts() {
  try { await challengeStore.markLostAttempts({ has: (code) => registry.sessions.has(code) }); } catch (err) { logCrash('challenge-lost', err); }
}
freeLostChallengeAttempts();
// Same for profiles and Stammtische: their one-time JSON imports run at boot, not at the first request.
playerStore.ready().then(() => stammtischStore.ready()).catch((err) => logCrash('players', err));
const CHALLENGE_DB_ERROR = 'Die Tages-Challenge ist gerade nicht erreichbar - bitte versuch es gleich noch einmal.';

/** Badge facts per real player id: { challengeChamp, queenMagnet }. Never throws. */
async function challengeTitles(gameRecord) {
  const titles = {};
  for (const p of gameRecord.players || []) {
    if (p.isBot) continue;
    try {
      titles[p.id] = { challengeChamp: await challengeStore.wasChampion(p.name), queenMagnet: await challengeStore.wasQueenMagnet(p.name) };
    } catch (err) { logCrash('challenge-champ', err, { player: p.name }); }
  }
  return titles;
}

/** Books the ranked result (the first per name and day stays) and sends the board. Never throws. */
async function sendChallengeResult(gameRecord, human, sendTo) {
  const date = gameRecord.challengeDate;
  const score = (gameRecord.finalTotals || {})[human.id] || 0;
  const queens = (gameRecord.rounds || []).reduce((n, r) => n + ((((r.results || {})[human.id] || {}).breakdown || {}).pikDameCount || 0), 0);
  try {
    const board = await challengeStore.submit(date, human.name, score, Date.now(), { queens });
    sendTo(human.id, {
      type: 'challengeBoard',
      date,
      board,
      yourScore: score,
      yourRank: await challengeStore.rankOf(date, human.name),
      // For "Ergebnis teilen": caught queens and today's field size.
      yourQueens: queens,
      players: await challengeStore.playerCount(date),
      magnet: await challengeStore.queenMagnet(date),
      // The promised "7 Tage sichtbar": a compact look back.
      history: await challengeStore.getHistory(human.name),
      // Weekly ranking (Mon-Sun, best 5 days count).
      weekly: await challengeStore.getWeekly(human.name),
    });
  } catch (err) {
    logCrash('challenge-submit', err, { player: human.name });
    sendTo(human.id, { type: 'error', error: CHALLENGE_DB_ERROR });
  }
}

/**
 * A finished match on the name-based profiles, in this order: the match itself,
 * the daily streak, card backs, XP + quests (the 'progress' message), the
 * season ladder, then badges (they read the booked counters). Each step logs
 * its own failure and the next one still runs. Never throws.
 */
async function bookFinishedGame(session, results, gameRecord, sendTo) {
  const humans = (gameRecord.players || []).filter((p) => !p.isBot);
  let records = {};
  try { records = await playerStore.recordGameResult(results); } catch (err) { logCrash('profiles', err); }

  // Daily streak: "played today" - BEFORE the badges, so the 7/30-day
  // tiers see the updated counter in the profile.
  const questDate = gameDay();
  const streaks = {};
  for (const p of humans) {
    try { streaks[p.id] = await playerStore.touchDailyStreak(p.name, questDate); } catch (err) { logCrash('streak', err, { player: p.name }); }
  }
  await recordYearStats(session, results, gameRecord, questDate, streaks);

  // Seasonal card backs: a finished game in the month unlocks it for good.
  for (const seasonalBack of seasonalBacksFor(questDate)) {
    for (const p of humans) {
      try { await playerStore.unlockSeasonalBack(p.name, seasonalBack, questDate); } catch (err) { logCrash('seasonal-back', err, { player: p.name }); }
    }
  }

  // --- Progression: XP, level, season ladder, daily quests -------------
  const todaysQuests = questsForDate(questDate);
  // Welcome back (#316): only this game's XP doubles, the ladder mirror included.
  const xpFor = (p) => xpForGame(gameRecord, p.id) * (streaks[p.id] && streaks[p.id].welcomeBack ? 2 : 1);
  for (const p of humans) {
    try {
      const welcomeBack = !!(streaks[p.id] && streaks[p.id].welcomeBack);
      const gainedXp = xpFor(p);
      const after = await playerStore.addProgress(p.name, {
        xp: gainedXp,
        date: questDate,
        quests: evaluateQuests(gameRecord, p.id, todaysQuests),
      });
      // "Completed" means it crossed the target with THIS game - so the
      // client can celebrate once instead of on every following render.
      const completed = todaysQuests.filter((id) => {
        const def = questDef(id);
        return !!def && (after.before[id] || 0) < def.need && (after.quests[id] || 0) >= def.need;
      });
      sendTo(p.id, {
        type: 'progress',
        gainedXp,
        welcomeBack,
        xp: after.xp,
        level: levelFromXp(after.xp),
        quests: { date: questDate, ids: todaysQuests, progress: after.quests, completed },
        streak: streaks[p.id] || null,
        // Lifetime win/loss for the personal line on the game-over sheet.
        record: records[nameKey(p.name)] || null,
      });
    } catch (err) {
      logCrash('progression', err, { player: p.name });
    }
  }
  // Account-bound mirror for the cross-device season ladder. Only a
  // VERIFIED account name can be seated (joinSession enforces the login),
  // so crediting by name cannot be spoofed.
  if (ACCOUNTS_ENABLED && typeof accountStore.addGameResult === 'function') {
    const season = seasonForDate(questDate);
    for (const p of humans) {
      trackWrite(Promise.resolve()
        .then(() => accountStore.addGameResult(p.name, { xp: xpFor(p), won: isRecordWinner(gameRecord, p.id), season }))
        .then((prog) => { if (prog) sendTo(p.id, { type: 'accountProgress', progress: prog }); })
        .catch((err) => logCrash('ladder', err, { player: p.name })));
    }
  }

  // Achievement badges: computed per REAL player from the record, persisted
  // on the profile (new ones only) and listed for the whole table in the
  // result overlay - with the ones earlier rounds of this match brought.
  const titles = await challengeTitles(gameRecord);
  const earned = [];
  for (const p of humans) {
    try {
      const profile = (await playerStore.getPlayerByName(p.name)) || {};
      const { challengeChamp = false, queenMagnet = false } = titles[p.id] || {};
      const ids = computeEarnedBadges(gameRecord, p.id, profile, { challengeChamp, queenMagnet });
      const fresh = await playerStore.awardBadges(p.name, ids);
      const fromRounds = await playerStore.badgesEarnedSince(p.name, ids.filter((id) => ROUND_BADGES.includes(id) && !fresh.includes(id)), gameRecord.startedAt);
      const listed = ids.filter((id) => fresh.includes(id) || fromRounds.includes(id));
      if (listed.length > 0) earned.push({ name: p.name, badges: listed });
    } catch (err) {
      logCrash('badges', err, { player: p.name });
    }
  }
  if (earned.length > 0) {
    for (const p of gameRecord.players || []) sendTo(p.id, { type: 'badges', earned });
  }
  // Unlock cards: each owner sees what is new to them (the round badges were shown at their round).
  for (const p of humans) await announceBadges(p.name, seatSocket(session, p.id));
}

/** The open socket of a seat, or null. */
function seatSocket(session, playerId) {
  const ws = session && session.sockets.get(playerId);
  return ws && ws.readyState === WebSocket.OPEN ? ws : null;
}

/**
 * Unlock cards: sends `name`'s badges its owner was not shown yet to `ws` and marks
 * them shown (claimBadgeNotices), so no other device repeats them. Without an open
 * socket they wait for the owner's next `claimBadges`. `always`: answer an empty
 * list too (a request). Never throws.
 */
async function announceBadges(name, ws, { always = false } = {}) {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;
  try {
    const badges = PUBLIC_MODE ? [] : await playerStore.claimBadgeNotices(name);
    if ((badges.length || always) && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: 'badgeUnlocks', name, badges }));
  } catch (err) {
    logCrash('badge-notices', err, { player: name });
  }
}

/** Round badges of a running match ({id, name, ids} per human); new ones go to their owner's seat at once. Never throws. */
async function awardRoundBadges(session, due) {
  for (const p of due) {
    try {
      const fresh = await playerStore.awardBadges(p.name, p.ids, { create: true });
      if (fresh.length) await announceBadges(p.name, seatSocket(session, p.id));
    } catch (err) {
      logCrash('badges', err, { player: p.name });
    }
  }
}

/** Badges decided after a day ended (challenge champion, Damen-Magnet): due when the
 *  owner comes back, not only with the next match. Never throws. */
async function awardLateBadges(name) {
  try {
    const ids = [];
    if (await challengeStore.wasChampion(name)) ids.push('challenge_champ');
    if (await challengeStore.wasQueenMagnet(name)) ids.push('queen_magnet_day');
    await playerStore.awardBadges(name, ids);
  } catch (err) {
    logCrash('badges', err, { player: name });
  }
}

/** May a socket that sent `name` act for it? An account's name only with its login token; a guest name is its own. */
async function ownsName(name, accountToken) {
  if (!name) return false;
  if (!ACCOUNTS_ENABLED || !(await accountStore.isRegisteredName(name))) return true;
  const user = await accountStore.sessionUser(accountToken);
  return !!user && user.username.toLowerCase() === name.toLowerCase();
}

/** Kartenhaus: grades the floor round, keeps the best stars of its month, pays a floor's first
 *  star (profile; account and season too, without booking a game), awards badges. Never throws. */
async function recordTowerStage(gameRecord, sendTo, session) {
  const human = (gameRecord.players || []).find((p) => !p.isBot);
  const outcome = human && BotTower.outcomeFromRecord(gameRecord, human.id);
  if (!outcome) return;
  let progress = null;
  let badges = [];
  let xp = 0;
  if (!PUBLIC_MODE) {
    try {
      progress = await playerStore.recordTowerResult(human.name, outcome.month, outcome.stage, outcome.stars);
      xp = progress.xp;
      const bossStages = BotTower.TOWER_STAGES.map((s) => s.stage).filter((stage) => BotTower.bossFor(stage, outcome.month));
      badges = await playerStore.awardBadges(human.name, [
        ...familyBadges((await playerStore.getPlayerByName(human.name)) || {}),
        ...bossBadges(outcome, (progress && progress.best) || {}, bossStages),
      ]);
    } catch (err) {
      logCrash('tower', err, { player: human.name });
    }
  }
  const level = xp && progress ? levelFromXp(progress.totalXp) : null;
  sendTo(human.id, { type: 'towerResult', ...outcome, clearMargin: BotTower.CLEAR_MARGIN, progress, xp, level });
  if (badges.length) {
    sendTo(human.id, { type: 'badges', earned: [{ name: human.name, badges }] });
    await announceBadges(human.name, seatSocket(session, human.id));
  }
  await bookAccountXp(human.name, xp, { seated: true }, (prog) => sendTo(human.id, { type: 'accountProgress', progress: prog }));
}

/** XP earned outside a match (daily puzzle, Kartenhaus): the verified account behind
 *  `name` books it as lifetime and season XP, no game. A pre-table message needs its
 *  owner's login token (a seat was checked at join). Guests keep the profile XP. Never throws. */
async function bookAccountXp(name, xp, { seated = false, accountToken = null } = {}, onBooked = null) {
  if (!xp || !ACCOUNTS_ENABLED || typeof accountStore.addXp !== 'function') return;
  try {
    if (!seated) {
      const owner = await stammtischAccount({ accountToken });
      if (!owner || owner.toLowerCase() !== String(name).trim().toLowerCase()) return;
    }
    const prog = await accountStore.addXp(name, { xp, season: seasonForDate(gameDay()) });
    if (prog && onBooked) onBooked(prog);
  } catch (err) {
    logCrash('account-xp', err, { player: name });
  }
}

/** May `name` see today's challenge scores? Only after its own game ended
 *  (played or given up). An account name must come with its login token;
 *  a guest name is trusted like the attempt itself. */
async function mayRevealChallenge(date, name, accountToken) {
  if (!name || !(await challengeStore.hasFinished(date, name))) return false;
  return ownsName(name, accountToken);
}

/** Intro sheet and "Heute" tile. Today's scores (board, magnet, weekly and
 *  trend share) stay hidden until the asking player has played today. */
async function challengeBoardResponse(req, res) {
  const date = gameDay();
  const name = sanitizeName(new URL(req.url, 'http://x').searchParams.get('name') || '');
  if (name) await freeLostChallengeAttempts();
  const revealed = await mayRevealChallenge(date, name, req.headers['x-account-token']);
  const hide = revealed ? null : date;
  const [players, you, board, attempted, running, magnet, weekly, trend] = await Promise.all([
    challengeStore.playerCount(date),
    revealed ? challengeStore.resultOf(date, name) : null,
    revealed ? challengeStore.getBoard(date, 5) : [],
    name ? challengeStore.hasAttempted(date, name) : false,
    name ? challengeStore.runningAttempt(date, name) : null,
    revealed ? challengeStore.queenMagnet(date) : null,
    challengeStore.getWeekly(null, 5, Date.now(), { exclude: hide }),
    challengeStore.getTrend(name, { exclude: hide }),
  ]);
  res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify({
    date, revealed, players, you, board, attempted,
    running: !!running, // the sheet offers to continue
    magnet, weekly, trend,
  }));
}

/** Given up: the day stays used. Never throws. */
async function closeChallengeAttempt(game) {
  const human = game.players.find((p) => !p.isBot);
  if (PUBLIC_MODE || !human) return;
  try { await challengeStore.closeAttempt(game.challengeDate, human.name); } catch (err) { logCrash('challenge-attempt', err, { player: human.name }); }
}

// The restore above deleted the file (crash-loop guard); from here on it is
// rewritten periodically so a hard kill loses at most one interval of play.
const snapshotTimer = setInterval(() => writeSessionsSnapshot({ quiet: true }), SNAPSHOT_INTERVAL_MS);
snapshotTimer.unref();
// A puzzle day that is over ends its open attempts (abandoned, 'dayEnd'); never throws.
setInterval(() => puzzleAttempts.sweep(gameDay()), 10 * 60 * 1000).unref();

// Year-review mail (27.12. from 10:00 German time): the account store marks
// each account+year as sent, so restarts and a 10-minute tick never mail twice.
// A real relay needs the public URL - a localhost unsubscribe link would be dead.
const reviewMailBase = (process.env.PIKDAME_BASE_URL || (mailer.configured ? '' : `http://localhost:${PORT}`)).replace(/\/$/, '');
if (ACCOUNTS_ENABLED && reviewMailBase) {
  const reviewMailer = createYearReviewMailer({
    accountStore,
    reviewFor: (name, year) => yearReviewFor(name, year),
    mailer,
    baseUrl: reviewMailBase,
  });
  const reviewTick = () => reviewMailer.tick().catch((err) => logCrash('year-review-mail', err));
  setInterval(reviewTick, 10 * 60 * 1000).unref();
  setTimeout(reviewTick, 30 * 1000).unref();
} else if (ACCOUNTS_ENABLED) {
  console.log('[mail] Jahresrückblick-Mail aus: PIKDAME_BASE_URL fehlt (Abmeldelinks brauchen die öffentliche URL).');
}

// One puzzle per day, built on first request (the subset search costs a few
// milliseconds) and dropped when the date moves on.
// A few days cached: today plus whatever the archive is browsing.
const dailyPuzzleCache = new Map();
function dailyPuzzleFor(date) {
  let p = dailyPuzzleCache.get(date);
  if (!p) {
    p = puzzleForDate(date);
    dailyPuzzleCache.set(date, p);
    if (dailyPuzzleCache.size > 8) dailyPuzzleCache.delete(dailyPuzzleCache.keys().next().value);
  }
  return p;
}

function broadcastToSession(session, message) {
  const raw = JSON.stringify(message);
  for (const [, sock] of session.sockets) {
    if (sock && sock.readyState === WebSocket.OPEN) sock.send(raw);
  }
}

const FAVORITES_LOGIN_ERROR = 'Lieblingsabzeichen gibt es nur mit Konto - bitte zuerst anmelden.';
const CELEBRATION_LOGIN_ERROR = 'Den Siegesjubel wählst du mit deinem Konto - bitte zuerst anmelden.';
/** The profile's victory celebration while its level still holds it ('standard' otherwise). Never throws. */
async function seatCelebration(name) {
  if (PUBLIC_MODE || !name) return 'standard';
  let p = null;
  try { p = await playerStore.getPlayerByName(name); } catch (err) { logCrash('celebration', err, { player: name }); }
  const id = p && p.celebration;
  if (!isCelebration(id)) return 'standard';
  return levelFromXp(p.xp || 0).level >= celebrationLevel(id) ? id : 'standard';
}
const PET_LOGIN_ERROR = 'Dein Haustier wählst du mit deinem Konto - bitte zuerst anmelden.';
/** The profile's table pet while its level still holds it ('none' otherwise). Never throws. */
async function seatPet(name) {
  if (PUBLIC_MODE || !name) return 'none';
  let p = null;
  try { p = await playerStore.getPlayerByName(name); } catch (err) { logCrash('pet', err, { player: name }); }
  const id = p && p.pet;
  if (!isPet(id)) return 'none';
  return levelFromXp(p.xp || 0).level >= petLevel(id) ? id : 'none';
}
const STAMMTISCH_LOGIN_ERROR = 'Für deine Stammtische brauchst du ein Konto - bitte zuerst anmelden.';
const STAMMTISCH_DB_ERROR = 'Der Stammtisch ist gerade nicht erreichbar - bitte versuch es gleich noch einmal.';
/** The Stammtisch behind a code ({ code, name }), null without one, undefined when the
 *  database cannot tell - a probe must not count as a failed join then. */
async function stammtischFor(code) {
  try {
    return await stammtischStore.get(code);
  } catch (err) {
    logCrash('stammtisch', err);
    return undefined;
  }
}
/** Account username behind msg.accountToken, or null (not signed in). */
async function stammtischAccount(msg) {
  const user = await accountStore.sessionUser(msg.accountToken);
  return user && user.username ? user.username : null;
}

/** The live session currently bound to a Stammtisch code, if any. */
function findStammtischSession(code) {
  for (const s of registry.sessions.values()) {
    if (s.stammtisch === code) return s;
  }
  return null;
}

/** A NEW table starts with the host's last lobby choices (kept per device,
 *  sent along); the lobby controls' own validation drops anything unknown. */
function applyTablePrefs(game, prefs) {
  if (!prefs || typeof prefs !== 'object' || game.challengeDate || game.tutorialMode) return;
  if (prefs.houseRules && typeof prefs.houseRules === 'object') game.setHouseRules(prefs.houseRules);
  if (typeof prefs.botLevel === 'string') game.setAllBotsDifficulty(prefs.botLevel);
}

// Year review counters (YearReview.js) for every human seat of a finished game.
// The Stammtisch counts by NAME - its code is a secret and never stored here. Never throws.
async function recordYearStats(session, results, gameRecord, date, streaks) {
  try {
    const t = session.stammtisch ? await stammtischStore.get(session.stammtisch) : null;
    await yearStats.recordFinishedGame(results, gameRecord.players, date, { table: t && t.name ? t.name : null, streaks, teams: gameRecord.teamMode ? gameRecord.teams : null });
  } catch (err) {
    logCrash('year-stats', err);
  }
}

/** The December review for a name, or null (public mode, no game that year). */
async function yearReviewFor(name, year) {
  if (PUBLIC_MODE || !name) return null;
  const trackingSince = await yearStats.trackingSince();
  return buildReview({
    year,
    profile: await playerStore.getPlayerByName(name),
    bucket: await yearStats.yearFor(name, year),
    trackingSince,
    earlierStammtisch: await earlierStammtischFor(name, year, trackingSince),
  });
}

/** Stammtisch matches of the year before the counters began (a start inside the year),
 *  null when there is no such gap or the store fails - the review then shows what it has. */
async function earlierStammtischFor(name, year, trackingSince) {
  const from = `${year}-01-01`;
  if (!trackingSince || trackingSince <= from) return null;
  const until = trackingSince < `${Number(year) + 1}-01-01` ? trackingSince : `${Number(year) + 1}-01-01`;
  try {
    return stammtischBreakdown(await stammtischStore.yearSeats(name, from, until));
  } catch (err) {
    logCrash('year-review-stammtisch', err, { player: name });
    return null;
  }
}

/** The profiles message: the statistics board's best plus `me` (with its own
 *  quests, puzzles and card backs) and `names` (the table). Never throws. */
async function sendProfilesTo(ws, { me = '', names = [] } = {}) {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;
  // Today's quests ride along with the profiles: the client needs the ids
  // (it owns the bilingual wording) and everyone must see the SAME three,
  // so the server is the one deciding them.
  const date = gameDay();
  const quests = { date, ids: questsForDate(date) };
  let players = [];
  if (!PUBLIC_MODE) {
    try { players = await playerStore.listProfiles({ me, names }); } catch (err) { logCrash('profiles', err); }
  }
  if (ws.readyState !== WebSocket.OPEN) return;
  ws.send(JSON.stringify({
    type: 'profiles', players, publicMode: PUBLIC_MODE, globalStats: gameHistoryStore.getStats(), quests,
    badgeRarity: PUBLIC_MODE ? null : badgeRarity.get(),
  }));
}

function sendProfilesAndTeams(session, playerId) {
  const seat = session.game.players.find((p) => p.id === playerId);
  const names = session.game.players.filter((p) => !p.isBot).map((p) => p.name);
  return sendProfilesTo(session.sockets.get(playerId), { me: seat ? seat.name : '', names });
}

// Messages that end in joinSession (a seat in a session).
const JOIN_MESSAGE_TYPES = new Set(['joinSession', 'createSession', 'createStammtisch', 'startTutorial', 'startChallenge', 'startTower']);

wss.on('connection', (ws, req) => {
  let playerId = null;
  let session = null;
  // A join still awaiting Postgres: messages that need the session wait for it
  // (handlers run concurrently; a move right after a resume was refused).
  let pendingJoin = null;
  const ip = clientIp(req);

  // Heartbeat-Buchhaltung: Browser antworten auf Protokoll-Pings automatisch.
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });

  // --- Schutzmechanismen für den öffentlichen Betrieb ---
  // Rate-Limit: mehr als 40 Nachrichten/Sekunde ist kein menschliches Spielen.
  let msgCount = 0;
  const rateTimer = setInterval(() => { msgCount = 0; }, 1000);
  rateTimer.unref();

  // async so that awaited account lookups (Postgres) reject INTO the
  // try/catch below instead of becoming unhandled rejections
  ws.on('message', async (raw) => {
    msgCount += 1;
    if (msgCount > 40) {
      ws.close(1008, 'Zu viele Nachrichten');
      return;
    }

    let msg;
    try {
      msg = JSON.parse(raw);
    } catch (e) {
      return sendError(ws, 'Ungültige Nachricht.');
    }

    // Second safety net against a bot takeover despite a live connection:
    // EVERY message (pings included) proves this player is here. If a late
    // close event (or anything else) marked the seat as disconnected, fix it
    // right away - before the grace period runs out and a bot takes over.
    if (playerId && session && session.sockets.get(playerId) === ws) {
      const seat = session.game.players.find((p) => p.id === playerId);
      if (seat && !seat.connected) {
        // Deliberately the SAME path as a real return: it clears
        // disconnectedAt, stops the takeover timer and re-arms the turn
        // timer. A shortcut of our own would forget one of those.
        session.game.addOrReconnectPlayer(playerId, seat.name);
        session.game.broadcastState();
      }
    }

    // Any inbound frame proves the socket is alive (saves a ping round).
    ws.isAlive = true;

    // Application-level keepalive: browsers cannot see protocol pings, so
    // the client probes a silent socket itself (train tunnels leave it
    // half-open for minutes) and reconnects if this pong never arrives.
    // Answered before any game handling - cheap and side-effect free.
    if (msg && msg.type === 'ping') {
      if (ws.readyState === WebSocket.OPEN) ws.send('{"type":"pong"}');
      return;
    }

    try {
      const run = handleMessage(msg);
      if (msg && JOIN_MESSAGE_TYPES.has(msg.type)) {
        pendingJoin = run;
        run.then(() => {}, () => {}).then(() => { if (pendingJoin === run) pendingJoin = null; });
      }
      await run;
    } catch (err) {
      // KRITISCH: Ohne dieses try/catch würde JEDE unerwartete Exception in
      // der Spiellogik (z. B. durch eine kaputte/unerwartete Nachricht) den
      // gesamten Node-Prozess abstürzen lassen (Node killt den Prozess bei
      // unbehandelten Exceptions in Event-Handlern) - für alle Mitspieler
      // gleichzeitig, ohne sichtbare Fehlermeldung. Stattdessen: loggen,
      // dem betroffenen Client eine Fehlermeldung schicken, Server läuft weiter.
      logCrash('message-handler', err, { messageType: msg && msg.type });
      sendError(ws, 'Interner Fehler bei der Verarbeitung - bitte erneut versuchen.');
    }
  });

  async function joinSession(targetSession, msg) {
    // PROGRESS PROTECTION: a name belonging to a verified account may only
    // be used with a valid login token - otherwise anyone could hijack an
    // account's statistics/badges.
    let accountName = null; // the account behind msg.name, verified; a guest's name stays null
    if (ACCOUNTS_ENABLED) {
      const wantedName = sanitizeName(msg.name);
      if (await accountStore.isRegisteredName(wantedName)) {
        const session = await accountStore.sessionUser(msg.accountToken);
        if (!session || session.username.toLowerCase() !== String(wantedName).toLowerCase()) {
          sendError(ws, 'Dieser Name gehört zu einem registrierten Konto - bitte zuerst anmelden, um ihn zu verwenden.');
          return;
        }
        accountName = session.username;
      }
    }
    // Read before the seat is taken: from here to the reply nothing awaits,
    // so no other message can see a half-joined seat. No name: the seat keeps its own.
    const celebration = sanitizeName(msg.name) ? await seatCelebration(sanitizeName(msg.name)) : null;
    const pet = sanitizeName(msg.name) ? await seatPet(sanitizeName(msg.name)) : null;
    // A Stammtisch the database cannot read right now: the table plays on without its record.
    const table = targetSession.stammtisch ? await stammtischFor(targetSession.stammtisch) : null;
    let lastWinner = null;
    if (table) {
      try { lastWinner = await stammtischStore.lastWinner(table.code); } catch (err) { logCrash('stammtisch', err); }
    }
    // --- Seat protection (anti-cheat) -------------------------------------
    // Player ids are PUBLIC (every state broadcast contains them for
    // rendering), so they must never be sufficient to claim a seat: anyone
    // could read a fellow player's id from the state and open their hand
    // in a second tab. Reclaiming an existing seat therefore requires a
    // secret per-seat token, generated server-side (crypto) and known only
    // to the seat's own browser. Legacy seats without a token (pre-update
    // snapshots) are claimable once by id and upgraded on the spot.
    if (!targetSession.playerTokens) targetSession.playerTokens = new Map();
    // Stammtisch tables are entered by the GROUP's code, never by the live
    // session's code, so a returning member has no seat token to show. Their
    // name is the identity at a Stammtisch: a human seat with the same name
    // that is currently disconnected is theirs again. A connected seat stays
    // protected - nobody gets kicked by a namesake.
    if (targetSession.stammtisch && !msg.playerId) {
      const wanted = sanitizeName(msg.name).toLowerCase();
      const mine = targetSession.game.players.find(
        (p) => !p.isBot && !p.connected && !p.leftGame && wanted && p.name.toLowerCase() === wanted
      );
      if (mine) {
        msg = { ...msg, playerId: mine.id, playerToken: targetSession.playerTokens.get(mine.id) };
      }
    }
    const wantsExistingSeat =
      msg.playerId && targetSession.game.players.some((p) => p.id === msg.playerId && !p.isBot);
    if (wantsExistingSeat && targetSession.game.players.some((p) => p.id === msg.playerId && p.leftGame)) {
      sendError(ws, 'Du hast dieses Spiel aufgegeben - ein Bot spielt deinen Platz zu Ende.');
      return false;
    }
    if (wantsExistingSeat) {
      const expected = targetSession.playerTokens.get(msg.playerId);
      if (expected && expected !== msg.playerToken) {
        const count = registerFailedJoin(ip); // token guessing counts as a failed join
        if (count >= FAILED_JOIN_LIMIT) {
          ws.close(1008, 'Zu viele Fehlversuche');
          return false;
        }
        sendError(ws, 'Dieser Platz ist geschützt - er gehört einem anderen Gerät.');
        return false;
      }
    }
    playerId = wantsExistingSeat ? msg.playerId : `p-${crypto.randomBytes(9).toString('base64url')}`;
    const player = targetSession.game.addOrReconnectPlayer(playerId, sanitizeName(msg.name));
    if (!player) {
      sendError(ws, 'Tisch ist voll.');
      return false;
    }
    // Joining a started game takes over a seat a bot plays, which keeps its own
    // id. A fresh token then: a seat given up for good still had the leaver's.
    const tookOverSeat = player.id !== playerId;
    playerId = player.id;
    if (celebration) targetSession.game.setPlayerCelebration(playerId, celebration);
    if (pet) targetSession.game.setPlayerPet(playerId, pet);
    // Only a seat its account verified brings a greeting day to the table (birthdayAtTable).
    if (!targetSession.accountSeats) targetSession.accountSeats = new Map();
    if (accountName) targetSession.accountSeats.set(playerId, accountName.toLowerCase());
    else if (sanitizeName(msg.name) || tookOverSeat) targetSession.accountSeats.delete(playerId);
    // In der Lobby freie Plätze mit Bots vorbelegen, damit sie sichtbar und
    // sortierbar sind (ein späterer Beitritt ersetzt wieder einen Bot).
    targetSession.game.syncLobbyBots();
    let playerToken = tookOverSeat ? null : targetSession.playerTokens.get(playerId);
    if (!playerToken) {
      playerToken = crypto.randomBytes(18).toString('base64url');
      targetSession.playerTokens.set(playerId, playerToken);
    }
    session = targetSession;
    session.sockets.set(playerId, ws);
    registry.touch(session);
    const stammtisch = session.stammtisch && table ? table : null;
    // A new evening at the Stammtisch: the last match's winner deals again
    // (the host can still pick someone else; a rematch sets it itself).
    const g = session.game;
    if (stammtisch && g.phase === 'lobby' && g.roundNumber === 0 && !g.explicitDealerSet) {
      if (lastWinner && lastWinner.toLowerCase() === String(player.name).trim().toLowerCase()) g.setExplicitDealer(player.id);
    }
    ws.send(JSON.stringify({
      type: 'joined', playerId, playerToken, sessionCode: session.code,
      stammtisch: stammtisch ? { code: stammtisch.code, name: stammtisch.name } : null,
    }));
    session.game.broadcastState();
    sendProfilesAndTeams(session, playerId);
    if (stammtisch) {
      // The membership is written after the reply (the seat is complete), then the record follows.
      try {
        await stammtischStore.touch(stammtisch.code, player.name);
        const summary = await stammtischStore.summary(stammtisch.code);
        if (summary && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: 'stammtisch', summary, seriesEvent: null }));
      } catch (err) {
        logCrash('stammtisch', err, { code: stammtisch.code });
      }
    }
    return true;
  }

  // Per-connection message throttle: a well-behaved client sends a handful
  // of messages per second at most; a flooding one gets one warning, then
  // the connection closes. O(1) per message - no server-side game cost.
  let msgWindowStart = Date.now();
  let msgWindowCount = 0;
  let floodWarned = false;
  function messageFloodCheck() {
    const now = Date.now();
    if (now - msgWindowStart > 1000) {
      msgWindowStart = now;
      msgWindowCount = 0;
      floodWarned = false;
    }
    msgWindowCount += 1;
    if (msgWindowCount > 25) {
      if (!floodWarned) {
        floodWarned = true;
        sendError(ws, 'Zu viele Aktionen - bitte kurz durchatmen.');
      }
      if (msgWindowCount > 60) ws.close(1008, 'Nachrichtenflut');
      return true;
    }
    return false;
  }

  async function handleMessage(msg) {
    if (messageFloodCheck()) return;
    // --- Session-Verwaltung (einzige Nachrichten OHNE bestehende Session) ---
    if (msg.type === 'startTutorial') {
      // Lehr-Deck: fest verdrahteter Seed, per Skript danach ausgesucht, dass
      // die Starthand alles Wichtige zeigt - vier Dreien (erster Satz), drei
      // Damen INKLUSIVE Pik Dame (auslegen bringt +100 statt -100) und genau
      // einen Joker. So sind die Lehrmomente kuratiert statt erhofft.
      const created = registry.create({
        deckSeed: GameManager.TUTORIAL_SEED,
        tutorialMode: true,
        // Abgebrochenes Solo-Spiel: Sitzung sofort weg, damit sie auch nicht
        // ueber den Code wiederaufgenommen werden kann.
        onAbandon: (code) => registry.delete(code),
      });
      if (created.error) return sendError(ws, created.error);
      const ok = await joinSession(created.session, msg);
      if (ok) created.session.game.startTutorialRound();
      return;
    }
    if (msg.type === 'startChallenge') {
      // Daily challenge: everyone on the planet gets the identical deck AND
      // the identical cut (both seeded from the game date, German midnight)
      // against the same bots - level locked so the leaderboard stays comparable.
      const date = gameDay();
      // One attempt per name and day; a running game of today is resumed via the tile.
      const challenger = PUBLIC_MODE ? '' : sanitizeName(msg.name);
      const running = 'Deine Tages-Challenge von heute läuft noch - weiter geht es auf dem Gerät, auf dem du sie begonnen hast.';
      const played = 'Die heutige Tages-Challenge hast du schon gespielt - morgen gibt es ein neues Deck.';
      let refusal = null;
      if (challenger) {
        await freeLostChallengeAttempts();
        try {
          if (await challengeStore.runningAttempt(date, challenger)) refusal = running;
          else if (await challengeStore.hasAttempted(date, challenger)) refusal = played;
        } catch (err) {
          logCrash('challenge-attempt', err, { player: challenger });
          refusal = CHALLENGE_DB_ERROR;
        }
      }
      if (refusal) return sendError(ws, refusal);
      const created = registry.create({
        deckSeed: seedForDate(date),
        challengeDate: date,
        onAbandon: (code) => registry.delete(code),
      });
      if (created.error) return sendError(ws, created.error);
      const code = created.session.code;
      // Book the attempt BEFORE the game exists for the player: the primary key
      // lets exactly one of two racing starts (double tap, two devices) through.
      if (challenger) {
        let begun = null;
        try {
          begun = await challengeStore.beginAttempt(date, challenger, code);
        } catch (err) {
          logCrash('challenge-attempt', err, { player: challenger });
        }
        if (!begun || !begun.ranked) {
          registry.delete(code);
          return sendError(ws, !begun ? CHALLENGE_DB_ERROR : running);
        }
      }
      const ok = await joinSession(created.session, msg);
      if (!ok) {
        // The booked attempt's game is gone: free the day again.
        registry.delete(code);
        if (challenger) await freeLostChallengeAttempts();
        return;
      }
      const game = created.session.game;
      game.setHouseRules({ turnTimerSeconds: 0 }, { system: true });
      // Bot level is NOT a house rule (setHouseRules drops the key silently);
      // set it before fillWithBots so the new bots get it too.
      game.setAllBotsDifficulty(CHALLENGE_BOT_DIFFICULTY);
      game.fillWithBots();
      game.startNewRound();
      return;
    }
    if (msg.type === 'getTower') {
      // Kartenhaus: this month's floors, this name's best stars, earlier months read-only (pre-session, like the puzzle).
      const name = sanitizeName(msg.name);
      const today = gameDay();
      const month = BotTower.monthOf(today);
      const best = !PUBLIC_MODE && name ? await playerStore.towerBest(name, month) : {};
      const months = !PUBLIC_MODE && name ? await playerStore.towerMonths(name) : [];
      ws.send(JSON.stringify({
        type: 'towerInfo', month, today, stages: BotTower.publicStages(month), clearMargin: BotTower.CLEAR_MARGIN, best, ...BotTower.summarize(best),
        closed: towerMonths.closedFloors(month), // floors without a proven deal: 'building' | 'locked'
        totalStars: months.reduce((n, m) => n + m.stars, 0), archive: months.filter((m) => m.month !== month),
      }));
      return;
    }
    if (msg.type === 'startTower') {
      // A floor of this month's Kartenhaus (the server picks the month): its deal and bots, one round, solo like the challenge.
      if (PUBLIC_MODE) return sendError(ws, 'Das Kartenhaus braucht gespeicherte Profile - auf diesem Server ist es aus.');
      const month = BotTower.monthOf(gameDay());
      const cfg = BotTower.stageConfig(msg.stage, month);
      if (!cfg) return sendError(ws, 'Diese Etage gibt es nicht.');
      const name = sanitizeName(msg.name);
      if (!name) return sendError(ws, 'Für das Kartenhaus brauchst du einen Namen - dort werden deine Sterne gespeichert.');
      if (cfg.stage > BotTower.unlockedStage(await playerStore.towerBest(name, month))) {
        return sendError(ws, 'Diese Etage ist noch gesperrt - hol dir erst einen Stern auf der Etage darunter.');
      }
      // Never an unproven deal: a floor still being built (or without one this month) stays closed.
      if (cfg.seed == null) return sendError(ws, 'Diese Etage wird gerade gebaut - schau bald wieder vorbei.');
      const created = registry.create({ deckSeed: cfg.seed, towerStage: cfg.stage, towerMonth: month, onAbandon: (code) => registry.delete(code) });
      if (created.error) return sendError(ws, created.error);
      const ok = await joinSession(created.session, msg);
      if (!ok) { registry.delete(created.session.code); return; }
      const started = created.session.game.startTowerRound();
      if (started.error) sendError(ws, started.error);
      return;
    }
    if (msg.type === 'getGameHistory') {
      // The name's last finished matches; nobody sees anyone's in public mode.
      if (PUBLIC_MODE) {
        ws.send(JSON.stringify({ type: 'gameHistory', games: [] }));
        return;
      }
      const name = msg.name;
      gameHistoryStore.gamesOf(name, 20).then((games) => {
        if (ws.readyState === ws.OPEN) ws.send(JSON.stringify({ type: 'gameHistory', games: historyForPlayer(games, name, 20) }));
      }).catch((err) => {
        logCrash('game-history', err);
        if (ws.readyState === ws.OPEN) ws.send(JSON.stringify({ type: 'gameHistory', games: [] }));
      });
      return;
    }
    if (msg.type === 'getPuzzle' || msg.type === 'solvePuzzle' || msg.type === 'revealPuzzle' || msg.type === 'checkPuzzleMeld') {
      // Daily puzzle: no session needed, it is a one-minute ritual on the
      // start screen. The hand is seeded from the date (identical worldwide),
      // the engine grades, the local profile remembers tries and the solve.
      // msg.date picks an archive day: graded, but no XP and nothing stored.
      const today = gameDay();
      const asked = typeof msg.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(msg.date) ? msg.date : today;
      const date = asked < PUZZLE_EPOCH || asked > today ? today : asked;
      const archive = date !== today;
      const puzzle = dailyPuzzleFor(date);
      const name = sanitizeName(msg.name);
      const withProfile = !PUBLIC_MODE && !!name && !archive;
      const fresh = { tries: 0, solved: false, revealed: false };
      // play_attempts: the live day of a named player, a few names per connection.
      if (!ws.puzzleNames) ws.puzzleNames = new Set();
      const tracked = withProfile && (ws.puzzleNames.has(nameKey(name)) || ws.puzzleNames.size < PUZZLE_NAMES_PER_SOCKET);
      if (tracked) ws.puzzleNames.add(nameKey(name));
      const kind = puzzle.kind || 'meld';
      // Stars and the perfect run belong to the live day; an archive day shows the stars earned back then.
      const starInfo = async () => (PUBLIC_MODE || !name ? {} : {
        dayStars: await playerStore.puzzleStarsFor(name, date),
        perfectStreak: perfectStreakOn(await playerStore.getPlayerByName(name), today),
      });
      if (msg.type === 'checkPuzzleMeld') {
        // Pure rules check of one laid meld: no try or star; a refused one is a mistake of the attempt.
        const check = checkMeld(puzzle, msg.cardIds);
        if (tracked) puzzleAttempts.meldChecked(name, date, kind, check, await playerStore.puzzleStatus(name, date));
        ws.send(JSON.stringify({ ...check, date, type: 'puzzleMeldCheck' }));
        return;
      }
      if (msg.type === 'getPuzzle') {
        const status = withProfile ? await playerStore.puzzleStatus(name, date) : fresh;
        if (tracked) puzzleAttempts.opened(name, date, kind, status);
        ws.send(JSON.stringify({
          type: 'puzzle', ...publicPuzzle(puzzle), archive, today, epoch: PUZZLE_EPOCH,
          status,
          // Over for today (solved or revealed): the sheet may show the melds again after a reload.
          ...((status.solved || status.revealed) && puzzle.best ? { doneMelds: puzzle.best.melds || [puzzle.best.cardIds] } : {}),
          ...(await starInfo()),
        }));
        return;
      }
      if (msg.type === 'revealPuzzle') {
        const status = withProfile ? await playerStore.revealPuzzle(name, date) : { ...fresh, revealed: true };
        if (tracked) puzzleAttempts.revealed(name, date, kind, status);
        const best = puzzle.best || { cardIds: [], melds: [], points: 0 };
        ws.send(JSON.stringify({ type: 'puzzleSolution', date, cardIds: best.cardIds, melds: best.melds || [best.cardIds], points: best.points, status, ...(withProfile ? await starInfo() : {}) }));
        return;
      }
      const result = checkAnswer(puzzle, Array.isArray(msg.melds) ? msg.melds : msg.cardIds);
      let status = { tries: 1, solved: result.solved, revealed: false };
      let xp = 0;
      let level = null;
      let streak = null;
      let badges = [];
      if (withProfile) {
        status = await playerStore.recordPuzzleAttempt(name, date, result.solved, kind);
        if (tracked) puzzleAttempts.tried(name, date, kind, result, status);
        if (status.justSolved) {
          const after = await playerStore.addProgress(name, { xp: XP_FOR_SOLVED });
          xp = XP_FOR_SOLVED;
          level = levelFromXp(after.xp);
          // The signed-in owner's account counts it too, season included.
          bookAccountXp(name, XP_FOR_SOLVED, { accountToken: msg.accountToken }, (prog) => {
            if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: 'accountProgress', progress: prog }));
          });
          // A solved puzzle is a played day - it keeps the daily streak alive.
          try { streak = await playerStore.touchDailyStreak(name, date); } catch (err) { logCrash('streak', err, { player: name }); }
          // Puzzle tiers (and a daily streak tier) right away, not at the next match.
          try { badges = await playerStore.awardBadges(name, familyBadges((await playerStore.getPlayerByName(name)) || {})); } catch (err) { logCrash('badges', err, { player: name }); }
        }
      }
      if (archive) status = { tries: 0, solved: result.solved, revealed: false };
      ws.send(JSON.stringify({ ...result, date, xp, level, streak, status, badges, ...(withProfile ? await starInfo() : {}), type: 'puzzleResult' }));
      // Their unlock cards: only for the name's owner (a stranger's solve leaves them for the owner's next visit).
      if (badges.length) {
        let mine = false;
        try { mine = await ownsName(name, msg.accountToken); } catch (err) { logCrash('badge-notices', err, { player: name }); }
        if (mine) await announceBadges(name, ws);
      }
      return;
    }
    if (msg.type === 'claimBadges') {
      // Unlock cards for this device: badges earned while away and the ones decided after
      // a day ended. Always answered; empty for a name this socket may not claim.
      const name = sanitizeName(msg.name);
      let mine = false;
      try { mine = !PUBLIC_MODE && await ownsName(name, msg.accountToken); } catch (err) { logCrash('badge-notices', err, { player: name }); }
      if (!mine) {
        ws.send(JSON.stringify({ type: 'badgeUnlocks', name, badges: [] }));
        return;
      }
      await awardLateBadges(name);
      await announceBadges(name, ws, { always: true });
      return;
    }
    if (msg.type === 'listProfiles') {
      // Deliberately BEFORE the session guard: profiles, server statistics
      // and the daily tasks are server-wide, not session data. The start
      // screen needs them before the player has joined anything - otherwise
      // a returning player's daily tasks always read 0/3 until they sit down.
      // msg.name: the asking player's own profile, also when it is not on the
      // board; seated, the table's players too (their favourite badges).
      const names = session ? session.game.players.filter((p) => !p.isBot).map((p) => p.name) : [];
      await sendProfilesTo(ws, { me: sanitizeName(msg.name), names });
      return;
    }
    if (msg.type === 'createSession') {
      const created = registry.create();
      if (created.error) return sendError(ws, created.error);
      applyTablePrefs(created.session.game, msg.tablePrefs);
      // "2 gegen 2" from the start (the start-screen tile): the lobby opens with the mode on.
      if (msg.teamMode === true) created.session.game.setTeamMode(true);
      await joinSession(created.session, msg);
      return;
    }
    if (msg.type === 'createStammtisch') {
      // A Stammtisch is founded WITH its first table: one message, and the
      // founder sits at a live session bound to the new group code.
      // Founding needs an account (it owns the table); joining by code does not.
      let owner = null;
      if (ACCOUNTS_ENABLED) {
        owner = await stammtischAccount(msg);
        if (!owner) return sendError(ws, STAMMTISCH_LOGIN_ERROR);
        msg = { ...msg, name: owner };
      }
      const founded = await stammtischStore.create(msg.stammtischName, sanitizeName(msg.name), Date.now(), owner);
      if (founded.error) return sendError(ws, founded.error);
      const created = registry.create({ stammtisch: founded.table.code });
      if (created.error) return sendError(ws, created.error);
      applyTablePrefs(created.session.game, msg.tablePrefs);
      await joinSession(created.session, msg);
      return;
    }
    if (msg.type === 'setFavoriteBadges') {
      // Registered players only (#317): the account behind the token must own the name.
      const owner = ACCOUNTS_ENABLED && !PUBLIC_MODE ? await stammtischAccount(msg) : null;
      if (!owner || owner.toLowerCase() !== String(sanitizeName(msg.name)).toLowerCase()) {
        return sendError(ws, FAVORITES_LOGIN_ERROR);
      }
      const r = await playerStore.setFavoriteBadges(owner, msg.badges);
      if (r.error) return sendError(ws, r.error);
      await sendProfilesTo(ws, { me: owner });
      return;
    }
    if (msg.type === 'setCelebration') {
      // Like favourite badges: the whole table sees it, so only the account owning the name sets it.
      const owner = ACCOUNTS_ENABLED && !PUBLIC_MODE ? await stammtischAccount(msg) : null;
      if (!owner || owner.toLowerCase() !== String(sanitizeName(msg.name)).toLowerCase()) {
        return sendError(ws, CELEBRATION_LOGIN_ERROR);
      }
      const r = await playerStore.setCelebration(owner, msg.celebration);
      if (r.error) return sendError(ws, r.error);
      // Seated right now: the next win already shows the new one.
      const seat = session && playerId ? session.game.players.find((p) => p.id === playerId) : null;
      if (seat && seat.name.toLowerCase() === owner.toLowerCase()) {
        session.game.setPlayerCelebration(playerId, r.celebration);
        session.game.broadcastState();
      }
      await sendProfilesTo(ws, { me: owner });
      return;
    }
    if (msg.type === 'setPet') {
      // Like the celebration: the whole table sees it, so only the account owning the name sets it.
      const owner = ACCOUNTS_ENABLED && !PUBLIC_MODE ? await stammtischAccount(msg) : null;
      if (!owner || owner.toLowerCase() !== String(sanitizeName(msg.name)).toLowerCase()) {
        return sendError(ws, PET_LOGIN_ERROR);
      }
      const r = await playerStore.setPet(owner, msg.pet);
      if (r.error) return sendError(ws, r.error);
      // Seated right now: the pet comes to the table at once.
      const seat = session && playerId ? session.game.players.find((p) => p.id === playerId) : null;
      if (seat && seat.name.toLowerCase() === owner.toLowerCase()) {
        session.game.setPlayerPet(playerId, r.pet);
        session.game.broadcastState();
      }
      await sendProfilesTo(ws, { me: owner });
      return;
    }
    if (msg.type === 'listStammtische' || msg.type === 'deleteStammtisch' || msg.type === 'leaveStammtisch') {
      // "My Stammtische": by account only - a name alone is spoofable.
      const owner = ACCOUNTS_ENABLED ? await stammtischAccount(msg) : null;
      if (!owner) return sendError(ws, STAMMTISCH_LOGIN_ERROR);
      if (msg.type !== 'listStammtische') {
        const r = msg.type === 'deleteStammtisch'
          ? await stammtischStore.remove(msg.code, owner)
          : await stammtischStore.leave(msg.code, owner);
        if (r.error) return sendError(ws, r.error);
        // A live table of a deleted Stammtisch plays on as a normal table.
        const live = msg.type === 'deleteStammtisch' ? findStammtischSession(r.code) : null;
        if (live) live.stammtisch = null;
      }
      ws.send(JSON.stringify({ type: 'stammtischList', tables: await stammtischStore.listFor(owner) }));
      return;
    }
    if (msg.type === 'getStammtisch') {
      // Start-screen chips and their sheet: the group's record. Guarded like a
      // join probe - a Stammtisch code is a shared secret, guessing is counted.
      if (ipIsBlocked(ip)) {
        ws.close(1008, 'Zu viele Fehlversuche');
        return;
      }
      let info;
      try {
        info = await stammtischStore.chipInfo(msg.code);
      } catch (err) {
        logCrash('stammtisch', err);
        return sendError(ws, STAMMTISCH_DB_ERROR); // the database cannot tell: no failed-join strike
      }
      if (!info) {
        registerFailedJoin(ip);
        ws.send(JSON.stringify({ type: 'stammtischInfo', code: normalizeStammtischCode(msg.code), exists: false }));
        return;
      }
      ws.send(JSON.stringify({ type: 'stammtischInfo', exists: true, ...info }));
      return;
    }
    if (msg.type === 'getYearReview') {
      // "Dein Pik-Dame-Jahr": only in December (German game day). The preview
      // flag is for screenshots and local checks, never set in production.
      const today = gameDay();
      const open = isReviewSeason(today) || YEAR_REVIEW_PREVIEW;
      const name = sanitizeName(msg.name);
      let review = open ? await yearReviewFor(name, yearOf(today)) : null;
      // Who someone plays with and their Stammtisch's name: only for the account owning the name.
      if (review && (review.favorite || review.table)) {
        const owner = ACCOUNTS_ENABLED && msg.accountToken ? await stammtischAccount(msg) : null;
        if (!owner || owner.toLowerCase() !== String(name).toLowerCase()) review = { ...review, favorite: null, table: null };
      }
      ws.send(JSON.stringify({ type: 'yearReview', available: !!review, season: open, review }));
      return;
    }
    if (msg.type === 'checkSession') {
      // Lightweight existence probe so the client only offers a 'resume' button
      // for a game that still exists (sessions are in-memory and vanish on
      // restart/expiry). Same anti-enumeration protection as joinSession.
      if (ipIsBlocked(ip)) {
        ws.close(1008, 'Zu viele Fehlversuche');
        return;
      }
      const table = registry.get(msg.code) ? null : await stammtischFor(msg.code);
      const exists = !!registry.get(msg.code) || !!table;
      if (!exists && table !== undefined) {
        const count = registerFailedJoin(ip);
        if (count >= FAILED_JOIN_LIMIT) {
          ws.close(1008, 'Zu viele Fehlversuche');
          return;
        }
      }
      // A still running challenge of TODAY: the client lets the challenge
      // tile resume it instead of dealing a fresh game.
      const probed = registry.get(msg.code);
      const g = probed && probed.game;
      const challenge = !!(g && g.challengeDate && g.challengeDate === gameDay() && g.phase !== 'gameOver' && g.phase !== 'abandoned');
      // A finished match (a winner is decided) is not worth a 'resume' button.
      const finished = !!(g && g.phase === 'gameOver');
      // Seat details only for the device holding the seat token: the start
      // screen blocks a second game while this one is open (one game at a time).
      const owned = g && msg.playerId && msg.playerToken && probed.playerTokens
        && probed.playerTokens.get(msg.playerId) === msg.playerToken;
      const seat = owned ? g.seatStatus(msg.playerId) : null;
      if (seat) seat.stammtisch = probed.stammtisch || null;
      ws.send(JSON.stringify({ type: 'sessionStatus', code: msg.code, exists, challenge, finished, seat }));
      return;
    }
    if (msg.type === 'abandonSession') {
      // The start screen gives up this device's open game before starting
      // another. Same answer for a stale code and a wrong token - no oracle
      // for guessing codes, so no failed-join strike either.
      const target = registry.get(msg.code);
      let outcome = 'none';
      const ownsSeat = target && msg.playerId && msg.playerToken && target.playerTokens
        && target.playerTokens.get(msg.playerId) === msg.playerToken;
      if (ownsSeat) {
        outcome = target.game.abandonSeat(msg.playerId).outcome;
        if (outcome !== 'none') {
          // Another tab still sitting on that seat goes back to the start screen.
          const other = target.sockets.get(msg.playerId);
          target.sockets.delete(msg.playerId);
          if (other && other !== ws && other.readyState === WebSocket.OPEN) {
            try { other.send(JSON.stringify({ type: 'sessionAbandoned', code: target.code, outcome })); } catch (e) { /* gone */ }
          }
          if (outcome === 'lobby') target.playerTokens.delete(msg.playerId);
        }
      }
      ws.send(JSON.stringify({ type: 'sessionAbandoned', code: String(msg.code || '').toUpperCase(), outcome }));
      return;
    }
    if (msg.type === 'joinSession') {
      if (ipIsBlocked(ip)) {
        ws.close(1008, 'Zu viele Fehlversuche');
        return;
      }
      let target = registry.get(msg.code);
      if (!target) {
        // Not a live session - maybe a Stammtisch code: the group's table is
        // the live session bound to it, or a fresh one when nobody is there.
        const table = await stammtischFor(msg.code);
        if (table === undefined) return sendError(ws, STAMMTISCH_DB_ERROR);
        if (table) {
          target = findStammtischSession(table.code);
          if (!target) {
            const created = registry.create({ stammtisch: table.code });
            if (created.error) return sendError(ws, created.error);
            target = created.session;
            applyTablePrefs(target.game, msg.tablePrefs);
          }
          await joinSession(target, { ...msg, playerId: undefined, playerToken: undefined });
          return;
        }
      }
      if (!target) {
        // Fehlversuche zählen pro IP (nicht pro Verbindung - das war durch
        // simples Neu-Verbinden umgehbar).
        const count = registerFailedJoin(ip);
        if (count >= FAILED_JOIN_LIMIT) {
          ws.close(1008, 'Zu viele Fehlversuche');
          return;
        }
        return sendError(ws, 'Kein Spiel mit diesem Code gefunden. Bitte Code prüfen.');
      }
      await joinSession(target, msg);
      return;
    }

    // Alles Weitere setzt eine beigetretene Session voraus - ohne gültigen
    // Code gibt es KEINEN Zugriff auf irgendein Spiel.
    if (!session && pendingJoin) await pendingJoin.catch(() => {});
    if (!session) {
      // Which message arrives without a seat (resume reports); the type is client input: word chars only.
      console.log(`[ws] no session for message: ${String(msg.type).replace(/\W/g, '').slice(0, 40)}`);
      return sendError(ws, 'Bitte zuerst ein Spiel erstellen oder mit einem Code beitreten.');
    }
    registry.touch(session);
    const game = session.game;
    if (game.players.some((p) => p.id === playerId && p.leftGame)) {
      return sendError(ws, 'Du hast dieses Spiel aufgegeben - ein Bot spielt deinen Platz zu Ende.');
    }
    // Only the seat's current socket acts for it: an old tab of someone who
    // gave the seat up stays out once a newcomer has taken it over.
    if (session.sockets.get(playerId) !== ws) {
      return sendError(ws, 'Dieser Platz wird inzwischen von jemand anderem gespielt.');
    }

    // A refused move: the reason to the player; at a tutorial table it counts for the open lesson.
    const refuse = (error) => {
      sendError(ws, error);
      if (game.tutorialMode) game.noteTutorialRefusal(playerId);
    };

    switch (msg.type) {
      case 'startGame': {
        if (!game.isHost(playerId)) { sendError(ws, 'Nur der Organisator kann das Spiel starten.'); break; }
        // Stammtisch: at least two humans, also for a rematch (same lobby path).
        const gate = game.lobbyStartGate({ minHumans: session.stammtisch ? 2 : 1 });
        if (gate.error) {
          sendError(ws, gate.error);
          break;
        }
        game.setHouseRules(msg.houseRules || {});
        game.fillWithBots();
        game.startNewRound();
        break;
      }
      case 'lobbyReady': {
        const r = game.markLobbyReady(playerId);
        if (r && r.error) sendError(ws, r.error);
        break;
      }
      case 'leaveLobby': {
        const r = game.leaveLobby(playerId);
        if (r && r.error) { sendError(ws, r.error); break; }
        // Confirm to the leaver so the client can clear its stored
        // credentials (otherwise auto-resume would jump straight back in),
        // then drop the socket/token mapping for this seat.
        try { ws.send(JSON.stringify({ type: 'leftLobby' })); } catch (e) { /* socket may be gone */ }
        session.sockets.delete(playerId);
        if (session.playerTokens) session.playerTokens.delete(playerId);
        break;
      }
      case 'togglePause': {
        const r = game.togglePauseVote(playerId);
        if (r && r.error) sendError(ws, r.error);
        break;
      }
      case 'setHouseRules': {
        if (!game.isHost(playerId)) { sendError(ws, 'Nur der Organisator kann die Einstellungen ändern.'); break; }
        const r = game.setHouseRules(msg.houseRules || {});
        if (r && r.error) { sendError(ws, r.error); break; }
        game.broadcastState();
        break;
      }
      case 'setMaxSeats': {
        if (!game.isHost(playerId)) { sendError(ws, 'Nur der Organisator kann die Einstellungen ändern.'); break; }
        const r = game.setMaxSeats(msg.count);
        if (r && r.error) sendError(ws, r.error);
        break;
      }
      case 'setTeamMode': {
        if (!game.isHost(playerId)) { sendError(ws, 'Nur der Organisator kann die Einstellungen ändern.'); break; }
        // A Stammtisch books a team match without wins, head-to-head or series (StammtischStore).
        const r = game.setTeamMode(!!msg.on);
        if (r && r.error) sendError(ws, r.error);
        break;
      }
      case 'switchTeam': {
        const r = game.switchTeam(playerId);
        if (r && r.error) sendError(ws, r.error);
        break;
      }
      case 'setTeamName': {
        // Any human of the team, lobby only; the engine cleans the name and limits the changes.
        const r = game.setTeamName(playerId, msg.teamName);
        if (r && r.error) sendError(ws, r.error);
        break;
      }
      case 'nextRound': {
        // Ready check: the round continues once every human still at the table
        // confirmed - nobody gets rushed past the round statistics.
        const r = game.markNextRoundReady(playerId);
        if (r && r.error) sendError(ws, r.error);
        break;
      }
      case 'rematch': {
        // Neue Partie mit denselben (noch verbundenen) Spielern.
        // The daily challenge is one attempt per day: no rematch, the client
        // offers none, and a hand-crafted message gets a plain error.
        if (game.challengeDate) { sendError(ws, 'In der Tages-Challenge gibt es nur einen Versuch pro Tag.'); break; }
        // A new try of a Kartenhaus floor is a fresh session (startTower), with the same deal.
        if (game.towerStage) { sendError(ws, 'Eine Etage startest du über das Kartenhaus neu.'); break; }
        game.prepareRematch();
        break;
      }
      case 'exportLastGame': {
        if (!game.lastGameRecord) {
          sendError(ws, 'Es gibt noch keinen abgeschlossenen Spielverlauf zum Exportieren.');
        } else {
          ws.send(JSON.stringify({ type: 'gameExport', record: game.lastGameRecord }));
        }
        break;
      }
      case 'reorderSeats': {
        if (!game.isHost(playerId)) { sendError(ws, 'Nur der Organisator kann die Einstellungen ändern.'); break; }
        const r = game.reorderPlayers(msg.order || []);
        if (r && r.error) sendError(ws, r.error);
        break;
      }
      case 'setDealer': {
        if (!game.isHost(playerId)) { sendError(ws, 'Nur der Organisator kann die Einstellungen ändern.'); break; }
        const r = game.setExplicitDealer(msg.playerId);
        if (r && r.error) sendError(ws, r.error);
        break;
      }
      case 'listProfiles': {
        sendProfilesAndTeams(session, playerId);
        break;
      }
      case 'drawFromPile': {
        const r = game.drawFromPile(playerId);
        if (r && r.error) refuse(r.error);
        break;
      }
      case 'drawFromDiscard': {
        const r = game.drawFromDiscard(playerId);
        if (r && r.error) refuse(r.error);
        break;
      }
      case 'layoutMeld': {
        const r = game.layoutMeld(playerId, msg.cardIds, msg.jokerAssignments || {});
        if (r && r.error) refuse(r.error);
        if (r && r.ambiguous) ws.send(JSON.stringify({ type: 'meldAmbiguous', cardIds: msg.cardIds, options: GameManager.byJokerRank(r.options) }));
        break;
      }
      case 'layOffMulti': {
        const r = game.layOffCards(playerId, msg.meldId, msg.cardIds);
        if (r && r.error) refuse(r.error);
        break;
      }
      case 'layOff': {
        const r = game.layOffCard(playerId, msg.meldId, msg.cardId, msg.asSuit, msg.side);
        if (r && r.error) refuse(r.error);
        if (r && r.ambiguous) {
          ws.send(JSON.stringify({ type: 'layOffAmbiguous', meldId: msg.meldId, cardId: msg.cardId, options: GameManager.byJokerRank(r.options) }));
        }
        break;
      }
      case 'swapJoker': {
        const r = game.swapJoker(playerId, msg.meldId, msg.handCardId);
        if (r && r.error) refuse(r.error);
        break;
      }
      case 'discard': {
        const r = game.discard(playerId, msg.cardId);
        if (r && r.error) refuse(r.error);
        break;
      }
      case 'tutorialStep': {
        // Tutorial lesson reached/done or hints off (play_attempts): validated in the
        // engine, its own progress only, never answered (nothing to learn from probing).
        if (game.tutorialMode && typeof msg.status === 'string') game.tutorialStep(playerId, msg.step, msg.status);
        break;
      }
      case 'roundBet': {
        // Round bet: a refused guess is never answered (nothing to learn from probing).
        if (typeof msg.target === 'string' && game.placeBet(playerId, msg.target)) game.broadcastState();
        break;
      }
      case 'emote': {
        // Emotes: short reactions to the whole table. Whitelist (game/Emotes.js)
        // + own rate limit (1 emote / 1.5 s) so nobody floods the table.
        const emoji = normalizeEmote(msg.emoji);
        if (!emoji) break;
        // Level-gated emotes (see game/Emotes.js): checked against the local
        // profile where one exists. Public mode has no profiles, so nothing
        // is locked there.
        if (!PUBLIC_MODE && emoteLevel(emoji) > 1) {
          const seat = game.players.find((p) => p.id === playerId);
          let profile = null;
          try { profile = seat ? await playerStore.getPlayerByName(seat.name) : null; } catch (err) { logCrash('emote-level', err); break; }
          const level = levelFromXp(profile ? profile.xp : 0).level;
          if (level < emoteLevel(emoji)) {
            sendError(ws, `Dieses Emote gibt es ab Stufe ${emoteLevel(emoji)}.`);
            break;
          }
        }
        const now = Date.now();
        if (ws._lastEmoteAt && now - ws._lastEmoteAt < 1500) break;
        ws._lastEmoteAt = now;
        for (const [, sock] of session.sockets) {
          if (sock && sock.readyState === WebSocket.OPEN) {
            sock.send(JSON.stringify({ type: 'emote', playerId, emoji }));
          }
        }
        // Social layer: maybe one bot answers a human emote (see GameManager).
        game.respondToHumanEmote(playerId, emoji);
        break;
      }
      case 'setBotDifficulty': {
        if (!game.isHost(playerId)) { sendError(ws, 'Nur der Organisator kann die Einstellungen ändern.'); break; }
        const r = game.setBotDifficulty(playerId, msg.botId, msg.difficulty);
        if (r && r.error) sendError(ws, r.error);
        break;
      }
      case 'setAllBotDifficulty': {
        if (!game.isHost(playerId)) { sendError(ws, 'Nur der Organisator kann die Einstellungen ändern.'); break; }
        const r = game.setAllBotsDifficultyBy(playerId, msg.difficulty);
        if (r && r.error) sendError(ws, r.error);
        break;
      }
      case 'forfeitRound': {
        const r = game.forfeitRound(playerId);
        if (r && r.error) sendError(ws, r.error);
        else if (game.challengeDate && game.gameOverInfo && game.gameOverInfo.forfeited) await closeChallengeAttempt(game);
        break;
      }
      case 'undoMeld': {
        const r = game.undoMeldAction(playerId);
        if (r && r.error) refuse(r.error);
        break;
      }
      case 'undoPileTake': {
        // Take-back of a discard-pile pickup while nothing has been played yet.
        const r = game.undoPileTake(playerId);
        if (r && r.error) refuse(r.error);
        break;
      }
      case 'performCut': {
        // Interactive cut at round start: the cutter picks the position (0..1).
        const r = game.performCut(playerId, msg.position);
        if (r && r.error) sendError(ws, r.error);
        break;
      }
      default:
        sendError(ws, `Unbekannter Nachrichtentyp: ${msg.type}`);
    }
  }

  ws.on('close', () => {
    clearInterval(rateTimer);
    if (playerId && session) {
      // WETTLAUF: Bei einer Neuverbindung registriert der NEUE Socket sich
      // sofort, das 'close' des alten trifft erst danach ein. Wer dann
      // ungeprueft markDisconnected() ruft, erklaert einen gerade wieder
      // verbundenen Spieler fuer getrennt - er sieht alles live, kann
      // klicken, und nach Ablauf der Gnadenfrist spielt trotzdem ein Bot
      // fuer ihn (Spieler-Report). Deshalb: NUR handeln, wenn dieser Socket
      // noch der aktuelle des Spielers ist.
      const current = session.sockets.get(playerId);
      if (current && current !== ws) return;   // veraltetes close - ignorieren
      if (current === ws) session.sockets.delete(playerId);
      session.game.markDisconnected(playerId);
      session.game.broadcastState();
    }
  });
});

// Graceful Shutdown: Docker sendet SIGTERM beim Stoppen des Containers -
// offene Verbindungen sauber schließen statt sie hart zu kappen.
let shuttingDown = false;
async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`${signal} empfangen - Server fährt herunter...`);
  // Falls etwas hängt (offene Keep-Alives, eine langsame Datenbank): harter Ausstieg nach 5s.
  setTimeout(() => process.exit(0), 5000).unref();
  // Laufende Spiele überleben den Neustart; gepufferte Store-Writes landen
  // sicher auf der Platte.
  writeSessionsSnapshot();
  // Flushes at once; the deal worker ends between two games (never inside an ONNX run).
  let towerStopped = Promise.resolve();
  try { towerStopped = towerMonths.stop({ graceMs: 4000 }); } catch (e) { /* never block shutdown */ }
  try { if (adminMonitor) adminMonitor.flushSync(); } catch (e) { /* monitoring history is best effort */ }
  for (const client of wss.clients) {
    try {
      client.close(1001, 'Server wird neu gestartet');
    } catch (e) {
      /* Socket war schon zu */
    }
  }
  // No new connections; database writes under way (a finished match, a floor, play
  // attempts) commit before the pool closes - a lost write once broke the challenge (#458).
  const closed = new Promise((resolve) => server.close(resolve));
  const settled = (async () => { while (pendingWrites.size) await Promise.all([...pendingWrites]); await playEvents.flush(); await towerStopped.catch(() => {}); })();
  await Promise.race([settled, new Promise((resolve) => setTimeout(resolve, 3500).unref())]);
  badgeRarity.stop();
  await db.end().catch(() => {});
  await closed;
  await towerStopped.catch(() => {});
  process.exit(0);
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

server.listen(PORT, () => {
  console.log(`Pik Dame Server läuft auf Port ${PORT}`);
  console.log(`Lokal:    http://localhost:${PORT}`);

  const addresses = getLocalIPv4Addresses();
  if (addresses.length === 0) {
    console.log('Keine Netzwerk-IP gefunden (nur localhost erreichbar - Hotspot/WLAN aktiv?).');
  } else {
    for (const { name, address, isAppleHotspot } of addresses) {
      const label = isAppleHotspot ? ' <- iPhone-Hotspot (üblicher Adressbereich)' : '';
      console.log(`Netzwerk: http://${address}:${PORT}  (${name})${label}`);
    }
  }

  console.log(`Fehler-Log (falls etwas schiefgeht): ${CRASH_LOG_FILE}`);
  console.log('');
  const legacyAdmin = AdminAccess.legacyAdminVars(process.env);
  if (legacyAdmin.length) {
    console.log(`[admin] WARNUNG: ${legacyAdmin.join(', ')} wird ignoriert - der Admin-Bereich ist jetzt eine Kontorolle. `
      + 'PIKDAME_ADMINS=<deine E-Mail> setzen und die alte Variable entfernen (docs/admin/admin-page.md).');
  }
  // PIKDAME_ADMINS -> roles first: the report counts the admins. Never blocks the start.
  syncAdminRoles().then(() => {
    try {
      for (const line of formatConfigReport(currentConfigReport())) console.log(line);
    } catch (e) { logCrash('config-report', e); }
    try { if (adminCount || ADMIN_EMAILS.emails.size) startAdminMonitor(); } catch (e) { logCrash('admin-monitor', e); }
  });
  maybeFinalizeSeasons().catch((e) => logCrash('season-finale', e));
  // Play attempts older than 90 days are deleted (privacy page), also in public mode.
  try { playEvents.startRetention(); } catch (e) { logCrash('play-events', e); }
  // Load the ONNX runtime + models now, not in the first bot turn: the one-off
  // ~40 MB then sits in the baseline instead of looking like a leak (#306).
  try {
    const OnnxPolicy = require('./game/OnnxPolicy');
    if (OnnxPolicy.enabled()) OnnxPolicy.warmup().catch((e) => logCrash('onnx-warmup', e));
  } catch (e) { logCrash('onnx-warmup', e); }
  // The Kartenhaus and the badge rarity need stored profiles: off in the public mode.
  if (!PUBLIC_MODE) {
    try { towerMonths.start(); } catch (e) { logCrash('tower-months', e); }
    try { badgeRarity.start(); } catch (e) { logCrash('badge-rarity', e); }
  }
  // SMTP probe: log in and out once, so a wrong host/port/password shows up
  // now instead of at the first registration. Never blocks the start.
  if (mailer.configured) {
    runSmtpProbe()
      .then((r) => console.log(r.ok ? '[config] SMTP-Prüfung: Anmeldung erfolgreich.' : `[config] SMTP-Prüfung FEHLGESCHLAGEN: ${r.reason}`))
      .catch((e) => logCrash('smtp-probe', e));
  }
});
