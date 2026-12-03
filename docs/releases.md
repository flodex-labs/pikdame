# Releases

Pull requests that change the game bring a changelog fragment
(`changes/<topic>.md`). On every push to `main` a bot collects them into the
pull request **Release vX.Y.Z** (version bump + new `CHANGELOG.md` section);
merging it — automatically for minor and patch releases — tags and releases
the version. Nothing is done by hand — not the version, not the tag, not the
release notes, not the image.

```mermaid
flowchart TB
  F(["PR with changes/*.md merged"]) --> RP["release-pr<br/>release/next = main + version + CHANGELOG<br/>PR 'Release vX.Y.Z', auto-merge"]
  RP -- "CI green, merged" --> P([push to main])
  P --> M["meta<br/>version from package.json<br/>tag exists already?"]
  M -- "new version" --> R["release<br/>git tag · GitHub release<br/>notes from CHANGELOG.md"]
  M -- "known version" --> X([nothing to do])
  R --> D["docker<br/>amd64 and arm64, each on a native runner"]
  D --> DM["docker-manifest<br/>one image, version tags,<br/>signed provenance → GHCR"]
  R --> H["helm-chart<br/>OCI artifact → GHCR"]
  DM --> Y["deploy<br/>SSH to the host, pull, up -d"]
```

**➡️ [All releases on GitHub](https://github.com/floriandeutsch89/pikdame/releases)**

One container image is published to the GitHub Container Registry on every
release, for **amd64 and arm64** (so a Raspberry Pi with a 64-bit OS works too):

```bash
docker pull ghcr.io/floriandeutsch89/pikdame:latest
```

Every release image carries an SBOM and SLSA build provenance, and a signed
attestation says which workflow run built it:

```bash
gh attestation verify oci://ghcr.io/floriandeutsch89/pikdame:latest \
  --repo floriandeutsch89/pikdame
```

It has the trained ONNX bots built in; `PIKDAME_ONNX=0` switches to the
heuristic bots — see {doc}`admin/onnx`. Up to v2.42.0 there was a second image,
`pikdame-local-onnx`; it is no longer published, switch back to `pikdame` (formerly `pikdame-local`).

## Milestones

```mermaid
timeline
  title From a family table to a trained opponent
  2026-07 : v1.0 · first release, bots, PWA
  2026-08 : v2.0 · inline SVG icon set, settings window
  2026-09 : v2.25 · badge tiers, reconnect indicator, EDGE-proof sockets
  2026-10 : v2.43 · one image with ONNX bots on by default
          : v2.48 · 47 badges, including the consolation ones
          : v2.58 · shared Caddy, CSP from the game server
          : v2.60 · one challenge attempt a day, bot quips, an LLM seat via MCP
```

## Versioning

[Semantic versioning](https://semver.org/), loosely:

- **Major** — a breaking change to how you run or configure it.
- **Minor** — new features, new gameplay, notable behaviour changes.
- **Patch** — bug fixes, performance, internals.

The release PR picks the level from its fragments: only `Fixed`/`Security`
entries make a patch, anything else a minor, and a major needs an explicit
`<!-- bump: major -->` in a fragment — that release waits for a review.

## Changelog

The complete, human-readable changelog is kept in the repository — in German,
since it is written for the people who actually play the game:

**➡️ [CHANGELOG.md](https://github.com/floriandeutsch89/pikdame/blob/main/CHANGELOG.md)**

## Upgrading

The stack auto-updates nightly via Watchtower. To pull a new version by hand:

```bash
cd docker
docker compose -f docker-compose.ghcr.yml pull
docker compose -f docker-compose.ghcr.yml up -d
```

Running games survive the restart — tables are snapshotted on shutdown and
restored on start, and clients reconnect on their own.
