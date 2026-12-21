import "server-only"
import fs from "node:fs"
import path from "node:path"
import matter from "gray-matter"
import { notFound } from "next/navigation"
import { resolveOverlayPath } from "@/lib/roots"

export type DocModule = {
    default: React.ComponentType<{
        components?: Record<string, React.ComponentType>
    }>
    frontmatter: Record<string, unknown>
}

/*
 * Deployments that overlay extra content trees provide their own copy of
 * this module trying their trees first, which is why the import below is
 * relative: it must always target this checkout's content directory.
 */
async function tryImportDoc(locale: string, slug: string[]): Promise<DocModule | null> {
    const relPath = `../content/${locale}/${slug.join("/")}.mdx`
    try {
        const mod = (await import(relPath)) as Record<string, unknown>
        // In MDX v3 with Next.js 16+, frontmatter is not exported as a named property.
        // We need to parse it from the raw file instead.
        let frontmatter: Record<string, unknown> = {}
        try {
            const contentPath = resolveOverlayPath(
                path.join("src/content", locale, `${slug.join("/")}.mdx`),
            )
            if (contentPath) {
                const raw = fs.readFileSync(contentPath, "utf-8")
                frontmatter = matter(raw).data as Record<string, unknown>
            }
        } catch {
            // file not readable, keep empty frontmatter
        }
        return {
            default: mod.default as DocModule["default"],
            frontmatter,
        }
    } catch {
        return null
    }
}

export async function importDoc(locale: string, slug: string[]): Promise<DocModule> {
    const doc = await tryImportDoc(locale, slug)
    if (!doc) notFound()
    return doc
}
