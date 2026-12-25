import { expect, type Page, test } from "@playwright/test"

/**
 * Cross-checks the static budget calculation against what the browser really
 * requests. Counts compressed transfer size for scripts and stylesheets on the
 * initial document load.
 */
const ROUTES = ["/en", "/en/docs/getting-started/introduction"] as const
// Measured 2026-12-25 (production build, Chromium transferred bytes): /en 260.9 KB, docs 252.5 KB.
// Real-network ceiling with small headroom; reduce by code-splitting/lazy-loading if it grows.
const JS_BUDGET_BYTES = 275 * 1024
const CSS_BUDGET_BYTES = 26 * 1024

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
