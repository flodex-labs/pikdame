# Round bet ("Rundenwette") - design

Status: approved and implemented, 2026-12-03 (branch `feat/round-bet`). Mockup: `D3-wette-*.png` (scratchpad, not in the repo).

## Intent

Give every round a small, shared family moment without touching the rules: before a round
gets going, each human quietly guesses who will be caught with the Queen of Spades. At the
round end everybody sees who bet on whom ("You bet on me?"). A correct guess pays
experience, never points.

## Goals

- One guess per human per round: a seat (oneself included) or "nobody".
- The game never waits for it (CLAUDE.md 2c). No modal, no timer, no pause.
- Secret during the round, revealed to the whole table on the round sheet.
- 10 XP per correct guess, paid with the match like all match XP.

## Non-goals

- Bots do not bet.
- No bet in "2 gegen 2", Kartenhaus (boss floors included), daily challenge, tutorial.
- No points, no badge, no statistics, no Stammtisch record entry (may come later).
- No new table, no migration.

## Anti-goals

- A guess that leaks before the round end (even in a WS frame or the snapshot of another seat).
- Anything that delays the first card or blocks the first move.
- An idle animation or timer (battery).

## Rules

- **Window:** opens when the round is dealt, closes for a player with that player's own
  first action of the round (draw or pile take). The server refuses a bet after that.
  Within the window the guess may be changed.
- **Choices:** any seat id at the table, or `nobody`.
- **Caught:** a player holding at least one Queen of Spades when the round ends (there are
  two in the deck). A seat guess is right when that seat is caught; `nobody` is right when
  no seat is caught. Every way a round ends resolves the same way (going out, empty draw
  pile, stalemate).
- **Enabled when:** no `teamMode`, no `towerStage`, no `challengeDate`, no `tutorialMode`.
  Normal tables and the Stammtisch, also alone against bots.
- **XP:** `XP_BET_HIT = 10` per hit. Hits are counted per player in the game record;
  `xpForGame` adds them. A forfeited or abandoned match pays nothing, as today.
  (My call: the welcome-back doubling applies to the whole match XP, bet hits included.)

## Approaches

1. **Bet in the game state, XP at match end (chosen).** The guess lives on the seat in
   `GameManager`, `finishRound` resolves it into the round result, hits go into the game
   record, `xpForGame` pays. Reuses the one existing payout path; no new table.
   Trade-off: an abandoned match pays nothing.
2. **XP right after each round.** A second payout path with a DB write per round. Pays for
   abandoned matches, but doubles the places where XP can go wrong. Rejected.
3. **Client only.** Cannot show other players' guesses and XP would be forgeable. Rejected.

## How (decided)

**Server / engine**
- Seat field for the current guess (name it `bet`, not `tip`: "Tipps" already means the
  play hints in the client). Serialized with the snapshot; cleared at round start.
- New in-session WS message `roundBet { target }`, validated (enabled, window open, target
  is a seat id or `nobody`), inside the existing try/catch.
- `publicState(forPlayerId)` carries only the viewer's own guess and whether the window is
  open. Other seats' guesses are never in a state before `roundEnd`.
- `finishRound` writes `bets` into the round result: per betting human the target and
  whether it hit. That part is public from `roundEnd` on.
- The game record counts hits per player; `Progression.xpForGame` adds `XP_BET_HIT` each.
  `XP_RULES` in the client mirrors it (contract test), then `npm run docs:gen`.

**Client**
- **Bet card:** in the empty meld area (`#melds`, where the "Noch keine Auslagen" hint
  sits), non-modal, as in the mockup: eyebrow, question, one chip per seat (avatar + name),
  "Ich", "Niemand", one line of small print. Tap targets >= `--tap-min`, sizes from the
  scale, sheet/table colours of the theme. Closes on a guess (stays as a one-line
  "Dein Tipp: X" that can be reopened until the window closes), on its close button, or
  with the first own move. If melds already lie on the table when it is my first turn, the
  card sits above them and scrolls with them.
- **Bot round line:** the round-start bot line waits until the bet card is closed
  (guess, close button or first move), so the two never overlap.
- **Round sheet:** each row of a betting human says whom they bet on, with a check or cross
  icon from the sprite (no emoji). My own row adds "+10 EP" on a hit. The game-over sheet
  shows the last round's bets the same way. A bet on the reader reads "tippte auf dich".
- **Option:** "Rundenwette" under "Optionen" -> "Spielhilfen", per device, default on. Off
  hides the card; other players' bets still show on the round sheet.
- All text through `L(de, en)` / `I18N_STATIC`.
- No animation of its own; nothing runs while idle.

## Tests

- Secrecy: for every state sent during a round, no other seat's guess appears (fuzzed over
  engine games, serialized like the wire).
- Window: refused after the first own draw; refused when disabled (team, tower, challenge,
  tutorial); invalid targets refused.
- Resolution: seat hit, seat miss, `nobody` hit and miss, two queens in two hands,
  stalemate round.
- Snapshot roundtrip (`JSON.stringify/parse` + restore) keeps a guess and never restores
  into a crash.
- XP: hits in the record raise `xpForGame` by 10 each; client `XP_RULES` contract.
- UI: `ui-shots` in phone, landscape (874x402) and desktop; start screen untouched.

## Left to the builder

- Exact wording DE/EN and the layout of the bet line on the round sheet.
- Where the collapsed "Dein Tipp: X" line sits in landscape (side column vs. meld area).
- Field and message names beyond `bet` / `roundBet`.

## Housekeeping

- Changelog fragment `changes/round-bet.md`.
- `docs/superpowers/` is not in a Sphinx toctree: add it to `exclude_patterns` in
  `docs/conf.py` in the same PR.
- New branch from current `origin/main` (not `fix/tower-low-floor-gate`).
