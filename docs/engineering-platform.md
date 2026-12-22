# Engineering platform

How this repository is built, checked, and kept honest. The short version lives
in `AGENTS.md`; the rule-by-rule mapping is in `rule-enforcement-matrix.md`.

## Verified stack

Versions confirmed from the installed toolchain (December 2026):

| Concern                          | Tool                                | Version         |
| -------------------------------- | ----------------------------------- | --------------- |
| Package manager / script runtime | Bun                                 | 1.5.0           |
| Framework                        | Next.js (App Router, Turbopack)     | 16.5.3          |
| UI                               | React / React DOM                   | 19.3.1          |
| Language                         | TypeScript (JS compiler)            | 7.1.2           |
| Lint + format                    | Biome                               | 2.6.11          |
| CSS                              | Tailwind CSS                        | 4.3.5           |
| Unit tests                       | Vitest                              | 5.1.2           |
| Browser tests                    | Playwright                          | 1.66.1          |
| Accessibility                    | axe-core via `@axe-core/playwright` | 4.14.1          |
| Dead code / deps                 | Knip                                | 6.57.0          |
| Architecture                     | dependency-cruiser                  | 18.9.1          |
| Performance                      | Lighthouse / Lighthouse CI          | 13.9.1 / 0.18.0 |
| Server-only boundary             | `server-only`                       | 0.0.1           |

`bun.lock` is the single lockfile and is committed. CI always installs with
`bun install --frozen-lockfile --ignore-scripts`; npm, npx, Yarn, and pnpm are
not used. Declared browser targets: Chrome/Edge/Firefox 111+, Safari 16.4+.

## Decisions and why

### Biome stays the single lint/format authority

Oxlint was evaluated and run. Biome remains because one tool covers
TypeScript/TSX, CSS, JSON, and MDX formatting plus linting with the Next.js,
React, and type-aware domains enabled. Adding Oxlint would duplicate lint
responsibility (explicitly prohibited) and Oxfmt has no CSS/MDX coverage.
Ultracite is a Biome configuration preset, not a separate engine. Measured
cost of the current gate: ~25 ms for 130+ files.

### TypeScript is strict, but still the conventional compiler

`typescript@7.1.2` in this checkout ships the JavaScript compiler (`lib/tsc.js`),
not a native Go binary, so there is no native compiler to switch to.
Strictness is enforced instead: `strict`, `noUncheckedIndexedAccess`,
`exactOptionalPropertyTypes`, `noImplicitOverride`, `noFallthroughCasesInSwitch`,
`noUncheckedSideEffectImports`, and `forceConsistentCasingInFileNames`.

### Next.js defaults are kept

- Server Components by default; client boundaries are per-component.
- Turbopack is the build engine in Next 16 and produced the verified build.
- React Compiler is **not** enabled: it is not installed, and enabling it would
  add a dependency without a measured rendering benefit. Revisit with a
  before/after profile.
- SWC remains the transform layer shipped with Next.js.

### Server/client boundaries are compile-time checked

`server-only` is imported by modules that read the filesystem or server
environment (`docs.ts`, `import-doc.ts`, `shiki.ts`, `site-url.ts`, `env.ts`).
The production build fails if a Client Component imports any of them.

### Client JavaScript is measured, not assumed

Two measured reductions took the first-load payload from 514–525 KB to
307–319 KB gzip:

1. **Explicit Lucide registry** (`src/lib/lucide-icons.ts`). Indexing
   lucide-react's `icons` record bundled the entire catalogue because a dynamic
   lookup cannot be tree-shaken. Only the 36 icons referenced by documentation
   frontmatter are imported now.
2. **Removed `react-icons`.** Its four usages were replaced with Lucide glyphs
   and a small first-party GitHub mark, so the dependency is gone.

Coverage profiling also showed several chunks with 9–46% of their bytes
executed; those are the next reduction targets.

### Architecture is self-verifying

`arch:check` asserts that every first-party source file was cruised (guarding
against dependency-cruiser silently degrading) and `arch:test` runs negative
fixtures for static, dynamic, type-only, alias, circular, route, and vendored
imports. Both were proven necessary: the first version of the wrapper reported
success without applying rules because the programmatic API defaults to
`validate: false`.

## Measured baseline (December 2026)

| Metric                                     | Value                                                           |
| ------------------------------------------ | --------------------------------------------------------------- |
| Full gate (`bun run check`)                | ~2 s                                                            |
| Unit tests                                 | 8 files / 75 tests                                              |
| Production build                           | succeeds, 42 static routes                                      |
| First-load JS (HTML-derived)               | 232.9–248.0 KB gzip                                             |
| First-load JS (browser network)            | 197.4–213.5 KB transferred (Brotli)                             |
| CSS (HTML-derived / browser)               | 20.8 / 22.6 KB                                                  |
| Lighthouse (production server, mobile lab) | Performance 100, Accessibility 100, Best Practices 100, SEO 100 |
| LCP / CLS / TBT                            | 1054 ms / 0 / 26 ms                                             |
| Transferred bytes / long tasks             | 551 KB / 3                                                      |
| axe WCAG 2.2 A/AA                          | 18 passed (desktop + mobile)                                    |

The JS numbers are a **ratchet**, not a target: the original 180 KB figure
assumed from the Turbopack bootstrap manifest was wrong because it omitted most
chunks. The browser cross-check is the source of truth. Enforced budgets are
250 KB JS and 30 KB CSS (static, per-asset gzip), plus 220 KB JS and 24 KB CSS
transferred in the Playwright network test.

Lighthouse numbers are laboratory measurements (mobile emulation), not field
Core Web Vitals. INP compliance is not claimed.

## Automated governance

See `rule-enforcement-matrix.md` for the full rule → mechanism → command map.
The local delivery gate is:

```sh
bun run check          # lint, format, types, architecture, dead code, docs, CI config, metadata guard, unit tests
bun run build
bun run budget:check   # JS + CSS budgets from the production HTML
bun run metadata:check:reproducible # committed snapshot vs committed ecosystem HEADs
bun run perf:lighthouse # lab performance, manual/CI dispatch
```

Ecosystem facts have one pipeline: Cargo workspaces, the coordinator manifest
and `package.json` feed `scripts/sync-ecosystem-metadata.ts`, which writes the
validated snapshot under `src/lib/generated/`. Components read `src/config/`.
`hardcoded:check` rejects a version, URL, count, crate or feature literal
outside those approved sources, and `hardcoded:test` proves each rule fires on a
deliberate violation. Details: `data-architecture.md`.

## Known limitations and exceptions

Each exception has an owner (`frontend maintainers`) and a review date
(2027-03-31) unless resolved earlier.

- **dependency-cruiser + TypeScript 7.1.** dependency-cruiser assumes TS ≥ 7 is
  the native compiler and warns when `typescript/sync` is absent. The coverage
  assertion proves all 145 modules are still cruised. Re-check when
  dependency-cruiser supports the classic TS 7 API.
- **JS payload.** 197.4 KB transferred for `/en` and 213.5 KB for docs
  (220 KB network gate); 232.1 KB and 247.7 KB per-asset gzip (250 KB static
  gate). The budget is a ratchet, not a claim that the payload is optimal.
- **Visual regression baselines.** Nine candidates await approval: seven
  changed screenshots (landing light desktop/mobile, landing dark desktop, docs
  introduction light/dark desktop/mobile) and two missing baselines (command
  palette light mobile, landing dark mobile). Nothing was accepted;
  `test:visual` stays manual. Playwright auto-writes a missing baseline on first
  run, so the two new files were deleted again after inspection.
- **Cross-browser.** Chromium, Firefox and WebKit are installed and were
  validated for diagram layout and axe accessibility in both themes. The full
  visual matrix still runs in CI with `PLAYWRIGHT_ALL_BROWSERS=1`.
- **LGPL dependency — resolved for the Pages deployment (2026-12-21).**
  `@img/sharp-libvips-*` (LGPL-3.0-or-later) enters only as Next.js's
  _optional_ `sharp` dependency. This site imports `next/image` nowhere, and
  the deployed static-export artifact (`out/`) contains zero native files
  (`.node`, `sharp` or `vips`), so libvips is not distributed and no LGPL
  obligations arise from publishing the site. Full evidence:
  `docs/licensing.md`. Re-assess before ever enabling image optimization or
  shipping a `node_modules` copy.
- **Arc provenance.** Verified: Arc UI (`https://uiarc.dev`, source
  `github.com/kuratlielia/uiarc`), free components under MIT, copyright 2026
  Elia Kuratli. The MIT notice and the verifiable upstream revisions are in
  `vendored-components.md`; the tree view and token stylesheet remain
  unpinnable after local rewrites.
- **Global `overflow-x-hidden`.** Resolved: no global overflow hiding remains.
  The actual defects (non-wrapping nav, page title, inline code and code blocks
  at 200% text) were fixed instead.
- **Independent 200% text probe (2026-12-21).** WCAG 1.4.10 reflow passes at
  320 CSS px with 100% text on the checked routes (no page-level horizontal
  scroll). At 200% text, however, the docs toolbar still extends 39-105 px past
  a 1280 px viewport and the landing hero line and install command clip; the
  code blocks and tables scroll inside their own containers as intended. This
  residual needs a maintainer decision before claiming WCAG 1.4.4 closure.
- **Secret scanning** runs in CI via the gitleaks container; it is not part of
  the local gate.
