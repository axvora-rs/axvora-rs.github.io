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
| `bun run check` | All of the above |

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
