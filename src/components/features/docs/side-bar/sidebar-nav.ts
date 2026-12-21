import type { DocTree } from "@/types/docs"

/**
 * Pure navigation logic for the docs sidebar. Kept free of React so it can be
 * unit-tested directly and reused by any presentation layer.
 */

export type NavTool = {
    href: string
    label: string
}

export function normalizeQuery(query: string): string {
    return query.trim().toLowerCase()
}

export function matchesPath(pathname: string, href: string): boolean {
    return pathname === href || pathname.startsWith(`${href}/`)
}

/** Longest matching tool href wins, so `/docs/a/b` beats `/docs/a`. */
export function findActiveHref<T extends NavTool>(
    pathname: string,
    tools: readonly T[],
): string | null {
    return tools.reduce<string | null>((best, { href }) => {
        if (!matchesPath(pathname, href)) return best
        if (best !== null && href.length <= best.length) return best
        return href
    }, null)
}

/** Every folder on the path to the current route, used to keep it expanded. */
export function collectActiveFolders(nodes: readonly DocTree[], pathname: string): Set<string> {
    const folders = new Set<string>()

    const visit = (node: DocTree) => {
        if (node.type !== "folder") return
        if (matchesPath(pathname, node.url)) folders.add(node.url)
        for (const child of node.children) visit(child)
    }

    for (const node of nodes) visit(node)
    return folders
}

function filterNode(node: DocTree, query: string): DocTree | null {
    const label = `${node.title} ${node.category ?? ""}`.toLowerCase()

    if (node.type === "file") return label.includes(query) ? node : null

    // A matching folder keeps its whole subtree so its context stays visible.
    if (label.includes(query)) return node

    const children = node.children
        .map((child) => filterNode(child, query))
        .filter((child): child is DocTree => child !== null)

    return children.length ? { ...node, children } : null
}

function filterNodes(nodes: readonly DocTree[], query: string): DocTree[] {
    return nodes
        .map((node) => filterNode(node, query))
        .filter((node): node is DocTree => node !== null)
}

/** Recursively filters a docs tree, pruning sections that end up empty. */
export function filterDocTree(nodes: readonly DocTree[], query: string): DocTree[] {
    const normalized = normalizeQuery(query)
    if (!normalized) return [...nodes]
    return filterNodes(nodes, normalized)
}

/**
 * Filters top-level sections. A section title match keeps the section intact,
 * otherwise only matching descendants are kept.
 */
export function filterSections(sections: readonly DocTree[], query: string): DocTree[] {
    const normalized = normalizeQuery(query)
    if (!normalized) return [...sections]

    return sections.flatMap((section) => {
        const label = `${section.title} ${section.category ?? ""}`.toLowerCase()
        if (label.includes(normalized)) return [section]

        const children = filterNodes(section.children, normalized)
        return children.length ? [{ ...section, children }] : []
    })
}

/** Filters tools by label, preserving the original order. */
export function filterTools<T extends NavTool>(tools: readonly T[], query: string): T[] {
    const normalized = normalizeQuery(query)
    if (!normalized) return [...tools]
    return tools.filter((tool) => tool.label.toLowerCase().includes(normalized))
}

/** Number of files below a set of folder nodes, used for group counters. */
export function countFiles(nodes: readonly DocTree[]): number {
    return nodes.reduce((total, node) => {
        if (node.type === "file") return total + 1
        return total + countFiles(node.children)
    }, 0)
}
