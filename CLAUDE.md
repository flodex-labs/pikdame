# CLAUDE.md — Projektkontext für KI-Assistenten

Pik Dame: Online-Multiplayer-Kartenspiel (Familien-Rommé). Regeln für JEDE Änderung.
Diese Datei kurz halten: Regeln + knappes Warum; Hintergrund gehört in docs/.
**Aus Fehlern lernen:** Passiert der KI ein vermeidbarer Fehler (rot gepusht,
Werkzeug-Falle, falsche Annahme), die Ursache als kurze Regel hier oder im
passenden Skill festhalten, im selben PR, solange er offen ist.

## Sprache

- **Englisch:** Code, Kommentare, Bezeichner, Commits, Workflows, Infra, Tests,
  Repo-Doku (README, docs/; k8s/ und landing/ READMEs bei nächster Berührung).
  Deutsche Bestandskommentare beim Berühren migrieren.
- **Deutsch:** alle nutzersichtbaren Texte (Quellsprache, über i18n).
  Nicht gendern (kein „/in“, „:in“, „*in“): Titel und Namen in der kurzen Form.
  Changelog-Fragmente: Überschriften englisch (Added/Changed/Fixed/Removed),
  Inhalt deutsch.
- **Kommentare 1–2 Zeilen**, nur Warum/Falle/Vertrag; Erklärungen in docs/,
  Commit oder PR. Lange Bestandskommentare sind kein Vorbild.

## Harte Constraints

- **Mehrdeutiger Wunsch → ERST FRAGEN:** 2–4 nummerierte Optionen statt die
  wahrscheinlichste Lesart bauen. Ausnahme: eindeutiger Bug mit Beweis.
  Bei Sicherheits-/Login-Flows die übliche Praxis großer Anbieter als
  empfohlene Option nennen.
0. **Betrieb = gehosteter Docker-Stack** (play.pikdame.online); UX und
   Architektur richten sich nach Online-Mehrspieler.
0b. **PostgreSQL ist Pflicht** (`PIKDAME_DATABASE_URL`, sonst startet der
   Server nicht); kein SQLite. `game/Database.js` = der eine Pool.
1. **Externe Pakete nur, wenn wirklich sinnvoll und nötig — nie ohne Okay.**
   Sinnvoll: Eigenbau sicherheitskritisch/fehleranfällig (Krypto, Parser,
   Diagramme) oder deutlich mehr Code; Paket etabliert, gepflegt, MIT/BSD/
   Apache, reines JS. Vorher prüfen: Lizenzen des Baums, Größe, Trivy,
   `require`. Aktuell: `ws`, `pg` und `@simplewebauthn/server` (letzteres LAZY).
   Browser-Libs werden VENDORT (`public/vendor-*.js`, unverändert, npm-Hash im
   Kopf): qrcode, uPlot, @simplewebauthn/browser. Keine nativen Module (außer
   `onnxruntime-node` NUR im Dockerfile), kein Build-Schritt. Features mit
   neueren Node-APIs schalten sich auf alten Versionen selbst ab, statt den
   Start zu brechen.
2. **Kein CDN, keine fremden Hosts im Ladepfad.** Icons = Inline-SVG-Sprite
   (`<svg class="icon"><use href="#i-name"/></svg>`), keine Icon-Fonts.
   Schrift: Systemschrift, nur Logo/Titel/Punktzahlen in der vendorten Rubik
   (`--font-display`, `public/fonts/`, OFL, Hash im README; Vertragstest).
   **Emoji sind keine Icons** (nur als Inhalt: Bot-Avatare, Reaktionen,
   Abzeichen). Text neben Icon in eigenes `<span>` — `applyStaticLang()`
   überschreibt `textContent` von Blatt-Elementen. Inline-Skripte nur in
   `index.html` (CSP-Hash); andere Seiten laden Skripte als Datei (Vertragstest).
2b. **Mobile zuerst** (iPhone 393×852). Jede UI-Änderung prüfen in: hoch,
   **quer** (874×402, nur ~400 px Höhe!) und Desktop. Der letzte
   `@media (orientation: landscape) and (max-height: 540px)`-Block steht am
   ENDE von `style.css` (Vertragstest); höhere Spezifität (`#table.x
   #centerPiles`) schlägt ihn trotzdem — dort jeden Wert neu setzen.
   Tisch-Layouts: Hochformat (Flex, Stapel über Hand), Querformat ≤540 px
   und Desktop ≥1100 px (Grid, Stapel in Seitenspalte; Text dort mit
   `contain: inline-size`, sonst verbreitert er die Spalte und kostet
   Auslagen-Breite). Gleiche Grid-Spalten: `minmax(0, 1fr)` (`1fr` wächst
   bis zur längsten `<select>`-Option); `sticky` in einem gepolsterten
   Scroller zählt ab dem Innenabstand. `--accent` (Auswahl) und `--drawn`
   in jedem Theme unterscheidbar; Spielerfarben nur aus `PLAYER_COLORS`
   (CVD-geprüft, ≠ `--accent`). Startbildschirm hochkant: eine Spalte
   `--lobby-w`, passt am iPhone OHNE Scrollen — Messlatte für neue
   Elemente; quer ≤540 px (ab 720 px Breite) und Desktop ≥1100 px zwei
   Spalten (Spielen links, `.lobbyDaily` rechts). Tap-Ziele ≥ `--tap-min`
   (44 px). Größen nur aus der Skala (`--fs-*`, `--ctl-h`), nie rohe `rem`.
   **Keine nativen Dialoge** (`alert`/`confirm`/`prompt`): iOS unterdrückt sie
   still, der Tipp tut dann nichts. Bestätigen per zwei Taps (`confirmByTap`).
2c. **Charakter ohne Bremse:** Nie den Spielfluss für Inszenierung anhalten
   (Pausen/Stempel vor dem Rundenblatt abgelehnt, #513). Ton sparsam, die
   meisten spielen stumm (mehr Kartengeräusche abgelehnt, #512) → Charakter
   muss sichtbar wirken. Neue Animationen per Option abschaltbar.
   **Effekte kosten kaum Akku/Leistung:** nur `transform`/`opacity` animieren,
   keine Endlos-Schleifen, nichts im Leerlauf oder verstecktem Tab, keine
   Layout-Lesungen in Schleifen; im PR `main` gegen Branch messen
   (CDP `Performance.getMetrics`: Layout-, Stil-, Skript-, Taskzeit).
   Einzige Ausnahme: der Boss-Auftritt (~4,5 s, vor der ersten Karte, Tipp
   überspringt). Was sonst zum Rundenstart erscheint (Abhebe-Einblendung,
   Rundenspruch), wartet auf ihn. Effekte am Tisch liegen unter jedem Dialog
   (`--z-table-fx`), nie wackelt der ganze Tisch.
   **Keine Riesen-Ebenen:** was sich bewegt, ist höchstens so groß wie die Bildschirmdiagonale, nie eine Ebene
   pro Teil (Fläche per CDP `LayerTree` messen): 9 Ringe bis 250vmax = ~800 MB bei dpr 3, iOS beendete die Seite (Vorspann lief neu).
   Neue CSS-Klasse: vorher `grep` in `style.css` (ein `.ssName` traf den Vorspann: Text unsichtbar).
   **Inhalt in Blättern (Overlays) nutzt die Blatt-Farben**, nie eine eigene
   dunkle Fläche (einmal so gebaut: passte zu keinem Theme). Zahlen, die über
   den Tisch fliegen, stehen auf eigener Plakette, nie Text auf Text.
3. **Zweisprachig:** jeder sichtbare Text braucht einen Eintrag — HTML →
   `I18N_STATIC`, JS → `L(de, en)`, Server-Texte → `I18N_SERVER_PATTERNS`
   (Regex). Vertragstests prüfen das.
4. **Sessions überleben Neustarts** (`GameManager.serialize/deserialize`):
   Transientes (Timer, Sets, Hooks) in die Skip-Liste UND in `deserialize`
   neu anlegen (`Set` → `{}` = Crash). Snapshot minütlich bei Änderung + bei
   SIGTERM, >30 min alt wird verworfen. Timer im GameManager immer `unref()`.
5. **Exceptions töten nie den Prozess:** Server-/Client-WS-Handler und
   Konto-API mit try/catch; `localStorage` nur über `storageGet/Set/Remove`.

## Architektur

- `server.js` — HTTP (statisch, `/statusz`, `/healthz`, `/changelogz`,
  `/api/*`, `/verify`, `/admin`) + WebSocket, ein `GameManager` pro Session.
- `game/` — Logik ohne I/O: `Rules.js` (Melds, Ring-Folgen K-A-2, max 13),
  `ScoreBoard.js`, `GameManager.js` (Zustand, Bots, Snapshot), `Bot.js`
  (easy/medium/hard/zen), Postgres-Stores, `PgAccountStore.js` (Konten).
  In `data/` liegen nur noch Laufzeitdaten (Snapshot, Monitor, Zug-Log, crash.log).
  - **Schema-Änderungen nur als neue Datei in `migrations/`** (`NNN_name.sql`,
    nur vorwärts, gemergte Dateien nie ändern; `Migrations.js`, Doku
    `docs/developer/migrations.md`). Start ohne Sperre, wenn aktuell: DDL bei
    jedem Start blockierte laufende Transaktionen (v2.102.1).
    Neue Tabellen/Spalten nach `docs/developer/schema.md` (TIMESTAMPTZ `*_at`, DATE `*_day`, keine Epoch-Zahlen).
  - `Mailer.js`: eigener SMTP-Client, Log-Fallback; Header RFC 2047, Body
    Quoted-Printable — nie rohes UTF-8 in Kopfzeilen.
  - Neues Abzeichen = ID in `Badges.js`, Text in `badgeMeta` (DE/EN samt „how“), Eintrag in
    `BADGE_FAMILIES`/`BADGE_SINGLES` des Clients, danach `npm run docs:gen` (sonst `docs:check` rot).
    Boss-Abzeichen: `bossBadges` (Sieg, 3 Sterne, alle Bosse eines Monats).
  - `Badges.js` (Familien in `BADGE_FAMILIES`, Fakten aus `finishRound`),
    `Progression.js` (XP, Tagesaufgaben, Serie mit Joker-Tag; XP-Regeln
    spiegelt `XP_RULES` im Client, Vertragstest). UI: Stufe + Serie am
    Identitäts-Chip/Fortschritts-Blatt; Rätsel, Challenge, Kartenhaus und
    Tagesziele mit Status im Bereich „Aufgaben“.
  - Rundenwette: Tipp liegt am Sitz (`bet`, `betClosed`); `publicState` trägt nie den Tipp eines anderen Sitzes
    vor `roundEnd` (`test/round-bet.test.js`), Auflösung in `finishRound`, Treffer zahlen über `xpForGame`.
  - `GameDay.js`: EINZIGE Definition von „heute“ (Mitternacht Europe/Berlin,
    Rechnen nur auf Datums-Strings, nie 24-h-Schritte).
  - `DailyPuzzle.js`: Ergebnisobjekt ohne `type`-Feld (wird in WS gespreadet).
    Arten im Wochentakt (meld/turn/out); Tage vor `ROTATION_START` bleiben,
    wie sie ausgespielt wurden (Archiv per `date`, ohne EP).
  - Kartenhaus-Blätter ab 2027-01 baut der Server selbst (`TowerMonths.js`, Worker; Tabelle `tower_floors`):
    EINE Regel/Generator (`TowerRule.js`/`TowerGen.js`) für Server und Skript;
    nie ein unbewiesenes Blatt ausliefern (Zen-Beweis Pflicht).
  - `BossFight.js`: Boss-Etagen 10/15/20 als Duell in Lebenspunkten, reine Schadensregeln (Kartenregeln
    unverändert); ab `BotTower.BOSS_FROM` (2026-12, Konstante: auch Worker sehen sie). Etagen eines laufenden Monats nie
    umstellen (Sterne). Zahlen nur aus Simulation ändern. Doku `docs/developer/boss-fight.md`.
    Am Tisch: `public/boss-fight.js` zeichnet nur `state.bossFight` (Feld statt Gegner-Chips, Leben statt
    Punkte, Auftritt, Treffer) und entscheidet keine Regel; Gründe eines Treffers kommen im Event mit, nie
    raten. Jeder Chip erklärt sich per Tipp. Boss-Namen ohne Artikel; der Sitz trägt den Boss-Namen.
    „Boss-Effekte“ in den Optionen schaltet Auftritt und Treffer ab.
  - Spielversuche nur über `PlayEvents.js` (`play_attempts`, Admin „Festhänger“;
    Kartenhaus, Rätsel über `PuzzleAttempts.js`, Tutorial): eine Zeile pro Versuch
    (`attempt_id`), 90 Tage, ohne await; Konto löschen löscht mit. Tutorial-Lektion
    neu/weg/umsortiert → `TutorialSteps.js` und `TUTORIAL_VERSION` (Vertragstest).
  - `StammtischStore.js`: Gruppen-Tische `ST…`, per Code abgeschottet (auch
    im Public-Mode aktiv). Codes nie in die Partien-Historie (per Name
    abrufbar), dort nur ein Flag. `Emotes.js`: EINZIGE Emote-Whitelist (Vertragstest).
  - `Pets.js`: EINZIGE Haustier-Liste (ab Stufe, wie `Celebrations.js`); die Wahl liegt am Profil (nur mit Konto),
    der Sitz trägt nur die ID. `public/pet.js` zeichnet und bestimmt Stimmung und Pose aus dem State (Orte, keine
    Zähler): in Ruhe und im Schlaf LIEGT das Tier, sonst sitzt es. Gezeichnet wird vorerst NUR das eigene (Tiere an
    Gegner-Chips waren zu viel), und es liegt NIE auf etwas: rechts neben dem Ablagestapel, sonst unter den Stapeln
    (Seitenspalte), sonst neben dem Einklapp-Knopf, sonst gar nicht. `ui-shots --scenes pets` misst das.
    Tipp/Wisch = Streicheln: setzt nur die Klasse `petPetted` (kein Neuzeichnen, kein Layout), nie ein Toast.
  - `BotQuips.js`: EINZIGE Liste der Bot-Spruch-Anlässe; nur die ID geht über
    die Leitung, Texte DE/EN im Client (Vertragstest).
  - `Teams.js`: „2 gegen 2“, Teams über Kreuz per Sitz-Parität; Partie-Akte mit
    `winnerId: null` + `winnerIds` → Sieg nur über `isRecordWinner` prüfen. Nie
    Solo-Modi. Am Stammtisch zählt eine Teampartie als gespielt, nie als Sieg,
    Direktvergleich oder Serienspiel. Doku `docs/developer/team-mode.md`.
  - Tages-Challenge: EIN Versuch pro Name und Tag, begonnen = verbraucht
    (`ChallengeStore.beginAttempt`, atomar per Primärschlüssel in Postgres —
    vor dem Spielstart awaiten), keine Revanche; Bots immer Heuristik-Mittel.
  - `Passkeys.js`: WebAuthn; aus ohne Library oder https-`PIKDAME_BASE_URL`.
    RP-ID = deren Hostname (Domainwechsel killt alle Passkeys; Rückweg:
    Anmelde-Link). `user.name` = E-Mail, `displayName` = Spielername (sonst
    fehlt die Adresse im Passwort-Manager); Signal API zieht alte nach.
    Registrierung E-Mail-zuerst: Mail mit 6-stelligem Code (15 min,
    5 Versuche, SHA-256) + Link, beides bestätigt UND meldet an, danach
    Passkey ODER Passwort. Konten dürfen passwortlos sein (`salt = ''`), der
    letzte Anmeldeweg ist nie löschbar.
  - Admin = Kontorolle aus `PIKDAME_ADMINS`/CLI (`scripts/admin-role.js`) +
    Passkey-Step-up (sonst Passwort), eigene Cookie-Sitzung; nie per UI/WS
    vergebbar, Rolle bei jeder Anfrage neu geprüft (`AdminAccess.js`, `AdminStore.js`).
- `public/` — Vanilla-JS-Client, `i18n.js`, PWA. Studio-Vorspann ab dem
  ersten Bild per CSS sichtbar, Kopf-Skript entscheidet, CSS-Notbremse nach 9 s.
  Tischlicht nach Tageszeit: `table-light.js` schreibt nur `--tod-*`, Farben im
  CSS-Abschnitt TABLE LIGHT aus dem Filz des Themes; Mittag = Bestand, kein Text
  unter seinen Mittags-Tiefstwert (`test/table-light-css.test.js`).
  Zuglicht: `turn-light.js` plant den Lichtschein aus den echten Sitz-Boxen (auf dem Filz vor dem Platz
  am Zug, nie unter Kopfzeile, Chips oder Hand); Farbe und Stärke je Theme im CSS-Abschnitt TURN LIGHT,
  am Kontrastbudget gemessen (`test/turn-light.test.js`). Ein Tischmotiv spart er aus: die Maske
  wiederholt die Box von `#table[data-mark]::before` - beide Regeln gemeinsam ändern. Er liegt ÜBER
  Maserung und Motiv (beide `z-index: -2`): darunter rasterte jedes Gleiten die Maserung neu (gemessen
  mit `ui-shots --scenes turns --perf`). Was unter Tischinhalt gleitet, vor dem PR so messen.
  Debug-Ansicht: Zahlen, Seiten und Bericht in `debug-view.js` (ohne DOM); `window.pikdameDebug.report()`
  liefert ihn auch bei ausgeschalteter Ansicht (ui-shots `--report`). Nie Token, Spieler-ID oder
  Stammtisch-Code im Bericht (Test). Doku `docs/developer/debug-view.md`.
- `landing/` (pikdame.online), `terraform/` (Hetzner), `docker/`, `k8s/`.
- `mcp/` — MCP-Server: LLM sitzt als normaler WS-Spieler am Tisch (eigenes
  Paket mit MCP-SDK, nicht im Image). Legale Züge prüft ein Schatten-
  `GameManager` aus der Sitz-Sicht (`LegalActions.js`) — kein Regel-Zweitcode.

### Bot-KI
- Heuristik (`Bot.js`): Kartenzählung (Schwer/Zen), Damen-Disziplin (nur easy
  wirft ♠Q sorglos), Zieh-Guards, Zähl-Endspiel, Joker-Tausch nie mit letzter Karte.
- **Regel geändert → Bot-Annahmen prüfen** (auch Kommentare): ein Abwurf-Filter
  für die alte Aufnahme-Regel kostete ~20 Pp Siegquote, bis 2.61 unentdeckt.
- Untersucht, NICHT produktiv (getestete Infrastruktur per Flag):
  `MonteCarlo.js` (Null-Effekt), `Rollout.js` (~+2 Pkt/0,8σ, nicht signifikant).
- **ONNX-Netz ist im Image Standard** (`PIKDAME_ONNX=1`, `=0` = Heuristik);
  `onnxruntime-node` nur im Dockerfile, ohne Runtime → Heuristik; jeder Fehler
  fällt auf die Heuristik zurück.
  - `StateEncoder.js`: EINZIGE Kodierung für Training UND Laufzeit, 54 Aktionen;
    v1 = 377 Obs (ausgeliefertes Modell), v2 = v1 unverändert + 8 Team-Merkmale
    (385, im Normalspiel 0). `OnnxPolicy` wählt die Version an der Eingabegröße;
    nur v2 spielt „2 gegen 2“. Neues Merkmal = neue Version, nie eine alte ändern.
  - **Leiter:** Leicht < Mittel < Schwer (Heuristik) < Zen (Netz; ohne Netz =
    Schwer). Jede Stufe muss die darunter signifikant schlagen:
    `node scripts/sim-bots.js --ladder` mit aktivem ONNX (Prod-Standard);
    `onnxruntime-node` dafür außerhalb des Repos installieren
    (`--ignore-scripts`, `NODE_PATH`), sonst schaltet Auto-Modus es in `npm test` ein.
    Neue Tische starten auf Mittel, die Challenge spielt Mittel.
  - `OnnxPolicy.js` lädt nur `models/pikdame-zen.onnx`. Training in `python/`
    (MaskablePPO), Bridge `scripts/rl-env-server.js`, Doku
    `docs/developer/rl-setup.md`. Modelle werden committet, `.zip` nicht;
    v2-Läufe landen in `models/candidates/` (ignoriert), ausgeliefert erst nach
    der Abnahme (Leiter + `--team-ladder`, rl-setup 4a).
  - Steuer-Seams `cp.forcedDrawSource`, `cp.externalDiscard`, `_noMcts`:
    wählen nur LEGALE Aktionen, wirken nur in `runBotTurn`, nie per
    Client-Nachricht oder Snapshot setzbar (`_sanitizeControlFields`,
    `serialize` strippt sie; Tests decken beide Wege ab).

## Spielregeln-Essenz (engine-verifiziert)

110 Karten (2 Decks + 6 Joker), 15 Handkarten, 2–4 Spieler, Bots füllen auf.
Eigene Auslagen pro Spieler (Anlegen/Joker-Tausch nur dort). Folgen im Ring
(K-A-2), max 13. Zwei-Phasen-Ablage (oberste Karte sofort legen, dann Rest).
Zweiter Satz gleichen Werts wird in den eigenen gemergt (Joker → freie Farbe);
>8 Karten → liegt separat, nie ein Fehler (sonst Deadlock).
**Ausmachen nur per Abwurf der letzten Karte** (verdeckt, nicht aufnehmbar;
auch kein Joker-Tausch mit der letzten Handkarte — `swapJoker` verweigert ihn). Getauschter Joker zählt +20
in der Auslage. „Hand aus“ verdoppelt NUR mit Hausregel `handAusDoubles`
(Standard aus; Anzeige/Protokoll dürfen sonst keine Verdopplung behaupten).
**Leerer Ziehstapel: nichts nachlegen, Ablage nie mischen** — wer die oberste
Ablagekarte nicht nehmen kann, beendet die Runde (kein Sieger-Bonus).
160 Züge ohne Auslage → Unentschieden. **Ablagekarte nicht nehmbar, wenn das
Pflicht-Legen die Hand restlos verbraucht** (Ausnahmen: Reststapel folgt,
Kombination verschont eine Karte); Anlegbarkeit berechtigt nie zur Aufnahme
(`canUseDiscardTop`). Bots werfen nie
Joker ab (außer als letzte Karte). Punkte: 2–9=5, 10/B/D/K=10, Ass/Joker=20,
♠Q=100. Ende ab 1000 (Hausregel „streng“: >1000). `gameOverInfo` trägt
`totalTurns`/`totalRounds` (aus `gameTurnCount`). „2 gegen 2“: Regeln am Tisch
unverändert, jeder Sitz gewertet wie sonst, die Teamsumme entscheidet; Ziel
2000 (`TEAM_GAME_END_THRESHOLD`, nie als Literal).

**Bot-Messdisziplin:** Winrate nie aus einem kleinen Lauf; `node
scripts/sim-bots.js` mit Mittel ± Standardfehler über viele Batches. Null-/
Negativ-Effekt → nicht ausliefern, als „investigated, not shipped“ notieren.

## Workflow

1. Branch von **aktuellem `origin/main`** → bauen → `npm test` (== CI).
   Ablauf Schritt für Schritt: Skill `steward`; Browser-Check, Layout-Audit
   und PR-Screenshots: Skill `ui-shots` (eigener Temp-Datenordner);
   Design-Review nach unseren Regeln: Skill `ui-review`.
   **Sub-Agenten:** Konzept, Design-Review, Auftrags-Prompt und jede
   Design-Arbeit (sichtbare UI, auch die Umsetzung) mit Opus auf maximalem
   Aufwand (**bis 30.11.2026: Fable 5.2 auf hohem Aufwand**, ab 01.12. Zeile
   entfernen); reine Umsetzung ohne Design auf mittlerem (kleine, abgegrenzte
   Aufträge: Sonnet mittel; Kosten).
2. **Changelog-Fragment, wenn sich das Spiel ändert** (`public/`, `server.js`,
   `game/`, `models/`, `docker/`, Abhängigkeiten im Image): neue Datei
   `changes/<thema>.md`, Format in `changes/README.md`. Version und
   `CHANGELOG.md` schreibt NUR der Release-PR (`release/next`, automatisch);
   CI `changelog-fragment` prüft beides. Nur Doku, Skills, Tests oder CI:
   kein Fragment. Hat sich main bewegt: erst mergen, dann pushen.
3. Push → PR → CI → Squash-Merge (macht der Nutzer) → Branch löschen.
   Release-PR, Tag, Release und GHCR-Image erzeugen die Workflows (Release erst nach grünem CI auf main; der Release-PR und sein Merge-Commit (nach grünem CI des Vorgängers) überspringen schwere Jobs, `scope`) — nichts
   manuell. Abhängige Arbeit als Stack (Basis = Branch des Vorgängers),
   unabhängige PRs nie stapeln. Vor dem Merge muss der Branch auf main-Stand
   sein: ohne Konflikt per „Update branch“ (`update_pull_request_branch`).
4. **Branch-Hygiene:**
   - Vor jedem Push `gh pr view <nr> --json state`: Ist der PR schon gemergt,
     kommt der Folge-Commit auf einen NEUEN Branch von main.
   - `git log --oneline origin/main..HEAD` muss genau die eigene Arbeit zeigen.
   - Push-Ausgabe nie filtern, nie `||`-Ketten; danach prüfen:
     `git ls-remote origin <branch>` == `git rev-parse HEAD`.
   - **Nur eigene Dateien stagen, nie `git add -A`:** Trainingsläufe des
     Nutzers schreiben in `data/`, `models/`, `python/`.
   - Commits/cherry-picks/Merges immer mit `-c user.email=… -c user.name=…`
     (ein konfliktfreier `git merge` committet sofort).
5. Vor Commits `rm -f data/*.json data/crash.log`. Secrets nie
   ins Repo (nur `*.example`; `npm run secrets:check`, CI `secret-scan`).
   Gepushtes Secret zuerst ROTIEREN, dann entfernen.
6. PR-Screenshots nur, wenn die Änderung sichtbar ist (Branch `pr-screenshots`).
7. WS-Nachrichten VOR dem Session-Beitritt (Profile, Rätsel, Stammtisch)
   stehen vor der Session-Sperre und tragen `msg.name`. Stammtisch-Codes löst
   `joinSession` auf; Platz-Rückgabe per Name nur für GETRENNTE Sitze.
8. **Dependabot** (montags): `dependabot-auto.yml` legt `changes/deps-<nr>.md`
   an und mergt Minor/Patch automatisch; **Majors nie automatisch**. Läuft über
   ein GitHub-App-Token (`DEPS_BOT_APP_ID`/`DEPS_BOT_PRIVATE_KEY` im
   **Dependabot**-Speicher; `release-pr.yml` braucht sie zusätzlich als
   Actions-Secrets), weil `GITHUB_TOKEN`-Pushes keine CI/Release auslösen.
   main braucht Pflicht-Checks, keine Pflicht-Reviews. `dependency-check` prüft nur
   `npm audit` (hoch+); veraltete Pakete machen nichts rot, Dependabot bringt sie gruppiert.
8b. **Workflows:** Actions nur per Commit-SHA mit Versions-Kommentar (`@<sha> # v1.2.3`,
   Dependabot pflegt beides), jeder Job mit `timeout-minutes` (Vertragstest).
   Neuer CI-Job → in `needs` von `ci-ok` (einziger Pflicht-Check, Vertragstest). Beta rollt nur
   PRs mit Label `beta` aus.
9. **Compose:** alle drei Dateien in `docker/` (yml, ghcr.yml, prod.yml)
   synchron; OWASP-Härtung (cap_drop ALL, read_only, AppArmor, pids_limit)
   ist Pflicht (`docker-smoke` fährt sie hoch). Neue Schreibpfade nur nach
   `data/` oder `/tmp`.

## Tests

- **`npm test` ist parallelisierbar** (mehrere Worktrees gleichzeitig, kein Lock nötig): Test-Server nur über `freePort()` aus `test/helpers/free-port.js` (nie feste Ports) und `mkdtempSync`-Verzeichnisse; `--test-timeout=120000` lässt Hänger schnell scheitern.
- **Eigene Server nie auf `data/`:** immer `PIKDAME_DATA_DIR=<temp>` (Skill
  `ui-shots` macht das). Nach Gebrauch stoppen und
  auf das Ende warten (SIGTERM schreibt noch den Snapshot); vor `npm test`
  `pgrep -af "node server.js"`. Unbekannte Stammtisch-/Spiel-Codes zählen als
  Fehlversuch und sperren nach einigen die IP (sieht aus wie Drosseln) →
  Mocks beantworten `getStammtisch` selbst; gesperrt = Server neu starten.
- **Server-Log in Tests:** stdout kommt nach der HTTP-Antwort an. Trefferzahl
  vor der Anfrage merken, auf eine NEUE Zeile warten (`lastFromLog(re, after)`).
- **Fire-and-forget-Writes** (Admin-Audit, PlayEvents) landen nach der Antwort:
  im Test auf die Zeile warten (`waitFor`), nie sofort zählen. Timer-Callbacks
  nie per `Date.now()` nachprüfen, sie feuern bis ~1 ms früher (#529).
- **WS-Antworten in Tests:** verschiedene Anfragen antworten in beliebiger
  Reihenfolge (eigene DB-Abfragen) → auf jeden Typ warten, nie auf eine Folge (lokal grün, CI rot).
- **Sim-/Seed-Skripte: Logging aus** (`PIKDAME_LOG_GAMES=0` im Skript selbst),
  sonst füllt `data/human-moves.jsonl` die Platte (ein Seed-Lauf: 22 GB).
  Einzelne Testdateien nur mit `node --test --require ./test/helpers/setup.js`
  (wie `npm test`), sonst schreiben sie ebenfalls nach `data/`.
  Wer Züge selbst treibt, schaltet den Bot-Timer ab (`g.maybeRunBotTurn = () => {}`):
  er spielt sonst bei langsamer Netz-Antwort (> ~1 s) einen Zug mit (Beweise divergierten).
- jsdom-Tests mit mehreren Fenstern: jedes in eigener `const` schließen (`t.after`); ein
  wiederverwendetes `let c` schließt nur das letzte, die Datei hängt bis zum Timeout.
- Engine: E2E-Botspiele über alle 4 Stufen (Deadlocks, kein Joker-Abwurf,
  kein Doppel-Satz).
- **Kartenerhaltung** (`test/card-conservation.test.js`): nach JEDEM Zug exakt
  das 110-Karten-Deck. Planungs-/Suchfunktionen arbeiten auf Kopien (eine
  Bot-Planung schrieb einmal in echte Auslagen → doppelte Pik Damen).
- Tests auf zufällig gegebenen Partien nie an „die erste Runde“ binden: Sie kann
  nach wenigen Zügen enden (~1,5 %) — über Rundengrenzen weiterspielen.
- Client-Heuristiken gegen die Server-Wahrheit fuzzen: keine falschen Positiven.
  Ein Bot-Zug kommt als EIN State (Broadcast pro Tick gebündelt): Diffs zweier
  States aus Orten ableiten, nie aus Zählern (Pik-Dame-Momente, Gegnerzüge und eigene Auslage in
  `table-moves.js`, Engine-Fuzz). Gesammelte States sofort serialisieren wie die
  Leitung: `publicState()` teilt Live-Arrays (`tableMelds`), sonst ändern sie sich nachträglich.
- Snapshot-Änderungen: Roundtrip `JSON.stringify/parse` + Restore.
- `.canScroll*`-Klassen: wer sie gestaltet, setzt sie auch (Vertragstest;
  am iPhone die einzige Scroll-Andeutung).
- **Postgres in Tests:** `PIKDAME_TEST_PG_URL` ist Pflicht; jeder Server und
  Store bekommt `testDatabaseUrl()` (`test/helpers/test-db.js`, eigenes Schema).
  Lokale Datenbank aufsetzen: Skill `steward`. CI/Prod: PostgreSQL 18, lokal
  oft älter — Katalog-Asserts auf `pg_constraint` nach `contype` filtern
  (18 führt NOT NULL als benannte Constraints; einmal rot gepusht).
  Viele Schemas/Tabellen nie in EINER Transaktion droppen (Mehrfach-Statement = eine Transaktion):
  Sperren je Objekt füllen die geteilte Lock-Tabelle, parallele Testdateien scheitern mit „out of shared memory“.
- RL: `OBS_SIZE_V1`/`OBS_SIZE_V2`/`ACTION_SIZE` sind Verträge —
  `test/state-encoder.test.js` (samt eingefrorener v1-Kodierung) UND
  `scripts/rl-env-server.js` (`CONTRACT`) prüfen.
- **UI im Browser prüfen**, nicht nur `npm test`: alle drei Layouts.
  Ein 2x-Desktop-Shot braucht ~1,6 s: Timer der Seite laufen dabei ab (ein
  Auftritt war weg) → für solche Momente Hoch-/Querformat oder einfrieren.
  Animationen sind im Standbild nicht geprüft; das dem Nutzer so sagen. Headless
  Chromium mit normalem User-Agent (sonst Crawler-Erkennung, kein WebSocket).
  Passkeys mit dem virtuellen CDP-Authenticator. jsdom lädt kein
  `style.css`: CSS nie per `getComputedStyle` testen, sondern per
  Quelltext-Vertrag und `ui-shots --measure` (Flächen vorher/nachher).
