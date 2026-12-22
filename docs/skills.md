# Skills - provenance, routing and governance

Local agent skills for this repository: which external skills are installed, why, what the
native AXVORA skills contain, how tasks are routed, and what was verified. This document is
the governance record; `AGENTS.md` holds the short routing table.

## Sources and pins

| What             | Value                                                                                                                          |
| :--------------- | :----------------------------------------------------------------------------------------------------------------------------- |
| External source  | [`MengTo/Skills`](https://github.com/MengTo/Skills)                                                                            |
| Pinned revision  | `e822e1e038c94172ed35ecf986c81249795bb7a8` (recorded per skill in `skills-lock.json`)                                          |
| License          | MIT, copyright (c) 2026 Meng To. The upstream repository keeps the license text; these copies are local and not redistributed. |
| Install method   | `bunx skills add MengTo/Skills --skill <id> ... --agent opencode` (Bun only, project scope)                                    |
| Install location | `.agents/skills/<id>/` - a project compatibility source discovered by OpenCode                                                 |
| Restore          | `bunx skills install --frozen-lockfile`                                                                                        |
| Update           | `bunx skills check`, review, then `bunx skills update`                                                                         |

No skill was installed globally. The nine approved skills, `skills-lock.json`, `AGENTS.md`
and this document are versioned: `.gitignore` keeps agent state local but re-includes
`.agents/skills/` (`!.agents/skills/`). `.claude*` remains ignored. The lockfile contains
only the four approved upstream skills; stale entries for unrelated skill libraries were
pruned with `bunx skills remove`, so a frozen restore installs exactly the reviewed set.

## Upstream evaluation (MengTo/Skills @ e822e1e)

Decisions were made per skill on applicability to this website repository, overlap with
existing instructions, context cost and tool requirements.

| Skill                                                                                                          | Decision                                   | Reason                                                                                                                                                                                                                |
| :------------------------------------------------------------------------------------------------------------- | :----------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `no-ai-design-slop`                                                                                            | **Install**                                | Repo-agnostic design-quality gate; passive during UI work, complements the AXVORA design system without prescribing a new style. 118 lines, no tools.                                                                 |
| `image-to-code`                                                                                                | **Install, load only on explicit request** | Applicable only when a design image must become code. 1228 lines (~9k tokens) - too heavy for default loading, so routing loads it only when a task supplies a design image.                                          |
| `stitched-full-page-capture`                                                                                   | **Install, load only on explicit request** | The settled-viewport stitching technique is useful when a full-page capture of a lazy-loaded page is needed for design review. Ships one reviewed script (Playwright + `sips`/`ffmpeg`, no network calls of its own). |
| `html-to-interaction-prompts`                                                                                  | **Install, load only on explicit request** | Content-marketing workflow (turn HTML into an illustrated prompt article); not part of engineering, but explicitly requested and harmless when not loaded.                                                            |
| `audit-ai-design-slop`                                                                                         | Not installed                              | Review-only variant; `no-ai-design-slop` already covers review with the audit workflow described in its body.                                                                                                         |
| `editorial-tech`, `light-mode-paper-technical`, `technical-wireframe-info-layout`, `operational-enterprise-ai` | Not installed                              | Style-direction skills. AXVORA already has a fixed Lattice Editorial identity; adopting another direction would conflict with it.                                                                                     |
| `illustration-isometric-mono`                                                                                  | Not installed                              | General illustration style; diagrams here are code-driven from Cargo metadata, not illustrative art.                                                                                                                  |
| `animation-systems`, `optimize-web-animations`                                                                 | Not installed                              | The repo is CSS-first with an existing keyframe/easing vocabulary; `axvora-motion-system` encodes the local rules. Revisit if motion work grows beyond CSS.                                                           |
| `performance-profiling`                                                                                        | Not installed                              | The repo already has executable budgets (bundle budget, Lighthouse CI with LCP/TBT/CLS thresholds) that are stronger evidence than a generic profiling guide.                                                         |
| `iterate-until-verified`                                                                                       | Not installed                              | Overlaps with `axvora-visual-verification` and the documented evidence rules.                                                                                                                                         |
| `audit-reference-originality`                                                                                  | Not installed                              | No reference-copying workflow here; AXVORA's identity is its own.                                                                                                                                                     |
| `workflow-progress-screenshots`                                                                                | Not installed                              | Generic progress-screenshot workflow; Playwright visual tests already produce evidence per run.                                                                                                                       |
| `design-first-ui-prompting`                                                                                    | Not installed                              | Prompt-authoring helper for design generation; the design system skill is more specific.                                                                                                                              |

Security audit from `bunx skills add` (skills.sh / Snyk / Socket):

- `image-to-code`, `html-to-interaction-prompts`: low risk, 0 alerts.
- `no-ai-design-slop`: Snyk WARN MEDIUM (heuristic).
- `stitched-full-page-capture`: Socket WARN CRITICAL (`gptAnomaly` heuristic), Snyk WARN MEDIUM.

Manual review of the flagged content: the only executable file is
`stitched-full-page-capture/scripts/stitch_full_page_capture.mjs`. It parses arguments,
spawns `sips` and `ffmpeg`, and drives Playwright over the URLs listed in a manifest. It
contains no `eval`, no network requests of its own, and no destructive filesystem
operations. The demo HTML files contain no scripts. The alerts are heuristic, not
demonstrated vulnerabilities; the skills run with agent permissions only when loaded.

## Native AXVORA skills

Derived from this repository's actual conventions, not invented:

| Skill                          | Responsibility                                                                                                                  | Grounded in                                                                                   |
| :----------------------------- | :------------------------------------------------------------------------------------------------------------------------------ | :-------------------------------------------------------------------------------------------- |
| `axvora-design-system`         | Lattice Editorial visual rules: tokens, type roles, spacing, borders, signal color, icon registry, shadcn token constraints     | `src/styles/theme.css`, `themes/vercel.css`, `globals.css`, `src/components/ui/`, `AGENTS.md` |
| `axvora-motion-system`         | CSS-first motion, existing keyframes/easings, reduced-motion completeness, compositor-friendly properties                       | `src/styles/animations.css`, `theme.css`, `globals.css`                                       |
| `axvora-architecture-diagrams` | Data-driven docs diagrams, metadata refresh, accessibility, `primitives.tsx` reuse                                              | `src/components/features/docs/diagrams/*`, `scripts/sync-ecosystem-metadata.ts`               |
| `axvora-frontend-engineering`  | Project map, Bun-only tooling, strict TypeScript, MDX authoring rules, dependency policy, delivery gates                        | `AGENTS.md`, `docs/engineering-platform.md`, `package.json`, `scripts/check-docs.ts`          |
| `axvora-visual-verification`   | Playwright a11y/network/sidebar/visual snapshots, snapshot acceptance policy, Lighthouse and bundle budgets, evidence reporting | `playwright.config.ts`, `tests/visual/`, `lighthouserc.json`, `package.json`                  |

Native skills live next to the external ones in `.agents/skills/` so OpenCode discovers
them through the same project source.

## Security review and resolution

| Concern                                  | Finding                                                                                                                                                                                                                                | Resolution                                                                                      |
| :--------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------- |
| Prompt injection / indirect instructions | A scan of all nine skills for override language (`ignore previous`, `disregard`, system-prompt claims, hidden commands) found none. Skill text is advisory Markdown.                                                                   | Precedence rules in `AGENTS.md`; external skills cannot override repository policy.             |
| Executable scripts                       | One script (`stitched-full-page-capture/scripts/stitch_full_page_capture.mjs`). Reviewed: argument parsing, `sips`/`ffmpeg` spawn, Playwright scrolling. No `eval`, no network calls of its own, no destructive filesystem operations. | Never executed automatically; `skills:check` fails on any script not on the reviewed allowlist. |
| External dependencies                    | No skill adds a runtime dependency to the site. The script uses tools already present (Playwright, macOS `sips`, `ffmpeg`) and only when a human runs it.                                                                              | Documented here; nothing is added to `package.json`.                                            |
| Supply chain                             | Upstream is pinned to `e822e1e` (MIT). The CLI audit reported heuristic warnings (Socket `gptAnomaly`, Snyk medium) for the capture skill.                                                                                             | Pinned revision, committed content, lockfile consistency check, manual review recorded above.   |

## CI integrity check

`bun run skills:check` (`scripts/check-skills.ts`) runs as part of `bun run check`, so the
CI quality job enforces it. It verifies, offline:

- every skill directory has a `SKILL.md` with `name`, `description` and a non-empty body;
- every lockfile entry has a source, a `skillPath` and a 40-hex commit for GitHub sources;
- every locked skill is installed, and every installed external skill is locked;
- executable content is limited to the reviewed allowlist;
- the routing table in `AGENTS.md` references only installed skill IDs.

Negative tests: an unreviewed `evil.sh` and a deleted lockfile entry both fail the check,
and removing them restores a pass.

## Routing matrix

| Task                               | Primary                        | Optional / supporting |
| :--------------------------------- | :----------------------------- | :-------------------- |
| Small UI bug fix                   | `axvora-design-system`         | -                     |
| New dashboard or landing component | `axvora-design-system`         | `no-ai-design-slop`   |
| Landing-page design                | `axvora-design-system`         | `no-ai-design-slop`   |
| Animation improvement              | `axvora-motion-system`         | -                     |
| Architecture diagram               | `axvora-architecture-diagrams` | -                     |
| Accessibility regression           | `axvora-visual-verification`   | -                     |
| Performance regression             | `axvora-visual-verification`   | -                     |
| Docs page / MDX / build config     | `axvora-frontend-engineering`  | -                     |
| Rust backend in another repository | none                           | -                     |

Load the narrowest set. Do not load the whole library into a task.

## Instruction precedence

1. Explicit maintainer instructions.
2. Security and authorization boundaries.
3. Repository architecture and engineering policies (`AGENTS.md`, `docs/engineering-platform.md`).
4. The existing AXVORA design system.
5. Native AXVORA skills.
6. External skills and examples.

External skills never override a higher item. If an external skill recommends a different
font, palette, component library or dependency, the AXVORA system wins.

## Context cost (measured 2026-12-22)

Skills are advertised by ID, name and description; bodies load only on invocation.

| Metric                                 | Value                                                                     |
| :------------------------------------- | :------------------------------------------------------------------------ |
| Installed project skills               | 9 (4 external + 5 native)                                                 |
| Always-loaded catalog cost             | 3,264 characters of descriptions (~816 tokens) per step                   |
| Native skill bodies                    | 1,712-2,622 characters each (~430-660 tokens)                             |
| Largest external body                  | `image-to-code`, 35,764 characters (~9k tokens) - never loaded by default |
| All bodies loaded at once (worst case) | 70,788 characters (~17.7k tokens)                                         |
| `AGENTS.md` routing section            | +1,090 bytes (~280 tokens)                                                |

### Actual model input (measured from real headless runs)

| Measurement                                                         | Value                                           |
| :------------------------------------------------------------------ | :---------------------------------------------- |
| Total prompt tokens for a one-sentence task (input + cache read)    | 18,501                                          |
| Of that, cached prefix                                              | 1,664-18,816 reported as cache read across runs |
| Skill catalog from every documented OpenCode source on this machine | 81 skills, ~25,527 characters (~6.4k tokens)    |
| Cost of loading one skill (body + tool round trip)                  | +400 to +830 prompt tokens                      |
| Rust backend task (no skill)                                        | no skill loaded                                 |

The "~68k tokens" figure in the ecosystem `AGENTS.md` is **not reproducible here**: the
documented skill sources on this machine hold 81 advertised skills (~6.4k tokens), and a
complete trivial run measures 18.5k prompt tokens including tools and instructions. It may
come from a different machine with additional skill sources; do not plan around it without
re-measuring.

### Benchmark (2 tasks x with/without skill)

Same model, agent and repository; only the instruction to load a skill differs.

| Task                                         | With skill                                             | Without skill                 | Observation                                                  |
| :------------------------------------------- | :----------------------------------------------------- | :---------------------------- | :----------------------------------------------------------- |
| "May I add a custom `--color-*` variable?"   | correct, cited the exact token rule and allowed tokens | correct, cited the theme rule | AGENTS.md already carries the rule; the skill adds precision |
| "First `##` heading of axvora-motion-system" | `Read before animating`                                | `Read before animating`       | Small task; the model can recover it from the repo           |

Conclusion: for small tasks the always-loaded repository instructions already carry most
of the behavior; skills pay off as precision and procedure on larger tasks, at a measured
cost of a few hundred tokens per invocation. No further context optimization is justified:
the project layer is under 5% of a run's prompt, and hiding rarely used skills would save
only ~140 tokens while breaking upstream file integrity.

## Verification evidence (2026-12-22)

- **Discovery:** a fresh headless OpenCode session in this directory
  (`opencode run --agent build`) listed all five native IDs:
  `axvora-architecture-diagrams, axvora-design-system, axvora-frontend-engineering,
  axvora-motion-system, axvora-visual-verification`.
- **Invocation:** a headless session loaded `axvora-design-system` and `no-ai-design-slop`
  with the skill tool and quoted their first `##` headings exactly
  (`Read before designing`, `Core Judgment`).
- **Routing:** a headless session mapped nine representative tasks correctly:
  (a) Rust backend typo -> none; (b) hero animation -> `axvora-motion-system`;
  (c) crate-map diagram -> `axvora-architecture-diagrams`; (d) docs page ->
  `axvora-frontend-engineering`; (e) sidebar spacing bug -> `axvora-design-system`;
  (f) new dashboard component -> `axvora-design-system, no-ai-design-slop`;
  (g) new landing section -> `axvora-design-system, no-ai-design-slop`;
  (h) command-palette a11y regression -> `axvora-visual-verification`;
  (i) Lighthouse regression -> `axvora-visual-verification`.
- **Clean checkout (commit `be7aec8`, fresh clone):** `bun install --frozen-lockfile`
  passed, `bun run check` passed, and a fresh headless session listed all five native IDs.
  After deleting `.agents/skills`, `bunx skills install --frozen-lockfile` restored exactly
  the four locked upstream skills.
- **Not repeatable in the authoring session:** the current session's catalog is fixed at
  startup, so newly installed skills are only invocable from a new session; the headless
  runs above are that evidence.
