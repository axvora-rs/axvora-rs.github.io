# Website deployment (GitHub Pages)

Canonical repository: `axvora-rs/axvora-rs.github.io` (branch `master`).
Domain: `https://axvora-rs.github.io`. The `webseit/` working copy is the
pre-consolidation duplicate and must not be developed in (see
`CONSOLIDATION.md` in that directory).

## How it deploys

`.github/workflows/deploy-pages.yml` runs on push to `master`:

1. `bun install --frozen-lockfile --ignore-scripts` (Bun 1.5.0, pinned actions).
2. `AXVORA_STATIC_EXPORT=1 bun run build` — `next.config.ts` honours the env
   var with `output: "export"` and drops `redirects()` (unsupported in export).
3. Redirect shims are written into `out/`: `/` → `/en`,
   `/docs` → `/en/docs/getting-started/installation`, plus `out/.nojekyll`.
4. `actions/upload-pages-artifact` + `actions/deploy-pages` publish `out/`.

Prerequisite (one-time, repository settings): Pages source must be
**GitHub Actions**. Until it is switched, Pages keeps serving the branch
(Jekyll-rendered README) — the switch is a maintainer decision, not
automatic.

## URL compatibility

- `/` → `/en` (shim; the Node-server build uses `redirects()` instead).
- `/en`, `/en/docs/...` — unchanged.
- `/docs` → installation page (shim).

## Rollback

- Code rollback: revert the deploy commit on `master`; the workflow
  redeploys the previous export. No data migration is involved.
- Source rollback: in repository settings, switch Pages source back to the
  branch. The previous Jekyll rendering returns as-is.
- The Node-server deployment (`bun run build && bun run start`, e.g. on a
  container host or Vercel) remains fully supported and needs no shims.

## Verification (local, 2026-12-21)

`AXVORA_STATIC_EXPORT=1 bun run build` succeeds (44+ static pages); the
exported tree serves `/en`, docs pages, `/sitemap.xml` and `/robots.txt`
correctly under a static file server. GitHub-hosted execution is unverified
until the first workflow run on `master`.
