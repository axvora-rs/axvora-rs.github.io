# Changelog — Axvora documentation site

All notable changes to this website are documented here. The site is released
independently of the Rust framework crates (see `package.json`); framework
versions come from Cargo metadata (`src/lib/generated/ecosystem.json`).

## [Unreleased]

### Changed

- Ecosystem facts now have one generation pipeline
  (`scripts/sync-ecosystem-metadata.ts`): Cargo workspaces, the coordinator
  manifest and `package.json` feed a validated snapshot consumed by
  configuration modules. Capability, provider and topology definitions were
  unified, and a hardcoded-metadata guard with negative tests was added.

### Added

- GitHub Pages deployment workflow (`.github/workflows/deploy-pages.yml`)
  with env-gated static export (`AXVORA_STATIC_EXPORT=1`) and redirect shims.
- Migration and upgrades guide.
- Enterprise application example guide, walking through the committed
  `example-enterprise-app` (authz, workflow, audit, documents, notifications).
- `docs:check` now validates every `axvora-*` crate reference in the
  documentation against the committed Cargo metadata artifact, so renamed or
  removed crates cannot linger in the docs.
- Opt-in external link checker (`bun run links:check:external`) for
  documentation URLs.
- This changelog.

### Fixed

- Installation and guide dependency snippets used a bare crates.io version
  (`axvora = "0.0.1"`) that does not resolve: the workspace `0.0.1` line is
  not published to crates.io (published line: `0.0.1`). Snippets now use the
  git+rev table form pinned to the facade revision, matching the integration
  workspace and CI. `docs:check` now rejects the bare form.
- Quickstart/Installation described the uncommitted local `example-minimal`
  (`/catalog`); released code serves `/hello`. Docs now match the released
  example exactly.
- CI workflow triggered on `main`; canonical branch is `master`.
- Deployment notes still referred to the removed `webseit/` duplicate and an
  outdated page count; they now describe the canonical repository and the
  verified static export.

## [0.0.1] — 2026-12-21

### Added

- Complete English documentation set: getting started, concepts, guides
  (HTTP service, modular monolith, CLI, database, authentication, jobs,
  storage, AI/MCP, deployment, troubleshooting), and reference pages
  (capability catalog, CLI reference and source map, configuration, crate
  map, feature flags, glossary, source map, status and maturity).
- Engineering platform gates: Biome lint/format, strict TypeScript,
  dependency-cruiser architecture checks with negative tests, Knip dead-code,
  bundle budgets, Playwright axe/visual/network checks, Lighthouse CI,
  license inventory, Cargo metadata synchronization with drift detection.
- Generated version constants and Cargo metadata diagram from
  `scripts/sync-cargo-metadata.ts`.

[Unreleased]: https://github.com/axvora-rs/axvora-rs.github.io/compare/v0.0.1...HEAD
[0.0.1]: https://github.com/axvora-rs/axvora-rs.github.io/releases/tag/v0.0.1
