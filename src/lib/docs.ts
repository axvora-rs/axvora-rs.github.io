import "server-only"
import fs from "node:fs"
import path from "node:path"
import matter from "gray-matter"
import { notFound } from "next/navigation"
import { cache } from "react"
import { visit } from "unist-util-visit"
import { routing } from "@/i18n/routing"
import { overlayRoots, resolveOverlayPath } from "@/lib/roots"
import type { DirMeta, DocNavigation, DocTree } from "@/types/docs"
import type { TOCItem } from "@/types/toc"
import { slugify } from "./utils"

const DOCS_DIR = "src/content"
const HEADING_REGEX = /^(#{2,3})\s+(.+)$/gm

export const getDocsTree = cache(function getDocsTree(locale: string): DocTree[] {
    const trees = overlayRoots(path.join(DOCS_DIR, locale)).map((dir) => buildDocTree(dir, "/docs"))
    return trees.reduce(mergeDocTrees, [])
})

function mergeDocTrees(base: DocTree[], overlay: DocTree[]): DocTree[] {
    const merged = [...base]
    for (const node of overlay) {
        const index = merged.findIndex((item) => item.url === node.url)
        const existing = index === -1 ? undefined : merged[index]
        if (existing && existing.type === "folder" && node.type === "folder") {
            existing.children = mergeDocTrees(existing.children, node.children).sort(
                (a, b) => a.order - b.order,
            )
        } else if (existing && existing.type === "file" && node.type === "file") {
            merged[index] = node
        } else if (!existing) {
            merged.push(node)
        }
    }
    return merged.sort((a, b) => a.order - b.order)
}

export function getDocNavigation(locale: string, currentSlug: string[]): DocNavigation {
    const flatDocs: { title: string; url: string; description: string }[] = []
    for (const root of getDocsTree(locale)) {
        visit(root, (node) => {
            if (node.type === "file") {
                flatDocs.push({
                    title: node.title,
                    url: node.url,
                    description: node.description ?? "",
                })
            }
        })
    }

    const currentUrl = `/docs/${currentSlug.join("/")}`
    const currentIndex = flatDocs.findIndex((doc) => doc.url === currentUrl)

    return {
        prev: currentIndex > 0 ? (flatDocs[currentIndex - 1] ?? null) : null,
        next: currentIndex < flatDocs.length - 1 ? (flatDocs[currentIndex + 1] ?? null) : null,
    }
}

export function getDocBySlug(
    locale: string,
    slug: string[],
): { headings: TOCItem[]; rawMarkdown: string } {
    const relPath = path.join(locale, `${slug.join("/")}.mdx`)
    const filePath = resolveOverlayPath(path.join(DOCS_DIR, relPath))
    if (!filePath) notFound()
    const fileContent = fs.readFileSync(filePath, "utf-8")
    const { content: rawMarkdown } = matter(fileContent)

    const headings: TOCItem[] = Array.from(rawMarkdown.matchAll(HEADING_REGEX), (match) => {
        const [, hashes = "", text = ""] = match
        return {
            id: slugify(text.trim()),
            text: text.trim(),
            level: hashes.length,
        }
    })

    return { headings, rawMarkdown }
}

export function getAllDocs() {
    const result: { locale: string; slug: string[] }[] = []
    for (const locale of routing.locales) {
        for (const root of getDocsTree(locale)) {
            visit(root, (node) => {
                const slug = node.url.replace("/docs/", "").split("/")
                if (slug[0] && node.type === "file") {
                    result.push({ locale, slug })
                }
            })
        }
    }
    return result
}

function buildFolderNode(fullPath: string, urlPath: string, item: string): DocTree {
    const ymlPath = path.join(fullPath, "_dir.yml")
    let dirMeta: Partial<DirMeta> = {}

    if (fs.existsSync(ymlPath)) {
        dirMeta = Bun.YAML.parse(fs.readFileSync(ymlPath, "utf-8")) as Partial<DirMeta>
    }

    return {
        type: "folder",
        url: `${urlPath}/${item}`,
        children: buildDocTree(fullPath, `${urlPath}/${item}`),
        title: dirMeta.title || item,
        order: dirMeta.order ?? Number.MAX_SAFE_INTEGER,
        ...(dirMeta.category === undefined ? {} : { category: dirMeta.category }),
        ...(dirMeta.icon === undefined ? {} : { icon: dirMeta.icon }),
        ...(dirMeta.nav === undefined ? {} : { nav: dirMeta.nav }),
        ...(dirMeta.display === undefined ? {} : { display: dirMeta.display }),
    }
}

function buildFileNode(fullPath: string, urlPath: string, item: string): DocTree {
    const slug = item.replace(".mdx", "")
    const fileContents = fs.readFileSync(fullPath, "utf-8")
    const { data } = matter(fileContents)
    const { createdAt, updatedAt } = data

    return {
        type: "file",
        url: slug === "index" ? urlPath : `${urlPath}/${slug}`,
        children: [],
        title: data.title || slug,
        order: data.order ?? Number.MAX_SAFE_INTEGER,
        ...(data.description === undefined ? {} : { description: data.description }),
        ...(data.icon === undefined ? {} : { icon: data.icon }),
        ...(data.tags === undefined ? {} : { tags: data.tags }),
        ...(createdAt === undefined ? {} : { createdAt }),
        ...(updatedAt === undefined ? {} : { updatedAt }),
        ...(data.tag === undefined ? {} : { tag: data.tag }),
    }
}

function buildDocTree(dirPath: string, urlPath: string): DocTree[] {
    const result: DocTree[] = []
    for (const item of fs.readdirSync(dirPath)) {
        const fullPath = path.join(dirPath, item)
        const stat = fs.statSync(fullPath)

        if (stat.isDirectory()) {
            const folder = buildFolderNode(fullPath, urlPath, item)
            if (folder.children.length > 0 || folder.nav) result.push(folder)
        } else if (item.endsWith(".mdx")) {
            result.push(buildFileNode(fullPath, urlPath, item))
        }
    }
    return result.sort((a, b) => a.order - b.order)
}

export const getCategorySlugs = cache(function getCategorySlugs(locale: string): string[] {
    const slugs: string[] = []
    for (const root of getDocsTree(locale)) {
        visit(root, (node) => {
            if (node.type === "folder" && node.category) {
                const last = node.url.split("/").pop()
                if (last) slugs.push(last)
            }
        })
    }
    return slugs
})
