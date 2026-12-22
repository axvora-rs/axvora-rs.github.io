# Release checklist

Prepared 2026-12-21 for release candidate acceptance. Architecture,
dependencies, design and toolchain are frozen: no refactoring, upgrades,
design changes or speculative optimization were performed.

## Release metadata identity

| Identity            | Value    | Authoritative source                     |
| ------------------- | -------- | ---------------------------------------- |
| Workspace packages  | `0.0.1`  | Cargo package metadata (`axvora` facade) |
| Workspace release   | `v0.0.1` | GitHub releases in `axvora-rs/*`         |
| Published crates.io | `0.2.0`  | crates.io API (`axvora`, also `0.1.0`)   |
| Documentation site  | `0.0.1`  | `package.json`, released independently   |

The workspace and documentation values are generated into
`src/lib/generated/ecosystem.json` (with the client projection in `facts.ts`) by
`scripts/sync-ecosystem-metadata.ts`. The published and remote values are
captured into `src/lib/generated/publications.json` by
`scripts/sync-publication-metadata.ts`. The files are never edited by hand.

- Pinned-revision verification (2026-12-21 03:01): `metadata:check:strict`
  passed against the ecosystem checkouts at the pinned commits in
  `.github/workflows/test.yml` - 13 repositories, 35 packages, framework
  `0.0.1`, docs `0.0.1`.
- **Uncommitted upstream manifest drift (reported separately, not overwritten):**
  `axvora/apps/cli/Cargo.toml` adds `crypto-config`/`axvora-crypto` and
  `runtime/crates/axvora-host/Cargo.toml` adds `oidc` in the local working tree.
  `metadata:check:local` therefore exits 1 against those dirty checkouts; most
  other repositories only have a modified `Cargo.lock`, which `--no-deps`
  metadata ignores. Framework versions were not changed.

## Reproducible Lighthouse verification

Production build served with `bun run start -- -p 3130`; LHCI config identical
to `lighthouserc.json` except the URLs/port and `numberOfRuns: 5`. Same Chrome,
headless mobile defaults, assertions and server artifact for every run.

| URL   | Metric        | Min     | Median | Max    | Individual runs                   |
| ----- | ------------- | ------- | ------ | ------ | --------------------------------- |
| `/en` | Performance   | 1.00    | 1.00   | 1.00   | 1.00, 1.00, 1.00, 1.00, 1.00      |
| `/en` | Accessibility | 1.00    | 1.00   | 1.00   | 1.00, 1.00, 1.00, 1.00, 1.00      |
| `/en` | LCP (ms)      | 1203    | 1204   | 1209   | 1208, 1204, 1204, 1203, 1203      |
| `/en` | TBT (ms)      | 2       | 3      | 8      | 8, 2, 3, 2, 2                     |
| `/en` | CLS           | 0       | 0      | 0      | 0, 0, 0, 0, 0                     |
| docs  | Performance   | 1.00    | 1.00   | 1.00   | 1.00, 1.00, 1.00, 1.00, 1.00      |
| docs  | Accessibility | 0.93    | 1.00   | 1.00   | 1.00, 1.00, 1.00, **0.93**, 1.00  |
| docs  | LCP (ms)      | 1052    | 1053   | 1056   | 1053, 1056, 1052, 1053, 1052      |
| docs  | TBT (ms)      | 0       | 2      | 6      | 2, 6, 2, 0, 2                     |
| docs  | CLS           | 0       | 0      | 0      | 0, 0, 0, 0, 0                     |
| docs  | Total bytes   | 35.8 KB | 432 KB | 432 KB | 432, 432, 432, **35.8**, 432 (KB) |

`bunx lhci autorun --config=/tmp/lighthouserc-5.json` exit code 0; all LHCI
assertions passed. Raw summary: `design-review/release-candidate/lighthouse-summary.json`.

**Cold-run discrepancy.** The initial cold run reported LCP 3464 ms and
accessibility 0.93 on the docs page. In the five-run series, one docs run
reproduced the accessibility symptom (0.93) with only 35.8 KB loaded instead of
432 KB: the network log shows HTTP 500 responses for font and CSS assets. That
is an incomplete asset delivery, not a stable page property - the other nine
runs loaded fully and scored LCP 1052-1209 ms and accessibility 1.00. The
outlier is kept in the table above rather than discarded. No speculative
optimization was made.

**CI equivalence.** `.github/workflows/test.yml` runs the same two URLs with the
same assertions against a production `next start` after `bun run build`, in
headless Chrome with Lighthouse's default mobile settings. Differences: CI is
`ubuntu-latest` with `numberOfRuns: 1`; this measurement is macOS arm64 with
five runs and a pre-started server. The `performance` job now runs on every pull
request, and `ci:validate` enforces that.

## Deployment artifact verification

The distributable is the standard Next production server output (`.next` plus
the runtime `node_modules`); `next.config.ts` sets no `output: "standalone"` or
`export`.

| Check                        | Evidence                                                                                                                                                  |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Runtime dependency contents  | 24 direct production dependencies in `package.json`; 18 files traced in `.next/required-server-files.json`                                                |
| Native binaries              | 11 platform `.node` files in the Bun install store (SWC, oxc, Tailwind oxide, lightningcss, parcel watcher, fsevents, sharp-darwin); none under `.next`   |
| sharp / libvips in `.next`   | 0 files (`find .next -iname "*sharp*" -o -iname "*vips*"`)                                                                                                |
| sharp in JavaScript          | 0 client chunks reference sharp; 0 source files import `next/image`                                                                                       |
| Optional dependency behavior | `sharp` is an optional dependency of `next`; Bun supports `bun install --omit=optional`, so a deployment can omit it                                      |
| License notices in artifact  | 0 license/notice files in `.next`; inventory from `license:check` covers 842 packages (MIT, ISC, Apache-2.0, BSD, MPL-2.0, LGPL-3.0-or-later, and others) |
| Deployment reproducibility   | `bun.lock` with integrity hashes, frozen installs, SHA-pinned GitHub actions, pinned ecosystem revisions, fixed build command                             |

No legal approval is claimed. Whether a deployment must ship third-party
notices, and the LGPL obligations if image optimization is ever enabled, remain
maintainer/legal decisions (`docs/engineering-platform.md`).

## Component provenance

Arc UI (`https://uiarc.dev`, `github.com/kuratlielia/uiarc`), MIT, copyright
2026 Elia Kuratli. Command palette: upstream `df3a600` (2026-10-28). Motion
tokens: `d2db2a9` (2026-10-21). Tree view: upstream source and licence are
identified, local modifications are documented (CSS transitions instead of
Motion, scoped tokens, adapted keyboard behaviour), but the exact upstream
revision is **not established** - the closest content match differs by 373 TSX
lines and 18 CSS lines. Full evidence: `docs/vendored-components.md`.

## Final acceptance evidence

| #   | Exact command                                                           | Exit | Result            | Scope / evidence                                                                                      |
| --- | ----------------------------------------------------------------------- | ---- | ----------------- | ----------------------------------------------------------------------------------------------------- |
| 1   | `bun run check`                                                         | 0    | PASSED            | Lint, format, strict types, architecture, Knip, docs, CI config, 64 tests (`/tmp/check-release2.log`) |
| 2   | `bun run build`                                                         | 0    | PASSED            | 44 static pages                                                                                       |
| 3   | `bun run budget:check`                                                  | 0    | PASSED            | 37 routes; docs 247.7/250 KB JS, 20.8/30 KB CSS                                                       |
| 4   | `bunx playwright test a11y.spec.ts network-budget.spec.ts`              | 0    | PASSED            | 58 passed, 4 skipped by suite config; network docs 213.4 KB, `/en` 197.5 KB JS, 22.6 KB CSS           |
| 5   | `bunx playwright test visual.spec.ts --project=desktop -g introduction` | 1    | FAILED (expected) | 2 snapshot mismatches; actual/expected/diff in `design-review/release-candidate/snapshots/`           |
| 6   | `AXVORA_ECOSYSTEM_ROOT=<pinned> bun run metadata:check:strict`          | 0    | PASSED            | Pinned ecosystem metadata                                                                             |
| 7   | `bun run metadata:check:local`                                          | 1    | FAILED (drift)    | Dirty upstream manifests, reported above                                                              |
| 8   | `bunx lhci autorun --config=/tmp/lighthouserc-5.json`                   | 0    | PASSED            | 10 runs, assertions green                                                                             |
| 9   | `bun run license:check`                                                 | 0    | PASSED            | 842 packages, no unknown/disallowed licences; LGPL item assessed                                      |
| 10  | `bun audit`                                                             | 0    | PASSED            | 944 packages, no vulnerabilities                                                                      |
| 11  | `bun run docs:check`                                                    | 0    | PASSED            | 34 files, 39 links, 11 imports, 22 dependency versions                                                |
| 12  | `bun run ci:validate`                                                   | 0    | PASSED            | 6 jobs, all gates present                                                                             |
| 13  | `bun run perf:lighthouse`                                               | -    | NOT EXECUTED      | Requires port 3000; ran the equivalent LHCI config on port 3130 (row 8)                               |
| 14  | gitleaks secret scan                                                    | -    | NOT EXECUTED      | CI container only                                                                                     |
| 15  | Full Firefox/WebKit visual matrix                                       | -    | NOT EXECUTED      | CI with `PLAYWRIGHT_ALL_BROWSERS=1`; axe was run in all three engines                                 |
| 16  | Full `bun run test:visual` suite                                        | -    | NOT EXECUTED      | Only the two affected snapshots were run to avoid writing unrelated baselines                         |

Cross-browser axe (temporary script, all nine diagram pages, light and dark):
0 violations in Chromium, Firefox and WebKit. Responsive coverage: layout
validated at 320, 390, 768, 1024, 1280, 1440, 1920, 2560 and 5120 px in light
and dark, plus 200% text and 320 px reflow with no page overflow.

## Visual acceptance package (APPROVAL REQUIRED)

`design-review/release-candidate/` contains the 18 diagram candidates, and the
expected/actual/diff images for both failing documentation snapshots:
`docs-introduction-light-desktop-darwin.png` and
`docs-introduction-dark-desktop-darwin.png`. See its README for the intentional
changes and coverage. **Nothing is approved.** A maintainer must explicitly
authorise `bun run test:visual:update`; it was not run.

## Remaining maintainer decisions

1. **APPROVAL REQUIRED:** accept or reject the two documentation baselines.
2. **APPROVAL REQUIRED:** legal sign-off for third-party notices and LGPL
   obligations if the deployment ever includes libvips/image optimization.
3. **EXTERNAL BLOCKER:** exact Arc tree-view upstream revision (not verifiable).
4. **EXTERNAL BLOCKER:** commit or discard the local Rust manifest changes
   before local metadata regeneration is meaningful.

No commit, push, tag, release, deployment or snapshot approval was performed.
