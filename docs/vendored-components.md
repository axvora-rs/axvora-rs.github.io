# Vendored and adapted components

Provenance for third-party UI code in this repository. Local modifications are
kept compatible with the surrounding design system.

| Path                                                | Upstream                                                                     | Licence               | Local modifications                                                              |
| --------------------------------------------------- | ---------------------------------------------------------------------------- | --------------------- | -------------------------------------------------------------------------------- |
| `src/components/ui/**`                              | [shadcn/ui](https://ui.shadcn.com) primitives                                | MIT                   | Tailwind v4 token usage, local variants, and `cva` APIs                          |
| `src/hooks/use-mobile.ts`                           | shadcn/ui                                                                    | MIT                   | Generated hook, unchanged in behaviour                                           |
| `src/components/features/landing/Terminal.tsx`      | Magic UI Terminal                                                            | MIT                   | Reduced-motion handling and an always-present, screen-reader-readable transcript |
| `src/components/features/landing/LifecycleList.tsx` | Magic UI AnimatedList                                                        | MIT                   | Adapted to the documented host startup sequence                                  |
| `src/components/features/landing/AnimatedBeam.tsx`  | Magic UI AnimatedBeam                                                        | MIT                   | Adapted hairline path between elements                                           |
| `src/components/arc/**`                             | [Arc UI](https://uiarc.dev) ([source](https://github.com/kuratlielia/uiarc)) | MIT (free components) | Heavily adapted; `src/styles/arc-scope.css` scopes its tokens to the site theme  |

## Arc UI upstream revisions

Verified against the public repository on 2026-12-21. "Closest" means the
content comparison was inconclusive, so no revision is claimed.

| Local file                                                      | Upstream path                                                    | Revision                                                | Evidence                                                                                                   |
| --------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `src/components/arc/command-palette/command-palette.tsx`        | `registry/components/command-palette/command-palette.tsx`        | `df3a600fd9ffca85ec8607438b599a4408ab8562` (2026-10-28) | 17 changed lines after local adaptation                                                                    |
| `src/components/arc/command-palette/command-palette.module.css` | `registry/components/command-palette/command-palette.module.css` | `df3a600fd9ffca85ec8607438b599a4408ab8562`              | 5 changed lines                                                                                            |
| `src/components/arc/motion-tokens.ts`                           | `registry/motion-tokens.ts`                                      | `d2db2a9ace9bb9f102461a0c93c2b618ac16ee10` (2026-10-21) | 10 changed lines                                                                                           |
| `src/components/arc/tree-view/tree-view.tsx`                    | `registry/components/tree-view/tree-view.tsx`                    | Not established                                         | Rewritten locally (CSS transitions instead of Motion); closest upstream revision differs by 373 lines      |
| `src/components/arc/tree-view/tree-view.module.css`             | `registry/components/tree-view/tree-view.module.css`             | Not established                                         | Closest candidate `7238f98196b147a8d50ce467abcbad310d4d8414` differs by 18 lines; the TSX cannot be pinned |
| `src/styles/arc-scope.css`                                      | `registry/foundation.css`                                        | Not established                                         | Adapted token scope; closest candidate differs by 211 lines                                                |

## Tree view provenance

- **Upstream:** `kuratlielia/uiarc`, `registry/components/tree-view/tree-view.tsx`
  and `tree-view.module.css`, published at <https://uiarc.dev>.
- **Licence:** MIT (Arc UI free components), copyright 2026 Elia Kuratli. The
  full MIT notice is reproduced below.
- **Attribution:** keep the copyright line and MIT notice with the component in
  this repository and in any distribution that includes it.
- **Local modifications:** rewritten to use CSS transitions instead of Motion
  (upstream declares `motion`), keyboard/focus behaviour adapted, tokens scoped
  through `src/styles/arc-scope.css`, and file paths moved under
  `src/components/arc/tree-view/`.
- **Exact revision:** not established. The upstream repository has no tags and
  the closest content match still differs by 373 lines (TSX) and 18 lines
  (CSS). No revision identifier is claimed.

## Arc UI licence notice

Arc UI's free components are MIT licensed. Verified against
<https://uiarc.dev/license> and the component pages for Command palette, Tree
view and Code block on 2026-12-21. Copyright (c) 2026 Elia Kuratli.

```text
MIT License

Copyright (c) 2026 Elia Kuratli

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Required follow-up

- **Arc upstream revision.** Resolved where verifiable against the upstream
  history (31 commits, no tags): the command palette TSX and CSS best-match
  commit `df3a600` (2026-10-28), and `motion-tokens.ts` best-matches
  `d2db2a9` (2026-10-21, 10 changed lines: locally tuned durations and spring
  presets). The tree view and `arc-scope.css` are heavily rewritten (closest
  content match differs by 373 and 211 lines), so no exact revision is claimed;
  record one when they are next updated.
- When updating a vendored component, record the upstream version and re-check
  the local modification column.
