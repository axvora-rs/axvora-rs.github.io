---
name: axvora-architecture-diagrams
description: Create or edit the editorial architecture diagrams embedded in AXVORA documentation - crate maps, repository maps, lifecycle, communication or security diagrams under src/components/features/docs/diagrams. Use when a docs page needs a diagram, a diagram needs data or layout changes, or the Cargo metadata artifact must be refreshed.
---

# AXVORA Architecture Diagrams

Diagrams are code, data-driven, and part of the documentation contract. They are not
decorative images.

## Structure

| File | Owns |
| :--- | :--- |
| `sources.ts` | The single list of ecosystem repositories and groups. The metadata synchroniser reads it. |
| `cargo-metadata.json` | Generated Cargo metadata artifact (packages, features, first-party dependencies). Never edit by hand. |
| `data.ts` | Joins sources with the metadata artifact for diagrams. |
| `primitives.tsx` | Shared editorial diagram primitives: nodes, edges, labels, legends, composition-root styling. |
| `architecture.tsx`, `lifecycle.tsx`, `communication.tsx`, `security.tsx`, `repositories.tsx` | Area-specific diagrams exported for MDX. |

## Rules

- Reuse `primitives.tsx`. Do not restyle a diagram locally with new colors, radii or shadows.
- Keep diagram text honest: a capability shown is not proof it is production-ready. Use the
  conceptual/optional legend language that already exists.
- The crate list must match real packages. `docs:check` validates `axvora-*` references
  against the metadata artifact, and `metadata:check:strict` validates the artifact in CI.
- To refresh metadata after Cargo changes: `bun run metadata:sync` (needs the sibling
  checkouts; `AXVORA_ECOSYSTEM_ROOT` can point elsewhere). Review the diff before keeping it.
- Diagrams must be accessible: real text, no text baked into images, sufficient contrast in
  both themes, and no meaning conveyed by color alone.
- Register any new diagram export where the MDX page imports it; MDX imports are checked by
  `docs:check`.

## Verify

- `bun run docs:check` (imports and crate references).
- `bun run build` - every diagram page is prerendered, so a broken import fails here.
- Playwright a11y covers every page that renders a diagram
  (`tests/visual/a11y.spec.ts`); run it through `axvora-visual-verification` when the
  diagram changes.
