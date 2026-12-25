import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

const PAGES = [
    { name: "foundation", path: "/en/foundation" },
    { name: "AI Builders", path: "/en/docs/guides/ai-builders" },
    { name: "trust", path: "/en/docs/reference/trust" },
    { name: "landing", path: "/en" },
    { name: "docs", path: "/en/docs/getting-started/introduction" },
    { name: "installation", path: "/en/docs/getting-started/installation" },
    { name: "capability catalog", path: "/en/docs/reference/capability-catalog" },
    // Every page that renders an editorial diagram.
    { name: "application host", path: "/en/docs/concepts/application-host" },
    { name: "capabilities", path: "/en/docs/concepts/capabilities" },
    { name: "deployment topologies", path: "/en/docs/concepts/deployment-topologies" },
    { name: "security and tenancy", path: "/en/docs/concepts/security-and-tenancy" },
    { name: "service communication", path: "/en/docs/concepts/service-communication" },
    { name: "services", path: "/en/docs/concepts/services" },
    { name: "crate map", path: "/en/docs/reference/crate-map" },
] as const

const COLOR_SCHEMES = ["light", "dark"] as const

for (const page_ of PAGES) {
    for (const colorScheme of COLOR_SCHEMES) {
        test(`${page_.name} (${colorScheme}) has no detectable accessibility violations`, async ({
            page,
        }) => {
            // Evaluate the settled UI, not mid-reveal opacity.
            await page.emulateMedia({ reducedMotion: "reduce", colorScheme })
            await page.goto(page_.path)
            await page.addStyleTag({
                content:
                    "*, *::before, *::after { transition-duration: 0s !important; animation-duration: 0s !important; }",
            })
            await page.evaluate(async () => {
                await Promise.race([
                    document.fonts.ready,
                    new Promise((resolve) => setTimeout(resolve, 3000)),
                ])
                await new Promise<void>((resolve) =>
                    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
                )
                const finite = document.getAnimations().filter((animation) => {
                    const timing = animation.effect?.getTiming()
                    return (
                        timing?.iterations !== Number.POSITIVE_INFINITY &&
                        animation.playState !== "paused"
                    )
                })
                await Promise.race([
                    Promise.all(
                        finite.map((animation) => animation.finished.catch(() => undefined)),
                    ),
                    new Promise((resolve) => setTimeout(resolve, 3000)),
                ])
            })

            const results = await new AxeBuilder({ page })
                .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"])
                .analyze()

            expect(results.violations).toEqual([])
        })
    }
}
