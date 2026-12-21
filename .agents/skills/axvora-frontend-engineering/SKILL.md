---
name: axvora-frontend-engineering
description: Implement or review code in the AXVORA website repository - Next.js App Router pages, React components, MDX documentation, scripts or configuration. Use for non-visual questions about file layout, TypeScript strictness, dependencies, Bun scripts, documentation authoring and the delivery gates of this repo.
---

# AXVORA Frontend Engineering

Next.js 16 App Router, React 19, Tailwind v4, next-intl, MDX. Instructions in `AGENTS.md`
and `docs/engineering-platform.md` are authoritative; this skill is a map, not a copy.

## Layout

- `src/app/[locale]/(app)/` - layout, landing page and docs routes.
- `src/content/en/` - MDX documentation; the sidebar and navigation are derived from it.
- `src/components/common/` - site chrome. `features/landing/` - the landing page.
  `features/docs/` - docs layout, sidebar, code blocks, diagrams. `ui/` - shadcn primitives.
- `src/lib/` - docs loader, shiki, site URL, capabilities, generated versions.
- `src/i18n/` - next-intl routing and messages. Only `en` is enabled; routes are prefixed.

## Rules

- Bun only: `bun install`, `bun run <script>`, `bunx`. Never npm, npx, yarn or pnpm.
- Strict TypeScript. Never weaken `strict`, Biome rules or CI checks to make a change pass.
- New dependencies need a measured justification; prefer the existing stack.
- Server Components by default; add `"use client"` only where interactivity requires it.
- Keep files small and focused; follow the surrounding naming and patterns.
- Do not edit generated files: `src/lib/generated/versions.ts` and
  `src/components/features/docs/diagrams/cargo-metadata.json`.

## Documentation authoring

- Add `.mdx` under `src/content/en/<section>/`; frontmatter needs `title`, `description`,
  and optionally `icon` (registered in `src/lib/lucide-icons.ts`), `order`, `tags`.
- Code fences need a Shiki language registered in `src/lib/shiki.ts`.
- Internal links are `/docs/...` (checked for existence and anchors by `docs:check`).
- The framework workspace version is `0.0.1` and is not published; use the git+rev form
  for `axvora` dependency snippets (the published crates.io line is separate). Never show
  a bare `axvora = "0.0.1"` dependency - `docs:check` rejects it.
- Document only what the implementation supports; mark partial or unverified capabilities.

## Gates

```bash
bun run check          # lint, format, types, architecture, knip, docs, CI config, tests
bun run build          # production build
bun run budget:check   # after build
bun run links:check:external   # opt-in external URLs (network)
```

`bun run check` is the delivery gate. Fix the code, never the gate.
