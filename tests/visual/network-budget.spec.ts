import { expect, type Page, test } from "@playwright/test"

/**
 * Cross-checks the static budget calculation against what the browser really
 * requests. Counts compressed transfer size for scripts and stylesheets on the
 * initial document load.
 */
const ROUTES = ["/en", "/en/docs/getting-started/introduction"] as const
// Measured from the production build: /en 197.4 KB, docs 213.5 KB transferred
// (Brotli). The static budget above is a conservative per-asset gzip sum; this
// gate is the real network ceiling with ~3% headroom.
const JS_BUDGET_BYTES = 220 * 1024
const CSS_BUDGET_BYTES = 24 * 1024

async function transferred(page: Page, type: "script" | "stylesheet"): Promise<number> {
    const responses = await page.evaluate(async () => {
        const entries = performance
            .getEntriesByType("resource")
            .filter(
                (entry): entry is PerformanceResourceTiming =>
                    entry instanceof PerformanceResourceTiming,
            )
            .map((entry) => ({
                name: entry.name,
                initiatorType: entry.initiatorType,
                transferSize: entry.transferSize,
            }))
        return entries
    })
    const matching = responses.filter((entry) =>
        type === "script"
            ? entry.initiatorType === "script" || entry.name.endsWith(".js")
            : entry.name.endsWith(".css"),
    )
    return matching.reduce((total, entry) => total + entry.transferSize, 0)
}

for (const route of ROUTES) {
    test(`${route} stays within transferred JS and CSS budgets`, async ({ page }) => {
        await page.goto(route, { waitUntil: "load" })
        const js = await transferred(page, "script")
        const css = await transferred(page, "stylesheet")
        console.log(`${route}: js=${(js / 1024).toFixed(1)} KB css=${(css / 1024).toFixed(1)} KB`)
        expect(js).toBeLessThanOrEqual(JS_BUDGET_BYTES)
        expect(css).toBeLessThanOrEqual(CSS_BUDGET_BYTES)
    })
}
