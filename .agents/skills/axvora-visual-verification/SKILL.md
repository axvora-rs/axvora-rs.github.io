---
name: axvora-visual-verification
description: Verify rendered AXVORA website changes before claiming completion - run and interpret Playwright accessibility, network-budget, sidebar and visual snapshot tests, cross-browser checks, Lighthouse budgets and bundle budgets, and decide whether a snapshot update is acceptable. Use whenever a change affects rendered output.
---

# AXVORA Visual Verification

A change is done when the rendered result is verified, not when the source looks right.
Evidence must be stated as pass, fail, blocked or not applicable - never assumed.

## Test surface

| Command | Covers |
| :--- | :--- |
| `bun run check` | Lint, format, strict types, architecture, dead code, docs integrity, CI config, unit tests |
| `bun run build` | Every route prerendered (MDX/diagram/import errors fail here) |
| `bun run budget:check` | JS/CSS budgets per route after build |
| `bun run test:visual` | Playwright: axe a11y, network budgets, sidebar behavior, visual snapshots |
| `PLAYWRIGHT_ALL_BROWSERS=1 bun run test:visual` | Adds Firefox and WebKit (skips visual snapshots there) |
| `bun run perf:lighthouse` | Lighthouse CI budgets (performance, a11y, SEO, LCP, TBT, CLS, bytes) |

The Playwright config (`playwright.config.ts`) serves the production build on port 3123.

## Snapshot policy

- `updateSnapshots: "none"`: a mismatch must fail; never let a run write a baseline.
- Only `bun run test:visual:update` may change snapshots, and only after a maintainer
  reviews the actual/expected/diff images in `test-results/`.
- Accept a snapshot only when the diff shows no regression: no missing content, no overlap,
  no clipping, no contrast loss. A pure rewrap or spacing shift can be accepted with a note.
- Visual baselines are platform- and font-metric-sensitive; the same content can rewrap.

## Before you report

1. State which commands ran, their exit status, and counts (pages, tests, scores).
2. If a browser or service is unavailable, say BLOCKED with the reason - do not substitute a
   compile check.
3. If visual snapshots changed, include the reviewed diff conclusion in your report.
4. Keep results in the final answer; do not claim a gate you did not run.
