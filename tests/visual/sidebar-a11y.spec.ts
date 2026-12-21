import AxeBuilder from "@axe-core/playwright"
import { expect, type Page, test } from "@playwright/test"

const DOCS_URL = "/en/docs/getting-started/introduction"
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]

function isMobile() {
    return test.info().project.name === "mobile"
}

async function openSidebar(page: Page) {
    if (!isMobile()) return
    await page.getByRole("button", { name: "Open sidebar" }).click()
    await expect(page.getByRole("dialog")).toBeVisible()
}

async function expectNoViolations(page: Page) {
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([])
}

test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" })
    await page.goto(DOCS_URL)
    await page.waitForTimeout(600)
})

test("expanded sidebar has no accessibility violations", async ({ page }) => {
    await openSidebar(page)
    await expectNoViolations(page)
})

test("collapsed sidebar has no accessibility violations", async ({ page }) => {
    test.skip(isMobile(), "desktop-only behavior")

    await page.getByRole("button", { name: "Toggle Sidebar" }).first().click()
    await expect(page.locator('[data-slot="sidebar"]').first()).toHaveAttribute(
        "data-state",
        "collapsed",
    )
    await expectNoViolations(page)
})

test("filtered sidebar has no accessibility violations", async ({ page }) => {
    await openSidebar(page)
    await page.getByRole("textbox", { name: "Search documentation" }).fill("service")
    await expectNoViolations(page)
})

test("mobile dialog has an accessible name and no violations", async ({ page }) => {
    test.skip(!isMobile(), "mobile-only behavior")

    await openSidebar(page)
    await expect(page.getByRole("dialog")).toHaveAccessibleName("Sidebar")
    await expectNoViolations(page)
})

test("every icon-only control has an accessible name", async ({ page }) => {
    test.skip(isMobile(), "desktop-only behavior")

    await page.getByRole("button", { name: "Toggle Sidebar" }).first().click()

    const unnamed = await page.evaluate(() => {
        const root = document.querySelector('[data-slot="sidebar"]')
        if (!root) return ["missing sidebar"]
        return [...root.querySelectorAll("button, a")]
            .filter((element) => {
                const label = element.getAttribute("aria-label") ?? ""
                const text = element.textContent ?? ""
                return `${label}${text}`.trim().length === 0
            })
            .map((element) => element.outerHTML.slice(0, 100))
    })

    expect(unnamed).toEqual([])
})

test("tooltips are reachable with the keyboard", async ({ page }) => {
    test.skip(isMobile(), "desktop-only behavior")

    await page.getByRole("button", { name: "Toggle Sidebar" }).first().click()

    const menuButton = page.locator('[data-sidebar="menu-button"]').first()
    await menuButton.focus()

    const tooltip = page.getByRole("tooltip")
    await expect(tooltip).toBeVisible()
    await expect(tooltip).toContainText("Introduction")
})

test("focus is visible and Tab follows the DOM order", async ({ page }) => {
    await openSidebar(page)

    const input = page.getByRole("textbox", { name: "Search documentation" })
    await input.focus()

    const focusVisible = await input.evaluate((element) => {
        const style = getComputedStyle(element)
        const outline = Number.parseFloat(style.outlineWidth)
        return (style.outlineStyle !== "none" && outline > 0) || style.boxShadow !== "none"
    })
    expect(focusVisible).toBe(true)

    const domOrder = await page.evaluate(() =>
        [...document.querySelectorAll('[data-sidebar="sidebar"] a[data-sidebar="menu-button"]')]
            .slice(0, 5)
            .map((element) => element.textContent?.trim() ?? ""),
    )

    const tabOrder: string[] = []
    for (let index = 0; index < domOrder.length; index += 1) {
        await page.keyboard.press("Tab")
        tabOrder.push(await page.evaluate(() => document.activeElement?.textContent?.trim() ?? ""))
    }

    expect(tabOrder).toEqual(domOrder)
})
