import { afterEach, describe, expect, it } from "bun:test"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import CapabilityComposer from "@/components/features/landing/CapabilityComposer"

afterEach(cleanup)

function enabledFeatures(): number {
    const counter = screen.getByText(/\d+ features enabled/)
    return Number(counter.textContent?.split(" ")[0])
}

describe("CapabilityComposer", () => {
    it("toggles a capability and regenerates the manifest", async () => {
        const user = userEvent.setup()
        const { container } = render(<CapabilityComposer />)

        const storage = screen.getByRole("switch", { name: /storage & transfer/i })
        expect(storage.getAttribute("aria-checked")).toBe("false")
        const before = enabledFeatures()

        await user.click(storage)

        expect(storage.getAttribute("aria-checked")).toBe("true")
        expect(enabledFeatures()).toBeGreaterThan(before)
        expect(container.querySelector("pre")?.textContent).toContain('"storage"')
    })

    it("removes a capability again when toggled off", async () => {
        const user = userEvent.setup()
        render(<CapabilityComposer />)

        const data = screen.getByRole("switch", { name: /data & transactions/i })
        expect(data.getAttribute("aria-checked")).toBe("true")
        const before = enabledFeatures()

        await user.click(data)

        expect(data.getAttribute("aria-checked")).toBe("false")
        expect(enabledFeatures()).toBeLessThan(before)
    })
})
