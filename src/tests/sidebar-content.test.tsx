import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "bun:test"
import { act } from "react"
import { createRoot, hydrateRoot, type Root } from "react-dom/client"
import { renderToString } from "react-dom/server"
import SideBarContent from "@/components/features/docs/side-bar/SideBarContent"
import { SidebarProvider } from "@/components/ui/Sidebar"
import type { DocTree } from "@/types/docs"

const nav = vi.hoisted(() => ({ pathname: "/docs/guides/database/storage/documents" }))

vi.mock("@/i18n/navigation", () => ({
    usePathname: () => nav.pathname,
    Link: "a",
}))

function file(title: string, url: string): DocTree {
    return { type: "file", title, url, order: 0, children: [] }
}

function folder(title: string, url: string, children: DocTree[]): DocTree {
    return { type: "folder", title, url, order: 0, children }
}

const documents = file("Documents", "/docs/guides/database/storage/documents")
const storage = folder("Storage", "/docs/guides/database/storage", [documents])
const database = folder("Database", "/docs/guides/database", [storage])
const guides = folder("Guides", "/docs/guides", [database])
const sections = [guides]

function stubMatchMedia() {
    Object.defineProperty(window, "matchMedia", {
        writable: true,
        value: (query: string) => ({
            matches: false,
            media: query,
            onchange: null,
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            addListener: vi.fn(),
            removeListener: vi.fn(),
            dispatchEvent: vi.fn(),
        }),
    })
}

beforeAll(() => {
    ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
})

afterAll(() => {
    ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = false
})

function folderButton(container: HTMLElement, label: string): HTMLButtonElement {
    const buttons = [...container.querySelectorAll<HTMLButtonElement>("[aria-expanded]")]
    const button = buttons.find((element) => element.textContent?.includes(label))
    if (!button) {
        const found = buttons.map((element) => element.textContent?.trim()).join(" | ")
        throw new Error(`Folder button "${label}" not found. Buttons: ${found}`)
    }
    return button
}

function click(element: HTMLElement) {
    act(() => {
        element.click()
    })
}

describe("SideBarContent folder behavior", () => {
    let container: HTMLDivElement
    let root: Root

    beforeEach(() => {
        stubMatchMedia()
        nav.pathname = "/docs/guides/database/storage/documents"
        container = document.createElement("div")
        document.body.appendChild(container)
        root = createRoot(container)
    })

    afterEach(() => {
        act(() => root.unmount())
        container.remove()
    })

    function render() {
        act(() =>
            root.render(
                <SidebarProvider>
                    <SideBarContent sections={sections} />
                </SidebarProvider>,
            ),
        )
    }

    it("expands and collapses nested folders", () => {
        render()

        const parent = folderButton(container, "Database")
        const child = folderButton(container, "Storage")

        expect(parent.getAttribute("aria-expanded")).toBe("true")
        expect(child.getAttribute("aria-expanded")).toBe("true")
        expect(container.textContent).toContain("Documents")

        click(child)
        expect(folderButton(container, "Storage").getAttribute("aria-expanded")).toBe("false")
        expect(container.textContent).not.toContain("Documents")

        click(folderButton(container, "Storage"))
        expect(folderButton(container, "Storage").getAttribute("aria-expanded")).toBe("true")
        expect(container.textContent).toContain("Documents")
    })

    it("re-opens an active folder when the route becomes active again", () => {
        render()

        const databaseButton = () => folderButton(container, "Database")

        click(databaseButton())
        expect(databaseButton().getAttribute("aria-expanded")).toBe("false")

        // Re-rendering while the route is still active must not override the user.
        render()
        expect(databaseButton().getAttribute("aria-expanded")).toBe("false")

        nav.pathname = "/docs/getting-started/introduction"
        render()
        expect(databaseButton().getAttribute("aria-expanded")).toBe("false")

        nav.pathname = "/docs/guides/database/storage/documents"
        render()
        expect(databaseButton().getAttribute("aria-expanded")).toBe("true")
    })

    it("keeps folders expanded while searching and restores user state afterwards", () => {
        render()

        click(folderButton(container, "Database"))
        expect(folderButton(container, "Database").getAttribute("aria-expanded")).toBe("false")

        const input = container.querySelector<HTMLInputElement>('input[type="search"], input')
        if (!input) throw new Error("Search input not found")

        act(() => {
            const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set
            setter?.call(input, "documents")
            input.dispatchEvent(new Event("input", { bubbles: true }))
        })

        expect(container.textContent).toContain("Documents")
        expect(folderButton(container, "Database").getAttribute("aria-expanded")).toBe("true")

        act(() => {
            const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set
            setter?.call(input, "")
            input.dispatchEvent(new Event("input", { bubbles: true }))
        })

        expect(folderButton(container, "Database").getAttribute("aria-expanded")).toBe("false")
    })
})

describe("SideBarContent hydration", () => {
    beforeEach(() => {
        stubMatchMedia()
        nav.pathname = "/docs/guides/database/storage/documents"
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    it("hydrates server markup without mismatches", () => {
        const element = (
            <SidebarProvider>
                <SideBarContent sections={sections} />
            </SidebarProvider>
        )
        const container = document.createElement("div")
        document.body.appendChild(container)
        container.innerHTML = renderToString(element)

        const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {})

        let root: ReturnType<typeof hydrateRoot> | undefined
        act(() => {
            root = hydrateRoot(container, element)
        })

        const hydrationErrors = errorSpy.mock.calls.filter((call) =>
            /hydrat|did not match|server rendered/i.test(String(call[0])),
        )
        expect(hydrationErrors).toEqual([])

        act(() => root?.unmount())
        container.remove()
    })
})
