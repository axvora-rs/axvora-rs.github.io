# Design review

Screenshots and validation evidence for the Axvora website redesign.

## Captures

| File                   | Viewport | State                   |
| ---------------------- | -------- | ----------------------- |
| `before-1440.png`      | 1440px   | Before the redesign     |
| `after-390.png`        | 390px    | After, full page        |
| `after-768.png`        | 768px    | After, full page        |
| `after-1440-light.png` | 1440px   | After, full page, light |
| `after-1440-dark.png`  | 1440px   | After, full page, dark  |
| `after-1920.png`       | 1920px   | After, viewport         |
| `after-2560.png`       | 2560px   | After, viewport         |
| `after-5120.png`       | 5120px   | After, viewport         |
| `new-1440-light.png`   | 1440px   | Current pass, viewport  |
| `new-1440-full.png`    | 1440px   | Current pass, full page |
| `new-1440-dark.png`    | 1440px   | Current pass, dark      |
| `new-390-full.png`     | 390px    | Current pass, full page |

Captured with headless Chrome over the DevTools Protocol against the local dev
server, after scrolling the page once so in-view animations settle.

## Checks

- `bun run check` - Biome lint, Biome format, `tsc --noEmit`, Vitest (4 tests).
- `bun run build` - Next.js production build, 43 static pages.
- No horizontal page overflow at 390, 768, 1024, 1440, 1920, 2560 or 5120px.
- No console errors on load; no hydration mismatch, including with
  `prefers-reduced-motion: reduce`.
- Keyboard: capability switches toggle, topology tabs support arrow/Home/End,
  the theme menu opens from the button and closes on Escape with focus return.
- Contrast (computed in Chrome): body text 17.6:1 light / 17.9:1 dark;
  muted text 7.0:1 / 7.5:1; signal accent 6.6:1 / 7.6:1.
- Lab performance on the dev server: LCP 92ms, CLS 0, TTFB 37ms. These are
  development-server numbers, not field data or a production guarantee.

## Limitations

- No real-user Core Web Vitals (INP especially) are available; only the lab
  measurements above.
- Standalone and hybrid deployment are described as under development,
  matching the framework's own documentation.
- No benchmark comparisons are shown because no verified benchmark data exists
  in the repository.

## Latest pass (2026-12-19)

The hero now pairs a masked grid field with a compact system summary and a
three-row signal marquee built from the project's existing scrolling primitive.
The composition diagram, bento labels, code sample and guide index were
tightened around one signal-accented visual language. No new component library
or design token was introduced.

Validation for this pass:

- `bun run check` — lint, format, TypeScript and 4 Vitest tests pass.
- `bun run build` — production build succeeds, 43 static pages.
- CDP layout probe at 390 / 1440 / 2560px: no document overflow, no console
  errors, one H1, 12 landing sections.
- Reduced motion: marquee animation resolves to `none` and hero copy is visible.
- Interaction: capability switches toggle `aria-checked`; 5 tabs are present.
- Screenshots above were captured, but this model could not view PNGs; visual
  parity was checked programmatically, not by human-style inspection.
