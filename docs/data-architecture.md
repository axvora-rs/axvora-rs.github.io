# Ecosystem data architecture

How the website learns facts about the Axvora ecosystem, and why no component
owns a copy of them.

## Invariants

1. **One source per fact.** Cargo owns packages, versions, features and
   dependency edges. The coordinator manifest owns repository identity.
   `package.json` owns the documentation release. Editorial config owns only
   taxonomy and display labels.
2. **Generated, never hand-edited.** `src/lib/generated/` is written by
   `scripts/sync-ecosystem-metadata.ts`. The hardcoded-metadata guard fails if an
   ecosystem fact appears anywhere else.
3. **Validated at the boundary.** The snapshot is parsed with Zod
   (`src/config/ecosystem.ts`); the capability catalog is cross-checked against
   real crates and facade features (`src/config/capability-validation.ts`).
4. **No fabricated fallback.** A missing or malformed source fails the build or
   check. It is never replaced with a guessed version, count or URL.

## Source authority

| Fact                                             | Authoritative source                                          | Consumer                       |
| :----------------------------------------------- | :------------------------------------------------------------ | :----------------------------- |
| Crate names, versions, features, internal deps   | `cargo metadata --no-deps` in each ecosystem workspace        | `ecosystem.json`               |
| Repository list, responsibility, URL, target org | Coordinator `ecosystem.json` (`axvora-migration-manifest/v1`) | `ecosystem.json`               |
| Documentation release                            | `package.json` version                                        | `ecosystem.json`, `facts.ts`   |
| Checkout revision per repository                 | `git rev-parse HEAD`                                          | `ecosystem.json` provenance    |
| CLI commands and options                         | `axvora/apps/cli/tests/fixtures/cli-help.txt` at HEAD         | `ecosystem.json` `cli`, docs   |
| Published crate versions                         | crates.io API                                                 | `publications.json`            |
| GitHub releases, visibility, default branch      | GitHub API + `git ls-remote`                                  | `publications.json`            |
| Capability grouping, maturity, provider labels   | `src/config/capabilities.ts` (editorial)                      | Landing page, diagrams         |
| Repository presentation group and short role     | `src/config/repositories.ts` (editorial)                      | Diagrams, explorer             |
| Brand copy, locale, fallback URL                 | `src/config/site.ts` (editorial)                              | Metadata, manifest, navigation |

## Generated artifacts

Each pair is produced from one run; none is edited by hand.

- `src/lib/generated/ecosystem.json` - the full snapshot: provenance
  (manifest schema/sha256/source revision, Cargo command, checkout revisions),
  framework and docs versions, every repository with its packages, the released
  CLI inventory (plus unreleased working-tree commands), and totals.
- `src/lib/generated/facts.ts` - a scalar projection (versions, org/repo URLs,
  counts) for client components. Importing the full snapshot into a client
  bundle would ship every package and feature, so the projection is deliberate.
- `src/lib/generated/publications.json` - captured crates.io versions, GitHub
  releases, repository visibility and remote HEADs, with a capture timestamp.
- `src/lib/generated/publication-facts.ts` - published framework version and
  workspace release tag for client components.

`src/config/ecosystem.ts` validates the ecosystem snapshot and exposes typed
lookups (`cargoPackage`, `repositoryOf`, facade features and dependencies).
`src/config/publications.ts` validates the publication snapshot and exposes the
three version lines. Components read from those adapters or from editorial
config - never from Cargo files or prose.

## Layering

```text
authoritative sources
        │
        ▼
scripts/sync-ecosystem-metadata.ts ──► generated/ecosystem.json ──► config/ecosystem.ts ──┐
        │                              generated/facts.ts      ──► config/site.ts       │
        │                                                                                ▼
        └──► manifest identity ──► config/repositories.ts ──► diagrams/data.ts ──► diagrams
                                          config/capabilities.ts ──► landing components
                                          config/capability-validation.ts (server/build only)
```

`config/capabilities.ts` and `config/site.ts` are client-safe: no snapshot and
no schema library. Validation lives beside them in server-only modules that the
diagram data layer and metadata builder import.

## Pipeline

```sh
bun run metadata:sync              # regenerate from the working tree
bun run metadata:sync:committed    # regenerate from committed HEAD trees (reproducible)
bun run metadata:check:local       # compare with the working tree
bun run metadata:check:reproducible# compare with committed HEAD trees
bun run metadata:check:strict      # CI: a missing checkout is an error
bun run publications:sync         # refresh crates.io and GitHub release evidence
bun run publications:check:live   # compare live publication state, fail on drift
bun run hardcoded:check            # no ecosystem facts outside approved sources
bun run hardcoded:test             # negative fixtures prove each guard rule fires
```

Environment variable `AXVORA_ECOSYSTEM_ROOT` selects an alternative directory
of checkouts (CI uses `.ecosystem/` at pinned revisions).

## Failure behavior

- A Cargo workspace that is missing, unreadable, or has no `axvora` facade
  fails generation (`--strict`), or exits 2 with an explicit `SKIPPED` message.
- A Cargo workspace not listed in the manifest fails generation instead of
  being silently dropped.
- A stale artifact, stale facts projection, changed manifest hash or changed
  checkout revision fails `metadata:check`.
- A capability referencing an unknown crate or feature throws during the
  server build and in unit tests.
- An MDX reference to a CLI command that is absent from the help inventory
  fails `docs:check` (feature-gated commands need a documented allowlist entry).
- A malformed snapshot throws at import time via Zod.

## Freshness and updates

`.github/workflows/test.yml` runs the strict metadata job on push, pull request,
manual dispatch and a weekly schedule. The job checks the ecosystem out at the
revisions recorded in the snapshot provenance and re-runs Cargo metadata.
Upstream releases therefore surface as a failed job with a reviewable diff,
never as an automatic publish.

To update: run `metadata:sync:committed` where the ecosystem checkouts exist,
review the diff, update the pinned revisions in the workflow if HEADs moved,
and commit the artifact with the change that caused it.

## Audit findings that drove this design

- The committed Cargo artifact was stale: it had 33 packages while the pinned
  checkouts have 35, and it lacked newer facade features (`crypto-config`,
  `oidc`, `spiffe`, plugin features) and internal edges.
- Capability groups, provider rows and deployment topologies were defined twice
  (landing and diagrams) with different status wording.
- Repository URLs, the organization URL, the framework/docs versions and the
  repository count were literals in components.
- The docs release version was generated into a second file instead of the
  single snapshot.
- "Remotes are empty" and "no GitHub release" claims were false: every
  repository is public on `master`, the pins equal the remote HEADs, and
  `v0.0.1` releases exist. A concurrent edit had also changed the published
  crates.io line to `0.0.1`; crates.io actually serves `0.2.0` (and `0.1.0`).

## Known limitations

- **Remote verification (2026-12-22).** All thirteen `axvora-rs` repositories
  are public, their default branch is `master`, each remote HEAD equals the
  pinned revision, and each has a published `v0.0.1` GitHub release. Earlier
  "local-only / empty remote" reports are outdated and were contradicted by
  `git ls-remote`, the GitHub API and the crates.io API. The strict metadata job
  can clone the pins.
- The crates.io line is a different build from the workspace line: crates.io
  currently serves `0.1.0` and `0.2.0` of the Axvora crate family, while the
  repositories are at workspace `0.0.1` with release tag `v0.0.1`. The site
  labels both and never presents one as the other.
- Working-tree mode sees uncommitted ecosystem edits, so
  `metadata:check:local` legitimately reports stale while a checkout is dirty.
  Use committed mode for the reproducible view.
- CLI commands, configuration keys and MDX examples remain human-authored
  prose. `docs:check` validates crate names, dependency versions, CLI command
  references and links against the snapshot, but a generated configuration-key
  reference still needs a Rust-side export adapter.
- The CLI inventory is parsed from the committed `axvora --help` transcript in
  the working tree and records its revision and dirty state. Because uncommitted
  CLI work would otherwise make the reproducible check fail, `--strict` (CI)
  does not compare the CLI section; docs are still validated against the
  committed inventory. Feature-gated commands absent from the default
  transcript (`crypto status`) have an explicit allowlist entry in
  `check-docs.ts`.
