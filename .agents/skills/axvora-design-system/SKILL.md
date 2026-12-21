---
name: axvora-design-system
description: Apply the AXVORA Lattice Editorial design system when creating or changing any UI in the axvora-rs.github.io website - landing sections, docs chrome, components, layout, typography, color or spacing. Use before choosing visual direction or writing Tailwind classes so the result stays inside the existing token system instead of inventing a new style.
---

# AXVORA Design System

The identity is **Lattice Editorial**: a technical, print-inspired layout built from
hairline rules, a warm signal accent, serif display type, mono labels and generous
negative space. Preserve it; do not restyle it into a generic SaaS template.

## Read before designing

1. `src/styles/theme.css` - breakpoints, spacing scale, type roles, easings.
2. `src/styles/themes/vercel.css` - the shadcn color variables for light and dark.
3. `src/styles/globals.css` - base layer, prose mapping, reduced-motion override.
4. `src/components/ui/` - the primitives that already exist (badge, button, border beam,
   dot pattern, number ticker ...).
5. A nearby feature component for the current idiom, for example
   `src/components/features/landing/_PageLanding.tsx`.

## Non-negotiable rules

- Use standard shadcn tokens in `className`: `bg-background`, `text-foreground`,
  `text-muted-foreground`, `border-border`, `bg-card`, `bg-muted`, `text-signal`.
  Never add custom `--color-*` variables.
- `bg-accent` is only for hover, focus or selected states - never a static surface.
- Use the existing type roles (`text-display`, `text-title`, `text-statement`, `mono-label`)
  instead of ad-hoc `text-4xl`/tracking combinations.
- Use the spacing scale (`shell`, `section`, `nav-h`, `sticky`, ...) instead of magic pixels.
- Borders are hairlines (`border`, `border-b`, `border-t`), often on a grid of sections.
  Avoid rounded card stacks, drop shadows and gradients that have no informational role.
- Signal color marks meaning (state, emphasis, a highlighted node), not decoration.
- Icons come from the explicit registry in `src/lib/lucide-icons.ts`. Register a new icon
  there instead of indexing the whole lucide catalogue.
- Both themes must work. Check `.dark` behavior; colors come from CSS variables.

## Layout conventions

- Sections stack with `border-b` and use `shell py-section` for horizontal/vertical rhythm.
- Editorial grids use `md:grid-cols-12` with deliberate asymmetry (7/5, 5/7, 4/8).
- Mono labels are uppercase micro-labels; display serif is for statements, italic for
  contrast phrases.
- Diagrams live in the docs area and follow `primitives.tsx`, not this skill.

## Verify

- Render at 320, 390, 768, 1440 and 1920 px in light and dark.
- Check focus visibility, contrast and text reflow at 200% zoom.
- Run `bun run lint:check && bun run format:check && bun run typecheck`.
- For rendered changes, use the `axvora-visual-verification` skill.

If a request is explicitly a redesign, the maintainer's instruction wins; still reuse the
tokens and primitives where they fit.
