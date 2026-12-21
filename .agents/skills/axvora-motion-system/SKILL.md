---
name: axvora-motion-system
description: Add or change motion in the AXVORA website - reveals, hovers, marquees, diagrams, page transitions, or any animation/transition. Use to keep motion CSS-first, explainable, reduced-motion safe and inside the existing keyframe and easing vocabulary instead of adding animation libraries.
---

# AXVORA Motion System

Motion explains state, hierarchy, continuity or spatial change. It never exists to prove a
page is interactive.

## Read before animating

1. `src/styles/animations.css` - `kf-*` keyframes, `a-*` utilities and component classes
   (`a-rise`, `a-hero-line`, `a-node-pulse`, `a-scroll-x`, ...).
2. `src/styles/theme.css` - easing tokens (`--ease-expo-out`, `--ease-out-quart`).
3. `src/styles/globals.css` - the unlayered `prefers-reduced-motion` override that collapses
   every animation and transition.

## Rules

- Prefer CSS keyframes, transitions and the existing `a-*` classes. The `motion` package is
  present only for the vendored command palette; do not add new animation dependencies.
- Reuse the easing tokens and durations that already exist; do not invent a parallel set.
- Animate `transform` and `opacity` (compositor-friendly). Avoid animating layout properties
  (`width`, `height`, `top`, `margin`) unless there is no alternative.
- Every animation must have a complete static end state that reduced-motion users see.
- Do not gate content visibility on animation completion (no JS-required reveals).
- Stagger with `animation-delay` (see the landing hero), not with timers.
- Keep loops (marquee, beam, pulse) subtle and pause-free of input.
- Diagrams animate only to communicate flow or state; see the diagrams primitives.

## Verify

- Toggle reduced motion (`prefers-reduced-motion: reduce`) and confirm the page is complete
  and readable.
- Profile: no long tasks from animation; check the Lighthouse TBT budget
  (`bun run perf:lighthouse`).
- Visual changes go through the `axvora-visual-verification` skill; snapshots are compared
  with animations disabled.
