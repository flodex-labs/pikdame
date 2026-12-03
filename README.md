# ♠ Pik Dame

[![CI](https://github.com/floriandeutsch89/pikdame/actions/workflows/ci.yml/badge.svg)](https://github.com/floriandeutsch89/pikdame/actions/workflows/ci.yml)
[![Release](https://github.com/floriandeutsch89/pikdame/actions/workflows/release.yml/badge.svg)](https://github.com/floriandeutsch89/pikdame/actions/workflows/release.yml)
[![Docs](https://app.readthedocs.org/projects/pik-dame/badge/?version=latest)](https://pik-dame.readthedocs.io/en/latest/)
[![Latest release](https://img.shields.io/github/v/release/floriandeutsch89/pikdame?label=release&color=2fd6b0)](https://github.com/floriandeutsch89/pikdame/releases)
[![License: MIT + brand exception](https://img.shields.io/badge/license-MIT%20%2B%20brand%20exception-blue)](LICENSE)
![Node ≥ 24](https://img.shields.io/badge/node-%E2%89%A5%2024-339933?logo=node.js&logoColor=white)
![Image](https://img.shields.io/badge/image-amd64%20%7C%20arm64-555?logo=docker&logoColor=white)

[![Pik Dame on three iPhones (German UI): the start screen, the monthly Kartenhaus challenge as a house of cards, and a game in progress against three bots](docs/img/readme-hero.png)](docs/img/readme-hero.png)

Multiplayer card game (family rummy variant) for 2–4 players — empty seats
are filled by bots with four difficulty levels.

**▶ Live demo: [play.pikdame.online](https://play.pikdame.online)** — try it in
your browser (no install needed).

**📚 Documentation: [pik-dame.readthedocs.io](https://pik-dame.readthedocs.io)** —
getting started, admin manual (configuration, backup & restore, ONNX bots),
developer guide, FAQ.

Run it on your own server, a Raspberry Pi or Kubernetes — see
[Docker / Helm](#-hosted-docker). Players join across distances with a
6-character game code; optional accounts add e-mail confirmation and
protected names.

Bilingual (German/English), installable as a PWA, no build step and no
external frontend dependencies.

---

## Features

- **Bots with character**: four measured difficulties (Anfänger → Profi with card
  counting → Zen with the trained net),
  human names (Uwe, Inge, Maria …), random emote reactions — including the
  occasional Queen-of-Spades bluff — and rare short lines at key moments
  (can be muted per device).
- **Statistics & achievements**: player profiles (games/wins/points/streaks),
  13 unlockable badges, global server counters, round statistics and a JSON
  game-history export. Statistics only count matches played through to 1000
  points — forfeited or abandoned games are deliberately not recorded.
- **Daily challenge**: one identical deck for the whole world each day against
  the same medium bots. One attempt per day, with a daily leaderboard, a "Damen-Magnet des Tages" title
  (a rare badge), a seven-day history and a weekly ranking (your best five
  days of the current week count).
- **User accounts** (hosted mode only): registration with e-mail
  confirmation, login with a 90-day session — your name is protected against
  impersonation and your progress is kept permanently. Stored in
  **PostgreSQL**, which the server requires.
- **Robust in operation**: reconnect with bot takeover, running games survive
  server restarts (session snapshot), heartbeat against zombie connections,
  armored error handling on client and server.
- **Six design themes** (table/night/felt/queen-of-hearts/bordeaux/grandma's
  kitchen — the last one light instead of dark; bordeaux unlocks at level 25), card fan, synthesized sound
  (offline-capable, no audio files), haptics.
- **Unlockable card backs** tied to your own record (10 wins, 25 games,
  3× out-in-one), shown in a gallery with the goal on every locked tile.
- **Table motifs**: seven pictures pressed into your felt, unlocked at levels
  5, 15 and 25 and by four rare badges, picked in the same kind of gallery.
  Only you see yours; a holiday or a birthday at the table takes precedence.
- **Studio splash** on the first start of a device (tap to skip) — with a
  setting for every start or off; reduced motion gets the calm variant.
- **Tutorial mode** for first-time players: contextual hints explain each
  rule the moment it becomes relevant during a real game against easy bots
  (fully client-side, works offline).

## Quick start

### ☁️ Hosted (Docker)

```sh
# Production stack (app -> PostgreSQL) behind the shared Caddy stack
# (TLS, CrowdSec; setup: docs/admin/shared-caddy.md):
docker network create --internal caddy_play_pikdame
cd docker && cp .env.example .env   # set PIKDAME_DOMAIN
echo -n 'strong-pw' > secrets/db_password.txt
docker compose -f docker-compose.prod.yml up -d
# → https://<your-domain>

# Or minimal without a domain (prebuilt image, amd64 + arm64):
docker compose -f docker/docker-compose.ghcr.yml up -d   # → http://<host>:8080
```

> [!IMPORTANT]
> PostgreSQL is required (the compose files start it): accounts, player
> profiles and the daily challenge live there. Always mount a volume at
> `/app/data` as well: server statistics, game history and the snapshot that
> lets running games survive a restart live there.

Or on Kubernetes via Helm (the chart is published as an OCI artifact with
every release):

```sh
helm install pikdame oci://ghcr.io/floriandeutsch89/charts/pikdame \
  --version <X.Y.Z> --set ingress.host=spiel.example.org --set image.tag=v<X.Y.Z>
```

Everything else — updates, rollback, backup, secrets, TLS — lives in the
**[operations guide](https://pik-dame.readthedocs.io/en/latest/admin/operations.html)**
(and [backup & restore](https://pik-dame.readthedocs.io/en/latest/admin/backup-restore.html),
which is worth rehearsing before you need it); security (OWASP hardening,
CI scans) in **[SECURITY.md](SECURITY.md)**; Kubernetes details in
**[k8s/README.md](k8s/README.md)**. The selection page for a domain hosting
multiple apps lives under **[landing/](landing/README.md)**.

### 💻 Local

Needs a PostgreSQL database (any local one will do):

```sh
npm install
PIKDAME_DATABASE_URL=postgres://pikdame@localhost:5432/pikdame npm start
# → http://localhost:8080
```

## Game sessions

Every game gets a **cryptographically random 6-character code** (no
confusable characters) — only those who know it can join; there is
deliberately no game list. The code can be shared via the iOS share sheet or
a link (`?session=CODE`). Any number of games run in parallel and fully
isolated; reconnects find their way back to the right table via the stored
player ID.

## Game rules

The full rules live **inside the app** (📖 button, DE/EN). Key points and
where they are implemented:

| Rule | File |
|---|---|
| 110 cards (2×52 + 6 jokers), 15 hand cards | `Deck.js` |
| Draw: pile OR discard pile in two phases (top card must be melded immediately, then the rest follows) | `GameManager.js` |
| Sets (same rank, each suit max 2×) and runs on the rank ring (K-A-2 valid, max 13) | `Rules.js` |
| A second set of a rank you already hold is merged into your existing set (jokers re-suited); laying off & joker swaps only on YOUR OWN melds | `GameManager.js` |
| Lucky cut (Queen of Spades/joker at the cut position) | `Deck.js` |
| Swapped jokers are permanently out of the game (cannot be picked up again) | `GameManager.js` |
| **Going out only by discarding the last card** | `GameManager.js` |
| Taking the discard top is refused when melding it would use up your whole hand (no card left to discard) | `GameManager.js` |
| A joker on the table shows which card it stands in for | `client.js` |
| Points: 2–9 = 5 · 10/J/Q/K = 10 · Ace/Joker = 20 · ♠Q = 100; game ends at 1000 | `Card.js`, `ScoreBoard.js` |

**House rules** (selectable at game start): "hand aus counts double",
"more than 1000 to win", bot difficulty (Anfänger / Fortgeschritten / Zen).

<details>
<summary><b>Deliberate rule interpretations</b></summary>

1. **Runs are circular**: ranks form a ring (…Q-K-A-2-3…), max 13 cards per
   run (`Rules.js`, `RANK_ORDER`).
2. **Joker swap timing**: only during your own melding phase; the freed joker
   is out for the rest of the round.
3. **Bots are heuristics**, not a solver — rule-abiding, table-aware, and they
   never voluntarily discard a joker (except as the winning discard of the
   last card).
4. **"Hand aus"** = the round ends within the very first turn, regardless of
   who starts.
5. For **ambiguous joker combinations** the game asks via an overlay instead
   of guessing (`enumerateMeldOptions` in `Rules.js`).
</details>

## Fairness & card dealing

**How are the cards dealt?** Before every round a **brand-new, full 110-card
deck** (2 decks + 6 jokers) is created and shuffled with the **Fisher-Yates**
algorithm (`shuffle()` in `game/Deck.js`), then dealt **round-robin** — one card
at a time to each player in turn, exactly like dealing by hand — until everyone
holds 15 cards. Nothing is carried over from the previous round.

**Is it just random?** Yes — and deliberately so. Fisher-Yates is the standard
unbiased shuffle: every possible card order is **equally likely**, so every
player has the **same chance** at the Queen of Spades, jokers and other strong
cards in every round. No seat and no player is favoured.

**How do you stop one player from getting all the good cards?** We don't — and
we shouldn't. There is **no hand-balancing or rigging**; "fixing" hands would
itself be unfair and is not how real card games work. Fairness comes from the
**uniform distribution**: in a single round someone may get lucky (that's part
of the game), but over many rounds it evens out and nobody has a systematic
edge. The randomness source is the runtime's `Math.random` (plenty for a card
game — this is about fairness, not cryptography). The **daily challenge** instead
uses a seeded deterministic PRNG (`mulberry32`) so **everyone worldwide gets the
identical deck** — fairness there through identical conditions for all.

## Features in detail

- **Lobby**: player count 2–4, seating order via ▲▼, dealer selectable via ⭐,
  saved teams, forfeit the round via 🏳️ (no winner bonus).
- **Round end**: result overlay with a statistics table (melded cards, ♠Q and
  🃏 per player), score-history chart, badge celebration; rematch keeps
  seating and names.
- **Design**: five themes, glass panels, card fan with a highlighted Queen of
  Spades, green border on cards you personally placed (tracked per card
  slot). System font stack and Web Audio synthesis keep everything
  offline-capable.
- **Bilingual**: German is the source language; English is translated
  client-side via `public/i18n.js` (static texts, dynamic `L(de, en)` and
  regex patterns for server messages — covered by contract tests).

## Operations

The server deliberately speaks plain HTTP — for public hosting put a reverse
proxy with TLS in front (Caddy/nginx examples in
[landing/README.md](landing/README.md)); the client switches to `wss:`
automatically. Important environment variables (all opt-in; without them the
server runs with its defaults):

| Variable | Purpose |
|---|---|
| `PIKDAME_MAX_SESSIONS` | Cap on parallel games (default 200) |
| `PIKDAME_PUBLIC_MODE=1` | Disables profiles/teams/statistics — for servers with strangers |
| `PIKDAME_TRUST_PROXY=1` | Client IP from `X-Forwarded-For` (behind a reverse proxy) |
| `PIKDAME_ALLOWED_ORIGIN` | WebSocket only from your own domain |
| `PIKDAME_ACCOUNTS=0` | Disable user accounts |
| `PIKDAME_DATABASE_URL` | PostgreSQL, **required** (compose sets it) |
| `PIKDAME_BASE_URL`, `PIKDAME_SMTP_*` | Confirmation e-mails (see `.env.example`) |

Built-in hardening: name sanitizing + HTML escaping (double XSS protection),
IP-based brute-force protection on codes and the account API, rate limits,
16 KB message limit, session cleanup, heartbeat, graceful shutdown with
session snapshot, atomic persistence, scrypt passwords.
Observability via `GET /statusz` (version, sessions, memory — no names) and
`GET /healthz`.

## Development

```mermaid
flowchart LR
  subgraph browser["public/ · vanilla JS, PWA"]
    C["client.js"]
  end
  subgraph node["server.js · one process"]
    R["SessionRegistry<br/>code → table"]
    GM["GameManager<br/>one per table"]
    RULES["Rules · ScoreBoard · Deck"]
    BOT["Bot.js · OnnxPolicy"]
    R --> GM --> RULES
    GM --> BOT
  end
  C <-- "WebSocket · JSON" --> R
  GM --> V[("/app/data<br/>JSON stores, snapshot")]
  R -.-> PG[("PostgreSQL<br/>accounts, required")]
```

```
server.js          HTTP + WebSocket, account API, session registry
game/              Pure game logic (Rules, GameManager, Bot, stores, …)
game/StateEncoder  · game/OnnxPolicy — learned-bot encoder + ONNX inference
public/            Vanilla JS client, i18n, PWA
python/ · scripts/rl-env-server.js  RL training bridge (see the RL setup docs)
test/              node --test — 239 tests incl. contract, E2E and encoder tests
helm/ · k8s/       Kubernetes (chart recommended, raw manifests as alternative)
docs/ · scripts/   Operations guide, backup/restore
```

- **Tests**: `npm test` (Node's built-in runner, zero test dependencies). CI
  runs exactly the same — plus dependency audit, Dockerfile lint, Trivy scan,
  Helm validation and a smoke test that boots the fully hardened compose
  configuration. Everything on Node 26.
- **Releases are automated**: a game change brings a changelog fragment in
  `changes/` → a bot collects them into the pull request "Release vX.Y.Z"
  (version + CHANGELOG section) → its merge creates the git tag, the GitHub
  release (notes from the CHANGELOG), the multi-arch image and the Helm chart
  on GHCR.
- **Conventions** (language, constraints, workflow): [CLAUDE.md](CLAUDE.md).
  Most important rule: external packages only when they are really sensible
  and necessary — when building it ourselves would be security-critical or
  error-prone (cryptography, protocol parsers) or much more code, and the
  package is established, maintained, permissively licensed and pure
  JavaScript. A small dependency tree keeps the attack surface, the image and
  the audit effort small, and the project deliberately has no build step.
  Browser libraries are vendored (`public/vendor-*.js`), never loaded from a
  CDN.

## AI bots (ONNX)

The strong bot tiers (`medium`, `zen`) are trained neural networks run via ONNX;
`easy` stays the hand-written heuristic. The Docker image has the runtime and
the models built in and uses them **by default**; `PIKDAME_ONNX=0` switches to
the heuristic bots. Training happens against the **real engine** — a headless
Node env server drives the actual `GameManager` while Python (Gymnasium +
stable-baselines3 MaskablePPO) learns the **draw** and **discard** decisions;
the same `game/StateEncoder.js` feeds both training and runtime so they never
diverge. The policy can also be warm-started from **winning human games**
(anonymised move logging + behavioral cloning). Models export to
`models/pikdame-<tier>.onnx` and are committed to the repo.

Without Docker, `node server.js` plays the heuristic bots unless
`onnxruntime-node` is installed — the repository itself has no native
dependency:

```bash
npm i --no-save onnxruntime-node@1.27.0   # glibc systems only (not Alpine)
node server.js                             # picks up models/ by itself
```

<details>
<summary><b>How the training loop is wired</b></summary>

```mermaid
sequenceDiagram
  participant Py as Python · MaskablePPO
  participant Env as scripts/rl-env-server.js
  participant GM as GameManager (real engine)
  Py->>Env: reset()
  Env->>GM: new table, opponents: zen heuristic and/or self-play
  GM-->>Env: state → StateEncoder (v1 377 / v2 385 obs, 54-action mask)
  Env-->>Py: observation + mask
  loop every draw / discard decision
    Py->>Env: step(action)
    Env->>GM: apply move, let the engine meld
    GM-->>Env: next state, reward per round, ±1 at game over
    Env-->>Py: observation + mask + reward
  end
  Py->>Py: export → models/pikdame-{tier}.onnx
```

`game/StateEncoder.js` is the single encoding for training **and** runtime — a
one-sided change makes every `.onnx` file incompatible, which is why a contract
test pins the sizes (v1 377, v2 385 with the "2 gegen 2" features, 54 actions);
the runtime picks the version from the model's input size.
</details>

Full training guide (Ubuntu 24.04 / WSL2, uv, RTX-class GPU) and — importantly —
**[how to read the training output](https://pik-dame.readthedocs.io/en/latest/developer/rl-training.html)**:
what `approx_kl`, `explained_variance` & co. mean, and why the mean episode
reward is negative even for a *good* model.

Running, switching off and swapping the trained bots:
**[ONNX bots](https://pik-dame.readthedocs.io/en/latest/admin/onnx.html)**.

## Deliberate limits

- **A single server instance by design**: sessions live in process memory —
  scaling out would split players across
  instances that know nothing about each other. For the purpose (family and
  friends rounds, 200-session cap) one instance is plenty; the session
  snapshot bridges updates.
- Without accounts, profiles are matched by name (case-insensitive); with
  accounts enabled, verified names are login-protected.

## License

[MIT](LICENSE) © 2026 Florian Deutsch — **except the brand assets**, see
[BRAND.md](BRAND.md).

Use it, fork it, run it for your own family. If you redistribute it (including
as a container image), keep the licence and copyright notice with it — that is
the one condition MIT makes.

The **Flodex Interactive** name, the studio mark and its start-up animation are
reserved and excluded from the MIT grant, because the mark is drawn by code
that ships inside these files. Naming the origin ("a fork of Pik Dame") and
unmodified screenshots stay fine; using the mark as your own identity does not.
If you publish a fork, replace it — the splash is optional by design
(⚙️ Settings → Studio logo → Off).
