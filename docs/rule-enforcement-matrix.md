# Rule-to-enforcement matrix

Every mandatory rule in this repository is mapped to how it is enforced and how
that enforcement is validated. Classifications:

- **Auto** — a command fails when the rule is broken.
- **Manual** — requires maintainer review (documented reason).
- **N/A** — not applicable to this static marketing/docs site.
- **Remediation** — a known exception awaiting an approved fix.

Exception policy for every row: an exception requires maintainer approval, a
justification, a scope, an owner, and a review date; agents may not introduce
one silently. Owner is `frontend maintainers` unless stated otherwise.

## Architecture

| ID   | Requirement                                    | Enforcement                                                                        | Validation                                                        | Class       | Exception policy                              |
| ---- | ---------------------------------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ----------- | --------------------------------------------- |
| A-01 | No circular dependencies                       | dependency-cruiser `no-circular`                                                   | `bun run arch:check`                                              | Auto        | None permitted                                |
| A-02 | No cross-feature private imports               | dependency-cruiser `no-cross-feature-private-imports` (static, dynamic, type-only) | `bun run arch:check` + `bun run arch:test`                        | Auto        | None permitted                                |
| A-03 | UI primitives stay generic                     | `ui-primitives-stay-generic`                                                       | `bun run arch:check` + `arch:test`                                | Auto        | Reviewed per case                             |
| A-04 | Vendored `arc` stays isolated                  | `arc-components-stay-vendored`                                                     | `bun run arch:check` + `arch:test`                                | Auto        | Reviewed per case                             |
| A-05 | `lib` does not depend on UI                    | `lib-has-no-ui-dependencies`                                                       | `bun run arch:check` + `arch:test`                                | Auto        | None permitted                                |
| A-06 | Features do not import routes                  | `features-do-not-import-routes`                                                    | `bun run arch:check` + `arch:test`                                | Auto        | None permitted                                |
| A-07 | Server-only code never enters client bundles   | `server-only` imports + production build                                           | `bun run build`                                                   | Auto        | None permitted                                |
| A-08 | Architecture rules cannot silently stop firing | Coverage assertion + negative fixtures                                             | `bun run arch:check && bun run arch:test`                         | Auto        | None permitted                                |
| A-09 | dependency-cruiser TypeScript 7.1 warning      | Coverage assertion proves all source files cruised; warning validated as cosmetic  | `bun run arch:check`                                              | Remediation | Upstream depcruise fix; review 2027-03-31     |
| A-10 | Ecosystem facts have one source                | Generated snapshot + `hardcoded:check` (no versions/URLs/counts elsewhere)         | `bun run metadata:check:reproducible` + `bun run hardcoded:check` | Auto        | Exception needs a documented allowlist reason |
| A-11 | Metadata guard cannot silently stop firing     | `hardcoded:test` negative fixtures per rule + allowlist fixture                    | `bun run hardcoded:test`                                          | Auto        | None permitted                                |
| A-12 | Generated artifacts and config are valid       | Zod at import/build time + capability/feature cross-checks                         | `bun run build` + `bun run test:all`                              | Auto        | None permitted                                |

## Type-aware correctness

| ID   | Requirement                                    | Enforcement                                                                                    | Validation                                | Class  | Exception policy                                |
| ---- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------- | ----------------------------------------- | ------ | ----------------------------------------------- |
| T-01 | Strict TypeScript                              | `tsconfig.json` strict flags                                                                   | `bun run typecheck`                       | Auto   | None permitted                                  |
| T-02 | No unchecked indexed access                    | `noUncheckedIndexedAccess`                                                                     | `bun run typecheck`                       | Auto   | None permitted                                  |
| T-03 | Exact optional properties                      | `exactOptionalPropertyTypes`                                                                   | `bun run typecheck`                       | Auto   | None permitted                                  |
| T-04 | No explicit `any`                              | Biome `noExplicitAny`                                                                          | `bun run lint:check`                      | Auto   | None permitted                                  |
| T-05 | No non-null assertions                         | Biome `noNonNullAssertion` (error)                                                             | `bun run lint:check`                      | Auto   | Reviewed per case                               |
| T-06 | No floating or misused promises                | Biome `types` domain (`noFloatingPromises`, `noMisusedPromises`)                               | `bun run lint:check`                      | Auto   | Nursery rules: review on Biome upgrade          |
| T-07 | Exhaustive domain states                       | Biome `useExhaustiveSwitchCases` + `noFallthroughCasesInSwitch`                                | `bun run lint:check && bun run typecheck` | Auto   | None permitted                                  |
| T-08 | React Hooks correctness                        | Biome React domain (`useHookAtTopLevel`, `useExhaustiveDependencies` error)                    | `bun run lint:check`                      | Auto   | Suppression needs documented invariant          |
| T-09 | No unnecessary/unsafe assertions               | Biome has no equivalent type-aware rule                                                        | Manual review + `noExplicitAny`           | Manual | Gap documented; revisit when Biome ships a rule |
| T-10 | Untrusted data validated at boundaries         | Zod for environment; frontmatter validated by `docs:check`; API responses (MDX) are build-time | `bun run docs:check && bun run build`     | Auto   | Reviewed per case                               |
| T-11 | External contracts preserved across boundaries | Explicit types on `src/types/*` + strict mode                                                  | `bun run typecheck`                       | Auto   | None permitted                                  |

## Security and supply chain

| ID   | Requirement                         | Enforcement                                                             | Validation                                    | Class  | Exception policy                                   |
| ---- | ----------------------------------- | ----------------------------------------------------------------------- | --------------------------------------------- | ------ | -------------------------------------------------- |
| S-01 | No known dependency vulnerabilities | `bun audit`                                                             | CI `security` job                             | Auto   | Time-limited, scoped exception with owner          |
| S-02 | No secrets committed                | gitleaks (CI container)                                                 | CI `security` job                             | Auto   | False positives require documented allowlist       |
| S-03 | Licence compliance                  | `bun run license:check`                                                 | CI `security` job                             | Auto   | LGPL/unknown requires maintainer approval          |
| S-04 | Lockfile integrity                  | `bun install --frozen-lockfile`                                         | CI + clean-room validation                    | Auto   | None permitted                                     |
| S-05 | Immutable CI actions                | `ci:validate` requires 40-char SHAs                                     | `bun run ci:validate`                         | Auto   | Local actions only                                 |
| S-06 | No unauthorised lifecycle scripts   | CI installs with `--ignore-scripts`; trusted deps reviewed              | `bun run ci:validate` + `bun pm ls --trusted` | Auto   | Documented trusted dependency only                 |
| S-07 | Security headers                    | Deployment platform configuration, not in repo                          | Manual at deploy                              | N/A    | Static host settings reviewed at deploy            |
| S-08 | Vendored component provenance       | `docs/vendored-components.md`                                           | Manual                                        | Manual | Arc upstream licence unverified: maintainer action |
| S-09 | CSRF protection                     | No cookie-authenticated mutations exist                                 | Code review                                   | N/A    | Revisit if auth is added                           |
| S-10 | Untrusted HTML sanitisation         | Two reviewed `dangerouslySetInnerHTML` uses with justification comments | `bun run lint:check`                          | Auto   | Any new use requires review                        |
| S-11 | Dependency updates                  | `renovate.json`                                                         | Platform                                      | Manual | Maintainer approval per PR                         |

## Performance

| ID   | Requirement                                    | Enforcement                                                                     | Validation                                       | Class      | Exception policy                       |
| ---- | ---------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------ | ---------- | -------------------------------------- |
| P-01 | First-load JS budget per route                 | `budget:check` (250 KB ratchet)                                                 | `bun run build && bun run budget:check`          | Auto       | Raise only with measured justification |
| P-02 | CSS budget per route                           | `budget:check` (30 KB)                                                          | `bun run build && bun run budget:check`          | Auto       | Raise only with measured justification |
| P-03 | Budget matches browser reality                 | Playwright `network-budget.spec.ts`                                             | CI `e2e` job                                     | Auto       | None permitted                         |
| P-04 | LCP ≤ 2.5 s, CLS ≤ 0.1, TBT, transferred bytes | Lighthouse CI assertions (prod 2026-12-21: LCP 1053–1206 ms, TBT ≤ 8 ms, CLS 0) | CI `performance` job + `bun run perf:lighthouse` | Auto (lab) | Baseline ratchet; review after fixes   |
| P-05 | Field Core Web Vitals                          | No RUM infrastructure                                                           | N/A                                              | N/A        | Requires product decision              |
| P-06 | Long tasks recorded                            | Lighthouse report artifact                                                      | Manual inspection                                | Manual     | Not asserted yet                       |
| P-07 | Build/type/lint duration tracked               | Measured in reports                                                             | Manual                                           | Manual     | Not enforced                           |

## UI, accessibility, tests and docs

| ID   | Requirement                                                 | Enforcement                                                            | Validation                          | Class       | Exception policy                                          |
| ---- | ----------------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------- | ----------- | --------------------------------------------------------- |
| V-01 | Visual regression                                           | Playwright screenshots with committed baselines                        | `bun run test:visual`               | Remediation | 9 candidates await maintainer approval; never auto-accept |
| V-02 | WCAG 2.2 AA detectable issues                               | axe via Playwright (desktop + mobile)                                  | `bunx playwright test a11y.spec.ts` | Auto        | Non-detectable criteria still need review                 |
| V-03 | Keyboard, focus, reduced motion                             | Manual + focused specs                                                 | Manual                              | Manual      | Reviewed per change                                       |
| V-04 | Chromium, Firefox, WebKit                                   | `PLAYWRIGHT_ALL_BROWSERS=1` projects                                   | CI `e2e` job                        | Auto (CI)   | Verified locally in all three engines 2026-12-21          |
| Q-01 | Cognitive complexity ≤ 15                                   | Biome `noExcessiveCognitiveComplexity`                                 | `bun run lint:check`                | Auto        | Reviewed above threshold                                  |
| Q-02 | No dead code or dependencies                                | Knip                                                                   | `bun run deadcode:check`            | Auto        | Design-system surface documented in `knip.json`           |
| Q-03 | Duplication < 3%                                            | Not automated (jscpd not adopted)                                      | Manual                              | Manual      | Adopt only if duplication is demonstrated                 |
| Q-04 | Mutation testing                                            | Not adopted (Stryker)                                                  | N/A                                 | N/A         | Revisit for critical domain logic                         |
| Q-05 | Property-based tests                                        | Not adopted (fast-check)                                               | N/A                                 | N/A         | Revisit where examples are insufficient                   |
| D-01 | Docs frontmatter, links, anchors, imports, crate references | `docs:check`                                                           | `bun run docs:check`                | Auto        | None permitted                                            |
| D-02 | External links                                              | Opt-in `links:check:external` (needs network)                          | `bun run links:check:external`      | Manual      | Run before releases or when external links change         |
| C-01 | CI workflow syntax and gates                                | `ci:validate`                                                          | `bun run ci:validate`               | Auto        | None permitted                                            |
| C-02 | Frozen install reproduces                                   | Clean-room validation                                                  | Manual evidence in report           | Manual      | Re-run per lockfile change                                |
| C-03 | Mandatory jobs fail closed                                  | `ci:validate` rejects `continue-on-error`                              | `bun run ci:validate`               | Auto        | None permitted                                            |
| C-04 | Caching cannot hide failures                                | Only the Bun download cache is cached; no `node_modules`/`.next` cache | `ci:validate` + review              | Manual      | Reviewed per workflow change                              |
| G-01 | Global `overflow-x-hidden` on body                          | Resolved: global hiding removed; page reflow probe at 320 px passes    | Manual overflow probe               | Manual      | Residual 200% text findings tracked separately            |
| G-02 | Reduced-motion `!important` reset                           | Biome warns; canonical accessibility override                          | `bun run lint:check` (warnings)     | Manual      | Documented exception, reviewed                            |
