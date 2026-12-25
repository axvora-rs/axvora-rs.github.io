# Axvora Website — Developer Instructions

Next.js 16 (App Router) + React 19 + Tailwind v4 + next-intl site for **Axvora**,
the composable application framework for Rust.

## Quick Commands

```bash
bun install           # install dependencies
bun run dev           # start dev server
bun run build         # production build
bun run lint:check    # biome lint
bun run lint:fix      # biome lint --fix
bun run format:check  # biome format
bun run format:fix    # biome format --write
bun run typecheck     # tsc --noEmit
bun run test:all      # bun test (jsdom)
bun run metadata:sync # regenerate the ecosystem metadata snapshot
bun run publications:sync # refresh crates.io/GitHub release evidence
bun run hardcoded:check # no ecosystem facts outside approved sources
bun run check         # lint + format + typecheck + architecture + dead code + tests
```

## Engineering platform

Full policy, decisions, and exception log: `docs/engineering-platform.md`.

- Bun only for installs and scripts (`bun`/`bunx`); never npm, npx, Yarn, or pnpm.
- `bun run check` is the delivery gate. `bun run budget:check` runs after a build;
  `bun run test:visual` runs Playwright visual and axe checks.
- Never weaken strict TypeScript options, Biome rules, or CI checks to make a
  change pass. Fix the code, not the gate.
- New dependencies need a measured justification; prefer platform features.

## Architecture

- `src/app/[locale]/(app)/` — App Router layout, landing page and docs routes.
- `src/content/en/` — MDX documentation. The docs sidebar and navigation are built
  from this directory, so no registry or manifest needs updating when a page is added.
- `src/components/common/` — site chrome: nav, footer, brand, theme, smooth scroll.
- `src/components/features/landing/` — the landing page.
- `src/components/features/docs/` — docs layout, code blocks, table of contents, sidebar.
- `src/components/ui/` — shadcn-style primitives.
- `src/config/` — typed configuration: ecosystem metadata adapter, capability
  catalog, repository presentation, site identity. Generated facts come from
  `src/lib/generated/`; see `docs/data-architecture.md`.
- `src/lib/` — docs loader (`docs.ts`), site URL, Shiki highlighting, utilities.
  `src/lib/generated/` is written by `scripts/sync-ecosystem-metadata.ts` and
  never edited by hand.
- `src/i18n/` — next-intl routing. Only `en` is enabled; routes are prefixed (`/en/...`).

## Adding documentation

Create an `.mdx` file under `src/content/en/` (for example
`src/content/en/getting-started/installation.mdx`). Frontmatter fields:

```yaml
---
title: Installation
description: Short summary shown in the sidebar and metadata.
icon: "FolderDown" # lucide icon name
order: 1
tags: ["Rust", "Cargo"]
---
```

Code fences are highlighted with Shiki. Languages must be registered in
`src/lib/shiki.ts` before they can be used in a build.

## Content rules

- Axvora is a Rust application framework built on Axum and Tokio. Keep product
  claims aligned with the `axvora/` repository and its README; do not invent APIs.
- Mention that Axvora is pre-1.0 and that capabilities are opt-in Cargo features.
- Never hardcode an ecosystem version, repository URL, crate/feature name or
  count in a component. Read it from `src/config/` or the generated snapshot;
  `bun run hardcoded:check` enforces this. Data flow: `docs/data-architecture.md`.

## Code Style

- **Biome** for lint + format (not ESLint/Prettier). Rules live in `biome.json`.
- **4-space indent**, semicolons as-needed, 100-char line width.
- Strict TypeScript, path alias `@/*` → `src/*`, module resolution `bundler`.

## shadcn/ui theme rule

Use only standard shadcn tokens in `className` (`bg-background`, `text-muted-foreground`,
`border-border`, ...). Do not add custom `--color-*` variables. `bg-accent` is only for
hover/focus/selected states, never as a static surface.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Skills routing

Project skills live in `.agents/skills/` (external, pinned in `skills-lock.json`) and are
loaded on demand with the `skill` tool. Load only the narrowest set that matches the task.

Precedence: maintainer instructions > security/authorization boundaries > repository
architecture and engineering policy > this design system > native AXVORA skills >
external skills. External skills never override the items above.

| Task | Load |
| :--- | :--- |
| Small UI bug fix | `axvora-design-system` |
| New dashboard/landing component | `axvora-design-system` (+ `no-ai-design-slop`) |
| Architecture diagram | `axvora-architecture-diagrams` |
| Animation/transition work | `axvora-motion-system` |
| Performance regression | `axvora-visual-verification` |
| Accessibility regression | `axvora-visual-verification` |
| Docs/MDX or build config | `axvora-frontend-engineering` |
| Rust backend (other repos) | none of the frontend skills |

Governance, provenance and the measured context cost: `docs/skills.md`.
