---
name: ui-shots
description: Screenshot the real Pik Dame client with mock data in every layout (iPhone portrait, landscape, desktop, iPhone SE) - lobby, "Aufgaben", progress sheet, statistics, "Meine Partien", round end, game over. Use it whenever a change touches anything visible in public/ (HTML, CSS, client.js rendering), when CLAUDE.md asks to check the UI in the browser, before a PR that needs before/after screenshots, or when the user asks how a screen looks - even if they only say "schau dir mal X an" or "mach einen Screenshot".
---

# UI screenshots with mock data

`npm test` cannot see layout bugs (truncated labels, overlap, a block pushed
below the fold). CLAUDE.md requires a browser check in all three layouts;
this skill makes that one command.

## Run it

```bash
node .claude/skills/ui-shots/scripts/ui-shots.js --out <dir> \
  --views phone,land,desk \
  --scenes lobby,stats,history,roundend,gameover
```

- **Fast:** a run costs ~5 s to start (server, migrations, browser) and ~2 s a
  shot. So: put every scene that shares its flags into ONE run; several views
  run side by side on their own (one child per view, each its own server; a
  view's lines print together when it is done; `--serial` keeps them in one
  process, `--audit`/`--measure` always do). Runs with different flags
  (`--theme`, `--lang`, `--floor` ...) each take a free port: start them in one
  shell command with `&` and `wait`, never one after another. `--scale 1` for
  shots only you look at (a 2x desktop capture alone takes ~1.6 s); 2x is for
  pictures a person sees. Measured: nine shots in three views 23 s -> 14 s.
- **Views:** `phone` 393×852 (the yardstick), `land` 874×402 (only ~400 px
  high), `desk` 1440×900, `se` 375×667 (small phones), `max` 440×956
  (Pro Max: 15 cards fit ONE fanned row there, at 393 they split into two;
  a layout bug at the hand can show on one and not the other), `lap`
  1366×657 (laptop browser: desktop width, little height), `nar` 1100×680
  (the narrowest desktop layout: least room beside the opponents). The
  phone views are iPhones: no Fullscreen API, so no "Vollbild" row.
- **Table scene:** `--scenes table --state <file>` injects a live game. Build
  the state from the real engine (`GameManager` + `fillWithBots` +
  `runBotTurn`, then `publicState('p1')`), not by hand.
- **Table pets:** `pets` (my cat beside the piles, then stroked by a real pointer; `--pets-stroke` shoots any case/mood stroked;
  `unlock-pet` with `--signed-in` = the one-time "a cat is waiting" card, then tapped; `--pets-case crowd` = a full
  table of humans with long names; `--pets-mood turn|rest|asleep` = sitting up, lying, sleeping). Every run prints
  `pets [...]: N shown, no overlap` or what the pet lies on: it must never cover anything. And
  `settings-pet` (the pet choice with its preview in "Optionen").
- **Round bet:** `bet` (the bet card on a round just dealt from the engine, then folded by a real tap on a
  seat - the held round quote follows - then reopened with the pick marked) and `bet-melds` (the card over
  melds the bots laid before my first move). `--bet-case crowd`: three humans with long names; `--bet-case off`: "Rundenwette"
  switched off, the same table without the card. Every shot prints `bet [view] ...`: the card's box, the meld
  area and how far it scrolls, where piles and hand start (the card must not move them: compare with `off`).
  `roundend-bets` / `gameover-bets`: the round sheet and the game-over sheet with the last round's bets revealed
  (two humans: my hit with its XP, a miss on me); with `--bet-case crowd` four humans, a long name, every form of
  the line, and the Queen's chip in my row. They, `roundend` and `gameover` print `<scene> [view] ...`: bet lines
  (and how many are cut), where my row sits (`CUT` = below the list's edge), how far the list scrolls, where the
  footer and the button start. The lines must not cost a row its place: in `land` they sit beside the name, so
  the list scrolls as far as without them.
- **Turns passing:** `turns` plays a seeded engine game turn by turn (one state
  per turn, as the server sends it) and shoots an opponent on turn, the turn
  light frozen `--film` ms into its glide (default 350) and my turn. `--perf
  10000` measures instead (CLAUDE.md 2c): what `--turns 16` turns cost (one
  state every `--step 900` ms) and what that many ms of idle after them cost -
  the main thread's counters plus the paints and raster tasks of a trace, the
  median of `--runs 3`. Run it again with `SHOTS_ROOT=<main>` for "before", one
  after the other, never beside another run: the times follow the machine's
  load, the counts hardly do.
- **Joker choice dialog:** `joker-choice` ("set or run?"; `--joker layoff` = which end of a run).
- **Other players' moves in flight:** `opp-moves` (a bot's turn in one state:
  stock draw, a new meld, the discard) and `opp-moves-take` (a pile take
  instead of the draw) shoot the table before the turn, frames frozen at
  `--film 60,150,...` ms after its state arrived, and the end. Each frame
  starts from a fresh "before"; the page's timers wait during a frame, so a
  slow 2x shot cannot end the flight. On a `SHOTS_ROOT` main checkout they are
  the "before" pictures (the table just jumps).
- **My own melds in flight:** `own-meld` (a new meld of four), `own-layoff`, `own-swap`
  (a joker swapped out) select the cards as a player would, then shoot frames frozen
  at `--film 0,90,180,...` ms after the state with them laid, and the end. In `land`
  the landing row is cut by the meld area (the ghost melts into it). `own-perf`
  takes no shots: it prints CDP `Performance.getMetrics` deltas (layouts, style
  recalcs, script and task time) around `--reps 10` rounds of each move and
  `--idle 2000` ms of an idle table (`--kinds meld` measures only that move); with
  `SHOTS_ROOT=<main>` the same scenario gives the "before". Alternate main and
  branch several times on a quiet machine: the times vary by half between runs
  when other sessions work, the counts hardly.
- **Themes:** `--theme table|night|felt|love|bordeaux|kitchen`. `kitchen` is
  the light one; check it whenever a colour or a translucent white changes.
- **Table light:** the table's light follows the Berlin clock
  (`public/table-light.js`). Shots pin it to noon, the look without the light,
  so a "before" and an "after" shot hours apart still compare;
  `--light morning|evening|night|HH:MM` shoots that time, `--light now` the real
  clock. A change near the table's colours or shadows: shoot evening and night too.
- **Mockups:** `--css <file>` / `--js <file>` patch the table scene before the
  shot, to show options before building them.
- **Holidays:** `--occasion halloween|christmas|...|none` makes `/statusz`
  answer with that holiday as today (or with none), whatever the real date:
  the start screen's decor and the table's watermark (`#table[data-mark]`).
  Before/after shots of decor need it, or they only match on the day itself.
  `--birthday` sets the server's table flag (`state.birthdayToday`) on every
  table state: the cake in the felt; with `--occasion <holiday>` it shows which
  mark wins (the birthday).
  `table-queen` (with `--state`): the table, then an opponent lays out the
  Queen of Spades - her announcement, shot mid-panel (on Halloween with the hat).
- **Signed in:** `--signed-in` answers `/api/*` with a mock account (mock
  objects `ACCOUNT_API` at the top of the script): the season-finale hint
  shows on the first start-screen shot, `stats` gets the season badges, and
  the scene `account` opens the account sheet (level, season ladder).
  The mock result is a podium place, so the first start-screen shot also
  catches the fireworks band behind the header. `--admin` on top makes the
  mock account an admin; the scene `account-admin` shows its link at the end
  of the account sheet. (The step-up page and `/admin` itself are no mock
  scenes: they need a real admin session.) `account-top` shoots the sheet as
  it opens (name, address, its status), `account-setup` the same right after
  confirming (no sign-in method yet); `--email <address>` sets the mock
  address (a long one tests the "…"), `--unconfirmed` marks it not confirmed.
- **English:** `--lang en` shoots the English client; check it whenever a
  new label could outgrow its box. `--ui-scale large|xlarge`: the larger type
  from "Optionen" (older players use it).
- **Like the installed app:** `--safe-area` gives the phone views an iPhone's
  insets (status bar 59 px, home indicator 34 px; landscape 59 px at the sides)
  through the client's `--safe-*` variables: content near the notch and the home
  indicator. `--scale 3` shoots at 3x (default 2), `--name <name>` renames the
  mock player (default Flo; a public picture uses a bot name). `npm run
  readme:hero` builds the README's screenshot strip on these three.
- **"2 gegen 2":** `team-tile` (a real tap on the start screen's tile: the team
  lobby it opens), `gamelobby-team` (a real team lobby: a second socket joins
  as Oma Gerda and lands on the other team, both teams named; `-edit` while I
  type mine, `-partners` after her switch, and `botdiff-team`, the one-level
  picker), `table-team` (an engine team table, Oma Gerda my partner, mid-match
  totals; `table-team-named` with my team's name, `table-team-rivals` with both
  teams named (the rivals' tabs, "Team A 550:600 Team B"), `table-team-b` seen from
  team B with an opponent on turn, `table-team-many` both teams named, 13-card runs
  and many melds - `--js` can scroll `.meldOwnerGroup.teamOwn:not(.own)` (the
  partner's block) or `.teamRival` into view), `roundend-team`,
  `gameover-team`, `gameover-team-win` (my team named), `gameover-team-rivals`
  (both teams named, the rivals won), `history-team` (a won
  team game opened in "Meine Partien"). At the mock Stammtisch:
  `stammtisch-lobby-team` (its lobby with "2 gegen 2" switched on: the record's
  note), `gameover-team-stammtisch` (the note instead of the series),
  `gameover-stammtisch` (a solo result there: the series line) and
  `table-stammtisch` (an engine table there seen by a guest: Oma Gerda sat
  down first and organizes, two bots on Mittel - their chips' level badges).
- **Before/after from one script:** `SHOTS_ROOT=<checkout>` shoots another
  checkout (e.g. a detached `origin/main` worktree) with this script, so
  new scenes exist for the "before" pictures too. Confined to a worktree:
  `git archive -o <scratch>/base.tar <base>`, untar it in the scratchpad and
  symlink the main checkout's `node_modules` into it (a worktree has none of
  its own). `<base>` = `git merge-base HEAD origin/main`: a main that moved
  meanwhile put an unrelated Halloween pumpkin into the "before" shots.
- **Reduced motion:** `--reduced-motion` emulates `prefers-reduced-motion:
  reduce` - the still pictures instead of the animations.
- **Victory celebrations:** `--celebration <id>` (e.g. `cats`) gives me that
  celebration: `gameover-win` plays it on the result sheet (I win there), the
  scene `settings-celebration` its preview in "Optionen". The rain is seeded, so
  before and after shots show the same pieces; `--freeze <ms>` holds the band at
  that moment (`1500`: the rain mid-band), `--reduced-motion` gives the still row.
  The script keeps the band until the shot is taken: its timer ends the still one
  after 2.4 s, and a 2x desktop shot took 1.6 s to capture (it came out empty).
- **Score chart drawing itself:** `gameover-chart` (a match with three lead
  changes; `gameover-chart-team` the team match) shoots the game-over chart
  frozen `--film 300,700,...` ms after it was seen, then its end. Each frame is
  a fresh opening (a round end in between). The plain `gameover*` scenes finish
  the reveal before their shot. `--perf 3000` measures instead of shooting
  (CLAUDE.md 2c: effects are measured against main): layout and style passes,
  script and task time of the main thread (CDP `Performance.getMetrics`) over
  that many ms from the opening and over the same span after it, the median of
  `--runs 7` openings; `--perf-scroll` scrolls to a chart below the fold. Run
  it once more with `SHOTS_ROOT=<main>` for "before", one view per run
  (`--serial`), never beside another measurement: the times follow the
  machine's load (the counts hardly do).
- **Badge unlock cards:** `unlock` (one card on a running table; `--badge <id>`
  another badge, default `wins_10`), `unlock-lobby` (the start screen),
  `unlock-roundend` / `unlock-gameover` (over the result sheets, where the card
  moves up to keep the sheet's head free), `unlock-queue` (three closed by their
  ×, the rest folded into "+N"). Each reloads the page first: a page shows a
  badge only once. On a main checkout (`SHOTS_ROOT`) they are the "before".
- **Scenes:** `lobby`, `lobby-open` (daily goals unfolded), `progress`
  ("Dein Fortschritt"), `stats` (tab "Ich"), `stats-board` (tab "Bestenliste"), `stats-empty` (a brand-new name: the
  statistics empty state, then "Meine Partien" empty), `stats-badges` (trophy cabinet folded, then a favourite's detail, then a rare badge's; favourites need `--signed-in`, whose season unlock card still covers the sheet's top in all three shots, so PR pictures of the tiles go without it; the mock sends badge rarity: common, rare and "< 1 %" shares), `history` ("Meine Partien"), `roundend`,
  `roundend-stats`, `gameover`, `gameover-win` (I win the match and earn a
  badge: the gold banner and the badge chip), `gameover-challenge` (board + share),
  `puzzle`, `puzzle-turn` / `puzzle-out` (that kind injected, one meld
  laid), `puzzle-refused` (two melds selected at once: "Auslegen" refused with the rule's reason), `puzzle-solved` (three stars, then the "Aufgaben" tile), `challenge` (intro after the day's attempt), `challenge-open` (intro before it: only the count), `gamelobby` (house
  rules), `botdiff` (the strength picker), `stammtisch` (the record
  sheet behind the start-screen chip, with its newest matches: today's "2 gegen 2"
  and two solo matches), `stammtisch-lobby` (a game lobby
  shown as a seat at the mock Stammtisch: its record panel), `settings` / `settings-aids` /
  `settings-music` (the "Optionen" sheet: top / play aids / music), `settings-celebration`
  (its "Siegesjubel" preview playing, with `--celebration`), `game-settings`
  (the gear at a live engine table: the same sheet with "Dieser Tisch", then
  scrolled to its end; `--state` takes another table), `game-settings-debug`,
  `table-debug` (the debug view at a live engine table: one shot per page -
  layout, net, render, game - then folded; prints whether the values run live
  and what the copy button's toast says),
  `home` (the home dialog at the table, then its forfeit button armed by a
  first tap), `cardback` (the card-back gallery, then a locked back tapped: its
  toast), `tablemark` (the table motif gallery, then a locked motif tapped: its
  toast; `--mark <id>` stores that motif and unlocks every motif in the mock
  profile, level 30 included, so `table` shows it in the felt; on a holiday add
  `--occasion none`, the holiday's mark wins), `toast-goal` (a daily goal
  completed by the finished match: its toast over the result sheet), `account-saved` (the account sheet's status line after
  saving a password; needs `--signed-in`), `music-hint` (the first click starts the music and
  its one-time hint shows; every other run marks the hint as seen), `tower`
  (the Kartenhaus sheet, opened from its tile in "Aufgaben"), `tower-detail`
  (the same with the locked floor 14 tapped, `--stage N` another floor), `tower-rules` (the "So funktioniert"
  fold opened), `tower-motion` (animation
  frames: a month change being collected, frozen at 800 ms, and the new month;
  a dealt card next to a wobble; with `--tower crowned` the crown landing),
  `tower-film` (the month change frozen at `--film 0,400,...` ms plus its end:
  last month's crowned house is collected; with `--reduced-motion` the note
  instead), `tower-skip` (a real tap on floor 5 during the month change; prints
  whether it skipped and picked nothing), `gameover-tower` (a floor verdict on
  the result sheet). `--tower mid|new|half|high|crowned|full` picks the month in the
  mock (default `mid`: floors 1-8 built, 9 next; `half`: 12 floors, 30 stars),
  `--closed '{"13":"building","17":"locked"}'` closes floors (no proven deal),
  `--tag half` names the shot `tower-half`, `--tower-wait <ms>` shoots the
  first-visit deal earlier. A live Kartenhaus floor
  from the engine (its deal, bots and head start): `tower-start` (the start
  card before the first move), `tower-play` (the floor card mid-game,
  `--turns N` of my turns, default 3), `tower-sheet` (its rules after a tap),
  `tower-lock` (a tap on the locked discard pile). `--floor queen|goOut|
  noDiscard|all` takes the floor with exactly that handicap from BotTower.js
  (new deals or head starts never break the scene), or a floor number.
  The floor card is in full for the first own turn (`--turns 0`) and folded
  from the second; `--fold full|compact` stores the player's own choice
  instead, `--fold hidden` the card taken off the table by its ✕. `--tap
  <selector>` taps something before the shot (e.g. `'#towerBar .tbFold'` to
  see a fold settle; `'a;b'` taps in order, e.g. `'#settingsBtn;#towerPanelBtn'`
  for the gear's way back to a hidden card; `--tap-freeze 120` holds every
  animation at 120 ms, a frame mid-glide); `--tag x` names the variant in the
  file name. `--plain` plays the same deal and turns as a normal table (no
  Kartenhaus fields): the "normal table" to `--measure` a floor against.
  `--stammtische 0-3` sets
  the remembered Stammtische (default 1; 3 is the start screen's tallest
  form). Any order works:
  a start-screen scene after `table` or a result reloads the start screen
  first (its buttons are hidden there and the clicks used to time out).
- **Boss floors:** a real fight from the engine, played to its end by the bots
  (`--floor 10|15|20`, default 10; `--seed N` another deal): `boss-intro` (the
  entrance, frozen at `--film` ms, default 3300: the full picture, in by 3.15 s;
  a smaller value shows an earlier beat; it closes at 4.3 s, so a 2x desktop
  shot may miss it), `boss-play` (`--turns N` of my
  turns), `boss-pop` (a chip tapped; `--tap '.bossTrait.curse'` or `.bossLife`
  another), `boss-hit` / `boss-strike` / `boss-claws` / `boss-curse` (that
  effect, frozen `--film` ms after its state; the boss's hit waits ~420 ms for
  its cards, so `--film 560`; `--combo 1` a combo strike), `boss-rage` (the
  first enraged state), `boss-cats` (a cat down), `boss-roundend`,
  `boss-gameover`. `--no-fx` stores "Boss-Effekte" off. A fight without that
  moment prints so and is skipped. `--boss` gives the Kartenhaus sheet
  (`tower`, `tower-detail --stage 10`) its boss floors.
- **December:** `--december` stands the client clock on 28 December and
  mocks the server's year review (the server keeps its real date; like the
  server, favourite opponent and Stammtisch only with `--signed-in`). Then
  `lobby` shows the "Aufgaben" chip, and `year`, `year-mid`, `year-bots`,
  `year-end` (story cards), `year-image` (the share PNG, saved through the
  download fallback), `account-mail` (opt-in switch, simulated sign-in) and
  `mail` (the review mail's HTML, full page) are available. The snow starts
  falling at load, so the `lobby` shot (~1 s) shows hardly a flake;
  `--settle 8000` waits that long before it. It never falls at the table.
- Prints the written PNG paths. Look at them with the Read tool; don't
  just trust that they exist.
- `--report` writes `<shot>.debug.json` beside every shot: the client's debug
  report (`window.pikdameDebug.report()`: layout mode and viewport sources,
  socket counters, `render()` timing, the table state in short, caught JS
  errors). Read it when a shot puzzles you, before measuring by hand; a
  `SHOTS_ROOT` checkout older than the hook writes none.
- `--audit` also checks every shot and writes `<out>/audit.md`: truncated
  text (measured on the text itself), text the screen edge cuts off (outside
  a horizontal scroller), tap targets under 44 px (a hit area
  stretched by an absolute `::after` or the `<label>` row around a switch
  counts), icon buttons without a name, and a portrait start screen that
  needs scrolling. Findings are evidence to judge, not automatic failures;
  the `ui-review` skill explains how.
- `--measure` writes `<out>/measure.json`: the rectangles of the table's
  regions (melds, piles, hand, action bar, the Kartenhaus floor and start
  card) per shot; with the Kartenhaus sheet open also the house, the play
  button, how far the sheet and its side column scroll, the smallest floor
  hit area and a floor card's size. Any other open sheet adds `sheet`: how
  many screens it scrolls, where "Schließen" and the sound switch end and
  whether "Schließen" shows without scrolling. Run the same scenes with
  `SHOTS_ROOT=<origin/main worktree>` for the "before" numbers: a new table
  element must not shrink `#melds` or `#handWrapper`. `--eval <file>` prints
  a page expression per tower or `game-settings` scene (computed styles, grid
  tracks) when a layout puzzles you; the table scenes have none - there a `--js`
  file can write the numbers into the shot (a fixed `<pre>`). `--port <n>` pins
  the server's port (default: a free one).

The script starts its own server on a **temp `PIKDAME_DATA_DIR`** and kills it
afterwards. PostgreSQL is required: with `PIKDAME_TEST_PG_URL` set it uses a
fresh schema of that database (like the tests), otherwise `PIKDAME_DATABASE_URL`.
No database running? Skill `steward`, section "Local PostgreSQL".
Never leave a server of your own running on `data/`.

## How the mocks work

Playwright routes the WebSocket to the real server and rewrites messages on
the way to the page (`profiles`, `gameHistory`). `getStammtisch` is answered
by the script itself: the server counts an unknown code as a failed join and
blocks the IP after a few, which looks like the server "throttling". Result
screens get `joined` + `state` (+ `progress`) injected. Edit the mock
objects at the top of the script when a scene needs other data, e.g. a
4-player game, a long name or a solved puzzle.

Traps that cost time before:
- **"Today" is Europe/Berlin** (the server's game day). Mock per-day data
  keyed by the UTC date silently shows as "not today" late in the evening.
- **Use the bundled iPhone user agent.** The server treats the headless
  default as a crawler and never opens the WebSocket.
- **Splash and name come from storage:** the script sets
  `pikdame_splash_device`, `pikdame_splash_seen` and `pikdame_player_name`.
- **Signed-in look:** there is no real account in the mock. Use
  `--signed-in` (routes the account API) and say in the PR that it was
  simulated.
- **Frozen frames and repeated sheets:** pausing animations does not pause
  the page's timers (the Kartenhaus month change also ends by a timer), so
  shoot every frame from a fresh start, as `tower-film` does. And
  `page.click` scrolls inner scrollers to its target: a sheet reopened in
  the same scene keeps that scroll (the landscape Kartenhaus side column
  showed its legend cut off).

## What to check in the images

- Labels cut off with "…" (four tiles in a row at 393 px, long statuses).
- Landscape: does the important content stay above the fold?
- The start screen on the iPhone must fit without scrolling (CLAUDE.md).
- Emoji used as icons (not allowed), colours that collide with `--accent`.

## PR screenshots

They live on the `pr-screenshots` branch. Add them through a worktree so
your feature branch stays clean:

```bash
git fetch origin pr-screenshots
git worktree add /tmp/prshots origin/pr-screenshots
cd /tmp/prshots && git checkout -B pr-screenshots origin/pr-screenshots
mkdir -p <topic> && cp <dir>/*.png <topic>/
git add <topic> && git -c user.email=… -c user.name=… commit -m "screenshots: <topic>"
git push origin pr-screenshots && git rev-parse HEAD
cd - && git worktree remove --force /tmp/prshots
```

A session confined to its own worktree can build the same commit without
a checkout: `git hash-object -w` per file, `git mktree` for `<topic>/` and
for the new root (the old root's `git ls-tree` lines plus the topic), `git
commit-tree <tree> -p origin/pr-screenshots`, then `git push origin
<sha>:refs/heads/pr-screenshots`. The REST Git Data API (blobs, trees)
refuses writes from these sessions.

In the PR, link images by **commit SHA**, not by branch name
(`raw.githubusercontent.com/<owner>/<repo>/<sha>/<topic>/x.png`). GitHub
caches branch URLs, so a refreshed image would keep showing the old one.
Before = main, after = the branch. Say when the data is mocked.
