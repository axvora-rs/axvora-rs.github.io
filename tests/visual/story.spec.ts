import { expect, test } from "@playwright/test"

test("the waitlist stays usable without motion and spells out denials", async ({ page }) => {
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/en")
    for (const [label, copy] of [
        ["Your idea", "first person in line"],
        ["AI test draft", "two people claiming"],
        ["Foundation", "prevent double booking"],
        ["Build separately", "three sets"],
        ["Compose capabilities", "Data stays separate"],
        ["05 Discovery", "External crates"],
        ["07 Verification", "same-company"],
        ["Signed out", "No verified identity"],
        ["Student", "role cannot list"],
        ["Other school", "tenant mismatch"],
        ["Class teacher", "Allow."],
        ["Persistent", "migrations and recovery"],
        ["Remote", "Authenticate calls"],
        ["Lose reply", "Reconcile by event ID"],
    ] as const) {
        const button = page.getByRole("main").getByRole("button", { name: label, exact: true })
        await button.focus()
        await page.keyboard.press("Space")
        await expect(button).toHaveAttribute("aria-pressed", "true")
        await expect(page.getByText(copy, { exact: false }).first()).toBeVisible()
    }
    await expect(page.locator("main")).toMatchAriaSnapshot(`
      - heading /Security shouldn’t be an afterthought/ [level=2]
    `)
    expect(
        await page
            .locator("main")
            .evaluate(
                (el) =>
                    el
                        .getAnimations({ subtree: true })
                        .filter((a) => (a.effect?.getComputedTiming().activeDuration as number) > 1)
                        .length,
            ),
    ).toBe(0)
    expect(errors).toEqual([])
})

test("inspect a contract and switch applications without stale evidence", async ({ page }) => {
    await page.goto("/en")
    const idea = page.locator("#inside")
    await idea.getByRole("button", { name: "Identity & tenancy" }).click()
    await idea.locator("summary").press("Enter")
    await expect(idea).toContainText("cross-tenant denial")
    await expect(idea.locator("details p.font-mono").first()).toContainText("→")
    await idea.getByRole("button", { name: "Shop" }).click()
    await expect(idea).not.toContainText("cross-tenant denial")
    await expect(idea.locator("details")).not.toHaveAttribute("open", "")
})
