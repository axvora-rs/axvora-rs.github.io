import { expect, type Page, test } from "@playwright/test"

const DOCS_URL = "/en/docs/getting-started/introduction"

function isMobile() {
    return test.info().project.name === "mobile"
}

function sidebar(page: Page) {
    return page.locator('[data-sidebar="sidebar"]')
}

async function openMobileSidebar(page: Page) {
    await page.getByRole("button", { name: "Open sidebar" }).click()
    await expect(page.getByRole("dialog")).toBeVisible()
}

async function openSidebar(page: Page) {
    if (isMobile()) await openMobileSidebar(page)
}

test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" })
    await page.goto(DOCS_URL)
    await page.waitForTimeout(600)
})

test("marks the active route in the sidebar", async ({ page }) => {
    await openSidebar(page)

    const active = sidebar(page).locator('a[aria-current="page"]')
    await expect(active).toHaveCount(1)
    await expect(active).toContainText("Introduction")
})

test("filters, clears and reports empty search results", async ({ page }) => {
    await openSidebar(page)

    const input = page.getByRole("textbox", { name: "Search documentation" })
    const menuLinks = sidebar(page).locator('a[data-sidebar="menu-button"]')

    await input.fill("install")
    await expect(menuLinks).toHaveCount(1)
    await expect(menuLinks.first()).toContainText("Installation")
    await expect(sidebar(page).locator('[data-sidebar="group-label"]')).toHaveCount(1)

    await input.fill("zzzz-no-match")
    await expect(page.getByText("No results for “zzzz-no-match”.")).toBeVisible()
    await expect(menuLinks).toHaveCount(0)

    await page.getByRole("button", { name: "Clear search" }).click()
    await expect(input).toHaveValue("")
    await expect(page.getByText(/No results for/)).toHaveCount(0)
    await expect(sidebar(page).getByRole("link", { name: "Introduction" })).toBeVisible()
})

test("collapses and expands the desktop sidebar", async ({ page }) => {
    test.skip(isMobile(), "desktop-only behavior")

    const group = page.locator('[data-slot="sidebar"]').first()
    const gap = page.locator('[data-slot="sidebar-gap"]')
    const trigger = page.getByRole("button", { name: "Toggle Sidebar" }).first()

    await expect(group).toHaveAttribute("data-state", "expanded")
    const expandedWidth = await gap.evaluate((element) => element.getBoundingClientRect().width)

    await trigger.click()
    await expect(group).toHaveAttribute("data-state", "collapsed")
    await expect(group).toHaveAttribute("data-collapsible", "icon")

    const collapsedWidth = await gap.evaluate((element) => element.getBoundingClientRect().width)
    expect(collapsedWidth).toBeLessThan(expandedWidth)
    expect(collapsedWidth).toBeLessThan(60)

    await trigger.click()
    await expect(group).toHaveAttribute("data-state", "expanded")
})

test("toggles with the keyboard shortcut, except while typing", async ({ page }) => {
    test.skip(isMobile(), "desktop-only behavior")

    const group = page.locator('[data-slot="sidebar"]').first()
    const modifier = process.platform === "darwin" ? "Meta" : "Control"

    await page.keyboard.press(`${modifier}+b`)
    await expect(group).toHaveAttribute("data-state", "collapsed")

    await page.keyboard.press(`${modifier}+b`)
    await expect(group).toHaveAttribute("data-state", "expanded")

    const input = page.getByRole("textbox", { name: "Search documentation" })
    await input.focus()
    await page.keyboard.press(`${modifier}+b`)
    await expect(group).toHaveAttribute("data-state", "expanded")
})

test("closes the mobile dialog after navigating", async ({ page }) => {
    test.skip(!isMobile(), "mobile-only behavior")

    await openMobileSidebar(page)
    await sidebar(page).getByRole("link", { name: "Installation" }).click()

    await expect(page).toHaveURL(/\/en\/docs\/getting-started\/installation/)
    await expect(page.getByRole("dialog")).toHaveCount(0)
})

test("manages and restores focus when the mobile dialog closes with Escape", async ({ page }) => {
    test.skip(!isMobile(), "mobile-only behavior")

    const trigger = page.getByRole("button", { name: "Open sidebar" })
    await trigger.click()

    const dialog = page.getByRole("dialog")
    await expect(dialog).toBeVisible()
    expect(
        await page.evaluate(() => Boolean(document.activeElement?.closest('[role="dialog"]'))),
    ).toBe(true)

    await page.keyboard.press("Escape")
    await expect(dialog).toHaveCount(0)
    await expect(trigger).toBeFocused()
})

test("supports keyboard-only navigation to a document", async ({ page }) => {
    await openSidebar(page)

    await page.getByRole("textbox", { name: "Search documentation" }).focus()

    let reached = false
    for (let index = 0; index < 25; index += 1) {
        await page.keyboard.press("Tab")
        const text = await page.evaluate(() => document.activeElement?.textContent ?? "")
        if (text.includes("Installation")) {
            reached = true
            break
        }
    }

    expect(reached).toBe(true)
    await page.keyboard.press("Enter")
    await expect(page).toHaveURL(/\/en\/docs\/getting-started\/installation/)
})

test("keeps the locale prefix when navigating", async ({ page }) => {
    await openSidebar(page)
    await sidebar(page).getByRole("link", { name: "Installation" }).click()

    await expect(page).toHaveURL(/^http:\/\/127\.0\.0\.1:3123\/en\/docs\//)
})

test("truncates long navigation labels without horizontal overflow", async ({ page }) => {
    await openSidebar(page)

    const overflowing = await page.evaluate(() => {
        const root = document.querySelector('[data-sidebar="sidebar"]')
        if (!root) return ["missing sidebar"]
        return [...root.querySelectorAll('[data-sidebar="menu-button"] span')]
            .filter((element) => element.scrollWidth > element.clientWidth + 1)
            .filter((element) => {
                const style = getComputedStyle(element)
                return style.textOverflow !== "ellipsis" || style.overflow === "visible"
            })
            .map((element) => element.textContent ?? "")
    })

    expect(overflowing).toEqual([])
    expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
    ).toBe(true)
})

test("hydrates without mismatch warnings", async ({ page }) => {
    const messages: string[] = []
    page.on("console", (message) => {
        if (message.type() === "error" || message.type() === "warning") {
            messages.push(message.text())
        }
    })
    page.on("pageerror", (error) => messages.push(error.message))

    await page.reload()
    await page.waitForTimeout(800)

    expect(
        messages.filter((message) => /hydrat|did not match|server rendered/i.test(message)),
    ).toEqual([])
})

test("respects reduced-motion preferences for sidebar transitions", async ({ page }) => {
    test.skip(isMobile(), "the desktop container owns the transition")

    const container = page.locator('[data-slot="sidebar-container"]')
    const durations = async () =>
        (await container.evaluate((element) => getComputedStyle(element).transitionDuration))
            .split(",")
            .map((value) => Number.parseFloat(value))

    expect((await durations()).every((value) => value < 0.01)).toBe(true)

    await page.emulateMedia({ reducedMotion: "no-preference" })
    expect((await durations()).some((value) => value > 0.1)).toBe(true)
})

test("disables the mobile dialog animation with reduced motion", async ({ page }) => {
    test.skip(!isMobile(), "mobile-only behavior")

    await openMobileSidebar(page)
    const duration = await page
        .getByRole("dialog")
        .evaluate((element) => getComputedStyle(element).animationDuration)
    expect(duration.split(",").every((value) => Number.parseFloat(value) < 0.01)).toBe(true)
})
