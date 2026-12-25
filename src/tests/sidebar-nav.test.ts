import { describe, expect, it } from "bun:test"
import {
    collectActiveFolders,
    countFiles,
    filterDocTree,
    filterSections,
    filterTools,
    findActiveHref,
    matchesPath,
    normalizeQuery,
} from "@/components/features/docs/side-bar/sidebar-nav"
import type { DocTree } from "@/types/docs"

function file(title: string, url: string, extra: Partial<DocTree> = {}): DocTree {
    return { type: "file", title, url, order: 0, children: [], ...extra }
}

function folder(title: string, url: string, children: DocTree[], extra: Partial<DocTree> = {}) {
    return { type: "folder" as const, title, url, order: 0, children, ...extra }
}

function at<T>(items: T[], index: number): T {
    const item = items[index]
    if (item === undefined) throw new Error(`Missing item at index ${index}`)
    return item
}

const documents = file("Documents", "/docs/guides/database/storage/documents")
const storage = folder("Storage", "/docs/guides/database/storage", [documents])
const database = folder("Database", "/docs/guides/database", [
    file("Database", "/docs/guides/database"),
    storage,
])
const authentication = file("Authentication", "/docs/guides/authentication")
const guides = folder("Guides", "/docs/guides", [authentication, database], {
    category: "Guides",
})
const getStarted = folder("Getting started", "/docs/getting-started", [
    file("Introduction", "/docs/getting-started/introduction"),
    file("Installation", "/docs/getting-started/installation"),
])
const tree = [getStarted, guides]

describe("normalizeQuery", () => {
    it("trims and lowercases", () => {
        expect(normalizeQuery("  Install ")).toBe("install")
    })
})

describe("matchesPath", () => {
    it("matches the exact path", () => {
        expect(matchesPath("/docs/a", "/docs/a")).toBe(true)
    })

    it("matches nested paths", () => {
        expect(matchesPath("/docs/a/b/c", "/docs/a")).toBe(true)
    })

    it("does not match a sibling with the same prefix", () => {
        expect(matchesPath("/docs/ab", "/docs/a")).toBe(false)
    })

    it("does not match unrelated paths", () => {
        expect(matchesPath("/docs/b", "/docs/a")).toBe(false)
    })
})

describe("findActiveHref", () => {
    const tools = [
        { href: "/docs", label: "Docs" },
        { href: "/docs/a", label: "A" },
        { href: "/docs/a/b", label: "B" },
    ]

    it("returns the longest matching href", () => {
        expect(findActiveHref("/docs/a/b/c", tools)).toBe("/docs/a/b")
    })

    it("falls back to a shorter match", () => {
        expect(findActiveHref("/docs/a/c", tools)).toBe("/docs/a")
    })

    it("returns null without a match", () => {
        expect(findActiveHref("/other", tools)).toBeNull()
    })
})

describe("collectActiveFolders", () => {
    it("collects every folder on the active path", () => {
        const folders = collectActiveFolders(tree, "/docs/guides/database/storage/documents")
        expect(folders).toEqual(
            new Set(["/docs/guides", "/docs/guides/database", "/docs/guides/database/storage"]),
        )
    })

    it("collects the parent folder of the current page", () => {
        expect(collectActiveFolders(tree, "/docs/getting-started/introduction")).toEqual(
            new Set(["/docs/getting-started"]),
        )
    })

    it("returns an empty set for unrelated routes", () => {
        expect(collectActiveFolders(tree, "/elsewhere")).toEqual(new Set())
    })
})

describe("filterDocTree", () => {
    it("returns a copy for an empty query", () => {
        const result = filterDocTree(tree, "   ")
        expect(result).toEqual(tree)
        expect(result).not.toBe(tree)
    })

    it("matches file labels case-insensitively", () => {
        const result = filterDocTree(tree, "INSTALL")
        expect(result).toHaveLength(1)
        expect(at(result, 0).children.map((child) => child.title)).toEqual(["Installation"])
    })

    it("keeps the full subtree when a folder matches", () => {
        const result = filterDocTree(tree, "database")
        expect(result).toHaveLength(1)
        const matched = at(result, 0)
        expect(matched.children).toHaveLength(1)
        expect(at(matched.children, 0).children).toHaveLength(2)
    })

    it("matches folder categories", () => {
        const result = filterDocTree(tree, "guides")
        expect(result).toHaveLength(1)
        expect(at(result, 0).title).toBe("Guides")
    })

    it("prunes non-matching siblings recursively", () => {
        const result = filterDocTree(tree, "documents")
        const guidesResult = result.find((node) => node.title === "Guides")
        expect(guidesResult).toBeDefined()

        const databaseResult = at(guidesResult?.children ?? [], 0)
        expect(databaseResult.title).toBe("Database")
        expect(databaseResult.children).toHaveLength(1)

        const storageResult = at(databaseResult.children, 0)
        expect(storageResult.title).toBe("Storage")
        expect(at(storageResult.children, 0).title).toBe("Documents")
    })

    it("returns an empty list when nothing matches", () => {
        expect(filterDocTree(tree, "does-not-exist")).toEqual([])
    })

    it("does not mutate the input tree", () => {
        const snapshot = structuredClone(tree)
        filterDocTree(tree, "documents")
        expect(tree).toEqual(snapshot)
    })
})

describe("filterSections", () => {
    const sections = [
        { ...getStarted, order: 1 },
        { ...guides, order: 2 },
    ]

    it("keeps a section intact when its title matches", () => {
        const result = filterSections(sections, "getting")
        expect(result).toHaveLength(1)
        expect(at(result, 0).children).toHaveLength(2)
    })

    it("prunes sections without matching descendants", () => {
        const result = filterSections(sections, "authentication")
        expect(result).toHaveLength(1)
        const section = at(result, 0)
        expect(section.title).toBe("Guides")
        expect(section.children).toHaveLength(1)
        expect(at(section.children, 0).title).toBe("Authentication")
    })

    it("returns all sections for an empty query", () => {
        expect(filterSections(sections, "")).toEqual(sections)
    })
})

describe("filterTools", () => {
    const tools = [
        { href: "/docs/a", label: "Alpha" },
        { href: "/docs/b", label: "Beta" },
        { href: "/docs/c", label: "Alphabet" },
    ]

    it("filters by label and preserves order", () => {
        expect(filterTools(tools, "alpha").map((tool) => tool.label)).toEqual(["Alpha", "Alphabet"])
    })

    it("returns a copy for an empty query", () => {
        const result = filterTools(tools, " ")
        expect(result).toEqual(tools)
        expect(result).not.toBe(tools)
    })
})

describe("countFiles", () => {
    it("counts files recursively", () => {
        expect(countFiles(tree)).toBe(5)
    })

    it("returns zero for an empty list", () => {
        expect(countFiles([])).toBe(0)
    })
})
