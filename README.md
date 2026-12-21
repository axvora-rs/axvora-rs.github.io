# Axvora Website

The marketing and documentation site for **Axvora**, the composable application
framework for Rust.

## Stack

- Next.js 16 (App Router)
- React 19
- Tailwind CSS v4
- next-intl
- Shiki for code highlighting
- Biome for lint and formatting
- Vitest for tests

## Getting started

```bash
bun install
bun run dev
```

The dev server runs at [http://localhost:3000](http://localhost:3000). The root
redirects to `/en`.

## Scripts

| Command | Description |
| --- | --- |
| `bun run dev` | Start the development server |
| `bun run build` | Production build |
| `bun run start` | Serve the production build |
| `bun run lint:check` | Biome lint |
| `bun run format:check` | Biome format check |
| `bun run typecheck` | TypeScript check |
| `bun run test:all` | Run Vitest |
| `bun run check` | Lint, format, types, architecture, dead code, docs, CI config, tests |
| `bun run budget:check` | JS/CSS bundle budgets (after build) |
| `bun run test:visual` | Playwright visual, axe and network-budget checks |
| `bun run perf:lighthouse` | Lighthouse CI (lab) |
| `bun run metadata:sync` | Regenerate Cargo metadata + version constants |
| `bun run metadata:check:strict` | Drift check against pinned ecosystem revisions |
| `bun run links:check:external` | Opt-in external URL check (needs network) |

## Deployment

GitHub Pages via `.github/workflows/deploy-pages.yml` (static export,
`AXVORA_STATIC_EXPORT=1`). See [`docs/deployment.md`](./docs/deployment.md)
for the procedure, URL compatibility and rollback. The Node-server build
(`bun run build && bun run start`) remains supported for container/Vercel
hosting.

## Project layout

```
src/
├── app/[locale]/(app)/   # layout, landing page, docs routes
├── components/          # common chrome, docs, landing, ui primitives
├── content/en/          # MDX documentation
├── i18n/                # next-intl routing and messages
├── lib/                 # docs loader, shiki, utils
└── styles/              # Tailwind entry and theme tokens
```

Documentation pages are plain `.mdx` files under `src/content/en/`. The sidebar,
navigation and search metadata are derived from that directory.

## License

Apache-2.0. See [LICENSE.md](./LICENSE.md).
