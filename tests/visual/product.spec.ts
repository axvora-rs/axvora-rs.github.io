import { expect, test } from "@playwright/test"
import snapshot from "../../src/lib/generated/ecosystem.json" with { type: "json" }
const FACADE_FEATURES = new Set(
    snapshot.repositories
        .flatMap((repo) => repo.packages)
        .find((pkg) => pkg.name === snapshot.framework.package)?.features,
)

test("homepage keynote preserves the primary hero and distinct brand acts", async ({ page }) => {
    await page.goto("/en")
    const hero = page.getByRole("heading", { level: 1 })
    await expect(hero).toContainText("You have the idea.")
    await expect(hero).toContainText("AI helps you build it.")
    await expect(hero).toContainText("AXVORA gives it a foundation.")
    await expect(page.getByRole("main")).toContainText("BUILD MORE.")
    await expect(page.getByRole("main")).toContainText("WASTE LESS.")
    await expect(page.getByRole("main")).toContainText("OWN EVERYTHING.")
    await expect(page.getByRole("main")).toContainText("UNLIMITED IDEAS.")
    await expect(page.getByRole("main")).toContainText("ENGINEER ACCORDINGLY.")
    for (const text of [
        "The world needs more ideas.",
        "We build what applications have in common.",
        "AI made writing code easier.",
        "Ambition above. Engineering below.",
        "Security shouldn’t be an afterthought.",
        "Build for the idea you have today.",
        "Your code. Your architecture. Your infrastructure. Your future.",
        "Trust what you can verify.",
        "What will you build?",
        "Build forward. Not from scratch.",
        "A foundation for human ambition.",
    ]) {
        await expect(page.getByRole("main").getByText(text, { exact: false }).first()).toBeVisible()
    }
    await expect(page.locator("#manifesto")).toContainText(
        "Everything extraordinary begins with an idea.",
    )
})

test("keyboard users can change the application and open the matching guide", async ({ page }) => {
    await page.goto("/en")
    const choice = page.getByRole("button", { name: "SaaS", exact: true })
    await choice.focus()
    await page.keyboard.press("Space")
    await expect(choice).toHaveAttribute("aria-pressed", "true")
    await page.getByRole("link", { name: "Explore Contract Hub" }).click()
    await expect(page.getByRole("heading", { level: 1 })).toContainText("AI Builders")
})
for (const width of [320, 768, 1024, 1920]) {
    test(`product routes fit at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 })
        await page.emulateMedia({ reducedMotion: "reduce" })
        for (const url of [
            "/en",
            "/en/foundation",
            "/en/docs/guides/ai-builders",
            "/en/docs/reference/trust",
        ]) {
            await page.goto(url)
            await page.evaluate(async () => {
                await Promise.race([
                    document.fonts.ready,
                    new Promise((resolve) => setTimeout(resolve, 3000)),
                ])
            })
            expect(
                await page.evaluate(() => document.documentElement.scrollWidth),
                url,
            ).toBeLessThanOrEqual(width)
            await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
                "href",
                new RegExp(`${url}$`),
            )
            await expect(page.locator('meta[property="og:title"]')).toHaveCount(1)
        }
    })
}

test("every concept shows a setup command and an explicit ownership boundary", async ({ page }) => {
    await page.goto("/en")
    const choices = page.getByRole("group", { name: "Choose an application" }).getByRole("button")
    await expect(choices).toHaveCount(7)
    for (const button of await choices.all()) {
        await button.click()
        await expect(button).toHaveAttribute("aria-pressed", "true")
        const idea = page.locator("#inside")
        await expect(idea).toContainText("Your part")
        const command = await idea.locator("pre").innerText()
        expect(command).toMatch(/^cargo add axvora --features [a-z0-9,-]+$/)
        for (const flag of command.slice("cargo add axvora --features ".length).split(",")) {
            expect(FACADE_FEATURES.has(flag), flag).toBe(true)
        }
        await expect(idea).toContainText(
            (await button.innerText()) === "Catalog API" ? "Runnable HTTP example" : "Concept",
        )
    }
})
test("trust inventory expands from the keyboard", async ({ page }) => {
    await page.goto("/en/docs/reference/trust")
    const inventory = page.locator("summary").filter({ hasText: "Registry inventory" })
    await inventory.focus()
    await page.keyboard.press("Enter")
    await expect(page.locator('details a[href="https://crates.io/crates/axvora"]')).toBeVisible()
})

test("documentation breadcrumbs never link to an empty folder", async ({ page }) => {
    await page.goto("/en/docs/reference/trust")
    const crumb = page.locator('nav[aria-label="breadcrumb"]')
    await expect(crumb.locator("a")).toHaveCount(1)
    await expect(crumb.locator("a")).toHaveAttribute("href", "/en/docs")
})
