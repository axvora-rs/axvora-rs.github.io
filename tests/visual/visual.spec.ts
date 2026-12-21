import { expect, type Page, test } from "@playwright/test"

/**
 * Scroll through the page once so in-view reveals run, then return to the top.
 * Motion is evaluated with `prefers-reduced-motion: reduce`, which the app
 * honours, so animated components settle into their final state.
 */
async function settle(page: Page) {
    await page.evaluate(async () => {
        await document.fonts.ready
    })
    const height = await page.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y < height; y += 700) {
        await page.evaluate((top) => window.scrollTo(0, top), y)
        await page.waitForTimeout(80)
    }
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(500)
}

async function open(page: Page, path: string, colorScheme: "light" | "dark") {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" })
    await page.goto(path)
    await settle(page)
}

test.describe("landing", () => {
    test("hero light", async ({ page }) => {
        await open(page, "/en", "light")
        await expect(page).toHaveScreenshot("hero-light.png")
    })

    test("hero dark", async ({ page }) => {
        await open(page, "/en", "dark")
        await expect(page).toHaveScreenshot("hero-dark.png")
    })

    test("full page light", async ({ page }) => {
        await open(page, "/en", "light")
        await expect(page).toHaveScreenshot("landing-light.png", { fullPage: true })
    })

    test("command palette", async ({ page }) => {
        await open(page, "/en", "dark")
        await page.keyboard.press(process.platform === "darwin" ? "Meta+k" : "Control+k")
        await expect(page.getByRole("dialog")).toBeVisible()
        await page.waitForTimeout(400)
        await expect(page).toHaveScreenshot("command-palette.png")
    })
})

test.describe("docs", () => {
    test("introduction light", async ({ page }) => {
        await open(page, "/en/docs/getting-started/introduction", "light")
        await expect(page).toHaveScreenshot("docs-introduction-light.png", { fullPage: true })
    })

    test("introduction dark", async ({ page }) => {
        await open(page, "/en/docs/getting-started/introduction", "dark")
        await expect(page).toHaveScreenshot("docs-introduction-dark.png", { fullPage: true })
    })
})

test.describe("command palette", () => {
    test("light", async ({ page }) => {
        await open(page, "/en", "light")
        await page.keyboard.press(process.platform === "darwin" ? "Meta+k" : "Control+k")
        await expect(page.getByRole("dialog")).toBeVisible()
        await page.waitForTimeout(400)
        await expect(page).toHaveScreenshot("command-palette-light.png")
    })
})

test.describe("landing responsive", () => {
    test("full page dark", async ({ page }) => {
        await open(page, "/en", "dark")
        await expect(page).toHaveScreenshot("landing-dark.png", { fullPage: true })
    })
})
