# Overview

## The game

Pik Dame is the German family variant of **Rommé**. Everyone gets 15 cards from
a 110-card deck (two standard decks plus jokers) and tries to get rid of them by
laying out **sets** (same rank) and **runs** (same suit, consecutive). The round
ends when someone goes out; play continues over several rounds until a player
crosses 1000 points. If two or more players are level at the top, another
round is played - with everyone - until one of them is ahead alone.

What gives the game its name — and its bite — is the **Queen of Spades**: she is
worth **100 points**. Laid out on the table she is a fortune; caught in your hand
at the end of a round she costs you 100. Much of the tactics revolve around her.

For the exact numbers the engine plays with, see {doc}`developer/game-constants`.

### At the table

A table has 2 to 4 seats; in the lobby every free seat already shows a bot, so
the order can be dragged into shape before the game starts and the star picks
the first dealer. A friend who joins by code or link takes the bot seat that is
**farthest from the other humans** around the table, never the one right behind
the host: two people at four seats sit human, bot, human, bot, at three seats
human, bot, human. The organizer can still move everyone afterwards.

The bots come in four levels, each measurably stronger than the one below:
Leicht, Mittel, Schwer (counts cards) and Zen (a trained network where the
server has it, otherwise as strong as Schwer). New tables start on Mittel.
"Bot-Stärke" in the lobby sets every bot at once; a single bot is changed by
tapping its level. Details and measurements: {doc}`developer/bots`.

### A round starts

The dealer rotates each round; a rematch (and the next evening at a
Stammtisch) starts with the last game's winner as dealer. Before dealing, the player to the dealer's
right **cuts the deck** — picking the spot themselves. **Dealing starts at
the cut spot;** the lifted packet then returns to the draw pile, so no card
ever leaves the game and the opening draw pile has a constant size. Nothing
is ever refilled once play begins: when the draw pile runs dry, a player who
cannot pick up the discard top ends the round (normal scoring, no winner
bonus; the discard pile is never reshuffled). If the Queen of Spades or jokers sit at
the cut, the cutter keeps them (**lucky cut**, announced to the whole table)
and looks at the next card, until an ordinary card ends the run — that card
is shown to the cutter only and stays in play as the first card dealt. Dealing skips the cutter accordingly, so everyone starts with exactly
15 cards. (Bots and the daily challenge cut automatically — the challenge
must stay deterministic so the whole world plays the identical deck.)

**Round bet.** Before their first move of a round, human players may guess on a card at the
table who will be caught with the Queen of Spades: each other seat, themselves, or nobody. The
guess stays secret during the round; the round sheet and the game-over sheet then show who bet
on whom. Every hit pays 10 XP with the match. There is no bet in "2 vs 2", the Kartenhaus, the
daily challenge or the tutorial, and bots do not bet.

### A turn

1. **Draw** — either the top card of the face-down pile, or the discard pile. The
   discard may only be taken if its top card *immediately* forms a new
   combination with your hand — and that card must then be laid this turn.
   It is refused when melding it would use up your entire hand, because a card
   must always remain for the discard (see step 3).
2. **Meld** (optional) — lay out new sets/runs, add cards to your own melds, or
   swap a joker on the table for the card it represents.
3. **Discard** exactly one card. To go out you must still have a card left to
   discard; the final one is placed face down.

### Every day

Everything daily is seeded from the game date (the day flips at midnight German
time), so the whole world plays the same thing and can talk about it:

- **Daily challenge** — one game on the same deck against the same three Mittel
  bots. Only the first started game of the day counts for the leaderboard.
- **Daily puzzle** — one hand, one question, the rules engine grades the answer.
  The kind rotates by weekday, easier early in the week: *Beste Auslage*
  (Monday, Thursday: the most valuable single meld), *Ausmachen* (Tuesday,
  Friday, Sunday: lay out every card but the one you discard) and *Bester Zug*
  (Wednesday, Saturday: as many points as possible in one turn, several melds
  allowed, one card stays for the discard). Solving pays 30 experience once a
  day; signed in, it also counts for the account and its season, without
  counting as a game. Stars grade how directly: 3 for a solve on the first check, 2 on the
  second (*Beste Auslage*) or by the third (the other kinds), 1 after that; a
  shown solution earns none. Three stars on consecutive days build a perfect
  run, and 10/30/100 perfect solves are a badge family. The arrows browse
  every earlier puzzle as practice, without experience and without storing
  anything; they show the stars earned on the day itself.
- **Sharing** — after the challenge and the puzzle, "Ergebnis teilen" hands a
  short text to the phone's share sheet (or the clipboard), e.g.
  "Platz 3 von 12 · 1120 Punkte · ♠Q nie erwischt" or "Gelöst im 2. Versuch 🟥🟩 ★★☆".

### Kartenhaus (monthly house of cards)

A house of 20 floors against the bots, rebuilt every month (Europe/Berlin
month, `game/GameDay.js`); `game/BotTower.js` is the only definition of
floors, modifiers, stars and months. Each floor is one round on its own seeded
deal (deck and cut) against fixed bots. Floors 1-10 are the old bot tower's
ladder, from two Leicht bots up to three Zen bots with a 100-point head start.
Floors 11-20 play two Zen bots and a Schwer bot (11-14) or three Zen bots
(15-20) with 0-60 points head start plus modifiers against the human seat,
enforced by `GameManager`. The modifiers carry most of the difficulty; the
head starts were measured with Schwer (10 % random moves) over 300 random
deals per floor (`TOWER_STAGES` in `game/BotTower.js`):

- `queen`: a Queen of Spades is swapped into the hand (1:1 with the hand's
  last plain card, so the 110-card deck stays complete and every try deals the
  same). It risks -100 on the hand but pays +100 when melded, so it comes with
  a bigger head start. Players see it as a risk ("Risiko"), the other two as
  handicaps ("Erschwernis"); the wording lives only in `TOWER_MODS` /
  `TOWER_MOD_RULES` in `public/client.js`.
- `noDiscard`: the human never takes the discard pile (`canTakeDiscardTop`
  says no, the table shows the pile blocked); an empty stock with an untakeable
  pile ends the round as usual. The bots play by the normal rules; their
  discard safety still assumes the human could take the pile, which only makes
  them a little more careful (the deals are calibrated with exactly that).
- `goOut`: stars only when you go out yourself.

One star for more points than every bot plus the head start, two for at least
100 points ahead, three for that and going out yourself: at most 60 stars a
month. One star unlocks the next floor (floor 11 after floor 10, within the
month); tries are unlimited and the best per floor counts (name-based, like the
badges). The first star of a floor pays 10 experience once per month; a
crowned month (all 20 floors with a star) pays 50 once. With an account both
go into its lifetime and season XP without counting as a game; tower rounds
count for no match statistics. Badges: 3/6/10 floors and 30 stars in the best
month, and 1/3/12 crowned months (Lehrling, Polier, Baumeister).

**The sheet** (`renderTower` in `public/client.js`) is also the floor picker:
every starred floor stands as its floor card from the table, two leaning
together as a tent (4-3-2-1 tents, the Queen of Spades on top once crowned);
the next floor is a dashed card, a closed one a hatched outline with an
hourglass or a lock. The first visit of a new month collects the old house
once per device (`pikdame_tower_seen`); a tap skips it, and without motion a
note says where the old month went.

**The deals.** A floor is deterministic per deal and line of play: Zen and
Schwer play no dice, and the easy bots on floors 1-2 draw their randomness from
the deal (`GameManager._botRandom`, Kartenhaus only). So one game is a proof.
The ONE rule (`game/TowerRule.js`) and generator (`game/TowerGen.js`, playing
through `game/TowerPlay.js`) take a deal only when Zen in the human seat earns a
star on it undisturbed; Schwer's game is recorded too where it wins. Floors
1-10 also need Schwer's star under a margin cap (tight floors). From December
2026 (`LOW_GATE_FROM`) floors 1-9 also need slip rates over 100 games: Schwer
with 10 % random moves inside `lowHardMin`-`lowHardMax` (85-100 % on floor 1
falling to 60-80 % on floor 9; no ceiling on floors 1-2 with their easy bots, so
the floors still get harder), Mittel at least `lowMediumMin` (60 % falling to 40 %). One undisturbed win had let through
deals with a single winning line: December's first floor 8 gave Schwer with 10 %
random moves 52 %, with 25 % only 22 %. Floors 11-20
need a solid player to win: Schwer with 10 % random moves earns a star in at
least `hardMin` of 100 games, 50 % on floor 11 falling to 30 % on floor 20, so
the floors still get harder. Mittel with 10 % random moves earns one at a rate
between `mediumMin` and `mediumMax`: 40-80 % on floor 11 falling to 10-50 % on
floor 20, so an average player climbs a few floors and the top asks for skill.
The gated deals' medium rates split into about 0-20 % and 60-100 %, so the
earlier narrow band (±10 pp around a target, plus a staircase against the floor
below) mostly fell into the gap. Up to 20000 candidates per floor; when none
fits, the deal with Hard's gate whose medium rate is nearest the window is taken
(`relaxed`, 2000 candidates). Candidates come from the month
(`candidateSeed`: FNV-1a over month, floor, lane and index), so the same month
always gets the same deals.

- **Up to 2026-12:** a static list, `game/TowerSeeds.js`, with
  `test/fixtures/tower-proofs.json` (stars, margin and a move hash of every
  proof game). `test/tower-proofs.test.js` replays them (without onnxruntime
  only Schwer on the floors without a Zen bot, always including floors 1-2; all
  of them in the CI job `tower-proofs`). `scripts/tower-seeds.js --prove`
  refreshes the hashes after an intended bot change; `--rate N` measures
  Schwer's star rate per floor.
- **From 2027-01 the server builds every month itself** (`game/TowerMonths.js`):
  - From the 15th it builds the NEXT month in a `worker_threads` worker
    (`game/TowerWorker.js`): one worker, lowest priority for its thread and the
    one ONNX thread it starts, a yield between candidates, so live games keep
    their pace. Measured for 2027-01: 26 minutes, about 25 CPU minutes, about
    +75 MB RSS while it runs (a second V8 isolate and ONNX session), no change
    in event-loop delay or bot-turn time, also on a single core.
  - The table `tower_floors` (`game/TowerMonthStore.js`, one row per month and
    floor) holds the generator version and per floor the seed, Zen's proof
    `[stars, margin, hash]`, Schwer's where it won, the medium rate. A row is
    written after every finished floor, so a restart resumes there. A
    `data/tower-months.json` of an older version is imported once.
  - On start the Zen proofs of this and next month are replayed (seconds). A
    floor Zen no longer wins (bots or net changed) is picked again, plus the
    floor above if the staircase needs it; the rest stays (players have stars).
  - Emergency: this month incomplete (e.g. the 1st and nothing ready) is built
    right away with a smaller search; only the medium band may relax
    (`relaxed`), never Zen's proof. A floor without any proven deal stays
    locked, and the house says so (`towerInfo.closed`: `building` | `locked`).
    An unproven deal is never served (`BotTower.stageConfig` gives `seed: null`,
    `startTower` refuses).
  - Without onnxruntime nothing is built (Zen would play the heuristic: no
    proof); a warning is logged and whatever the table holds is used. Months do
    not cycle any more.
  - `PIKDAME_TOWER_GEN` (default `1`): `0` makes an instance read-only. It
    never builds; it re-reads the table on every hourly pass
    (a dedicated generator instance from the same image may write it) and
    replays the proofs on start, only logging a floor Zen no longer wins. The
    tests run with `0`.
  - Shutdown: the worker is asked to stop and ends between two games; ending
    it inside an ONNX run aborts the whole process (`Napi::Error`).
  - Several replicas: the deals depend only on the month and the bots, so every
    replica computes the same file; plain atomic writes are enough, no lock.

**The old bot tower is October 2026.** Its ten fixed deals are October's
floors 1-10, and a profile's pre-monthly `tower` stars count there
(`BotTower.monthBest` merges them on read, idempotent, nothing is rewritten):
whoever had floor 10 starred continues at floor 11. Those stars pay no XP
again; the 25 XP they paid back then stay, and badges are never taken away.
A tower snapshot from before the update (no `towerMonth`) plays and books as
October.

The way in is the "Aufgaben" box on the start screen (below the daily puzzle
and challenge, with this month's floor and stars) and the progress sheet. The
sheet draws the house as a pyramid of card tents (6-5-4-3-2 plus the apex);
tapping a floor shows its bots, head start, modifiers and best stars with the
play button. Earlier months stay as a read-only archive.

### Progress between matches

Three layers, all optional and all degrading quietly where they cannot work:

| | Where it lives | Works without an account |
| --- | --- | --- |
| **Daily tasks** | Three tasks seeded from the game date (the day flips at midnight German time) — identical for every player worldwide, like the daily challenge deck. Progress counts on the name-based profile. | yes |
| **Achievements** | 48 badges, shown as a cabinet in the statistics panel with locked entries and their progress ("Damenjägerin 4/10"). A new one announces itself the moment it is earned (a round's badges at the round end) with a card at the top edge, once per player, on whichever device sees it first. | yes |
| **Level & season ladder** | Experience per finished match, a level, and a monthly ladder — bound to the **account**, so it follows the player across devices. | no (needs a login) |

Experience is awarded for *finishing* a match, not only for winning: a base
amount for every completed game, a bonus for the win, and a slope from the
final score. A negative final total never costs experience.

Everything is computed from the finished game record in `game/Progression.js`
(pure functions, no I/O) — the engine has no progression hooks in the game
loop, so none of this can affect play. On a server in `PIKDAME_PUBLIC_MODE`
no profiles are stored, and the tasks and cabinet stay hidden accordingly.

## The software

| | |
| --- | --- |
| **Server** | Node.js, no framework. One WebSocket per player, the server is the single source of truth and validates every move. |
| **Client** | Plain HTML/CSS/JS — no build step, no framework, no bundler. |
| **Storage** | PostgreSQL (required) for accounts, the season ladder, player profiles (statistics, badges, daily tasks) and the daily challenge; JSON files on a volume for server statistics, game history and the running tables. |
| **Bots** | Four levels: three heuristic, Zen plays a trained ONNX policy where the runtime is installed. |
| **Deployment** | The app container plus PostgreSQL (required); in production behind Caddy (automatic TLS). |

### Design decisions worth knowing

**No framework, no build step.** The client is served as-is. This keeps the thing
debuggable years from now and makes the container tiny.

**The server never trusts the client.** Every move is validated server-side, and
a player's state never contains another player's hand. Client-supplied control
fields are stripped.

**Bot changes are measured, not guessed.** Any change to how bots *choose* moves
is A/B-tested in self-play (thousands of games, win rate ± standard error) before
it ships. Several plausible-sounding ideas were measured and *rejected* — see
{doc}`developer/bots`.

**Games survive deployments.** On shutdown every running table is snapshotted to
the data volume and restored on the next start; clients reconnect on their own.
A nightly auto-update therefore does not kill an evening's game.
