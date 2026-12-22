import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import matter from "gray-matter"
import { FACADE_FEATURES } from "../src/config/ecosystem"
import { FRAMEWORK_REVISION, FRAMEWORK_VERSION } from "../src/lib/versions"

/**
 * Documentation integrity: required frontmatter, resolvable internal links and
 * anchors, and existing MDX component imports. External URLs are intentionally
 * not fetched (network flakiness is not a content defect).
 */
const contentRoot = path.join("src", "content", "en")
const metadataPath = path.join("src", "lib", "generated", "ecosystem.json")
/**
 * Tokens that look like crate names but are not packages: the GitHub
 * organization and the archived-services directory written by the CLI.
 */
const CRATE_REFERENCE_ALLOWLIST = new Set(["axvora-rs", "axvora-removed-services"])
const failures: string[] = []
const knownCrates = new Set<string>()
const knownCliCommands = new Set<string>()
const unreleasedCliCommands = new Set<string>()
if (!existsSync(metadataPath)) {
    console.error(
        `Missing ${metadataPath}. Run \`bun run metadata:sync:committed\` before checking documentation.`,
    )
    process.exit(1)
}
{
    const metadata = JSON.parse(readFileSync(metadataPath, "utf8")) as {
        repositories: { packages: { name: string }[] }[]
        cli: {
            commands: { path: string }[]
            unreleased_commands: string[]
        } | null
    }
    for (const repository of metadata.repositories) {
        for (const pkg of repository.packages) knownCrates.add(pkg.name)
    }
    if (!metadata.cli) {
        console.error(
            "The metadata snapshot has no CLI inventory; regenerate it with the ecosystem.",
        )
        process.exit(1)
    }
    for (const command of metadata.cli.commands) knownCliCommands.add(command.path)
    for (const command of metadata.cli.unreleased_commands) unreleasedCliCommands.add(command)
}
let files = 0
let links = 0
let imports = 0
let versions = 0
let revisions = 0
let featureReferences = 0
let crates = 0
let cliReferences = 0

function fail(file: string, message: string): void {
    failures.push(`${file}: ${message}`)
}

function slugify(text: string): string {
    return text.trim().toLowerCase().replace(/\s+/g, "-")
}

function headings(body: string): Set<string> {
    const result = new Set<string>()
    for (const match of body.matchAll(/^#{1,6}\s+(.+)$/gm)) {
        const title = match[1]
        if (title) result.add(slugify(title))
    }
    return result
}

function docFileForSlug(slug: string): string | null {
    const base = path.join(contentRoot, slug)
    if (existsSync(`${base}.mdx`)) return `${base}.mdx`
    if (existsSync(path.join(base, "index.mdx"))) return path.join(base, "index.mdx")
    return null
}

function resolveImport(specifier: string): string | null {
    if (!specifier.startsWith("@/")) return null
    const base = path.join("src", specifier.slice(2))
    for (const candidate of [
        base,
        `${base}.ts`,
        `${base}.tsx`,
        `${base}.mdx`,
        path.join(base, "index.ts"),
        path.join(base, "index.tsx"),
    ]) {
        if (existsSync(candidate)) return candidate
    }
    return null
}

function checkAnchor(file: string, target: string, anchor: string, href: string): void {
    const targetFile = docFileForSlug(target)
    if (!targetFile) return
    const targetHeadings = headings(matter(readFileSync(targetFile, "utf8")).content)
    if (!targetHeadings.has(anchor)) fail(file, `anchor has no heading in ${target}: ${href}`)
}

for (const rawFile of new Bun.Glob("src/content/en/**/*.mdx").scanSync({ onlyFiles: true })) {
    const file = path.normalize(rawFile)
    files += 1
    const { data, content } = matter(readFileSync(file, "utf8"))

    if (typeof data.title !== "string" || !data.title.trim()) {
        fail(file, "frontmatter: title is required")
    }
    if (typeof data.description !== "string" || !data.description.trim()) {
        fail(file, "frontmatter: description is required")
    }
    if (data.order !== undefined && typeof data.order !== "number") {
        fail(file, "frontmatter: order must be a number")
    }
    if (
        data.tags !== undefined &&
        (!Array.isArray(data.tags) || data.tags.some((tag) => typeof tag !== "string"))
    ) {
        fail(file, "frontmatter: tags must be an array of strings")
    }
    if (data.icon !== undefined && typeof data.icon !== "string") {
        fail(file, "frontmatter: icon must be a string")
    }

    const pageHeadings = headings(content)

    for (const match of content.matchAll(
        /axvora\s*=\s*(?:"([^"]+)"|\{[^}]*?version\s*=\s*"([^"]+)")/g,
    )) {
        const declared = match[1] ?? match[2]
        versions += 1
        if (match[1] !== undefined) {
            fail(
                file,
                `bare crates.io version form \`axvora = "${match[1]}"\` does not resolve for the workspace line; use the git+rev table form (see Installation)`,
            )
        } else if (declared !== FRAMEWORK_VERSION) {
            fail(
                file,
                `axvora dependency version ${declared} does not match Cargo metadata ${FRAMEWORK_VERSION}`,
            )
        }
    }

    if (FRAMEWORK_REVISION) {
        for (const match of content.matchAll(/\brev\s*=\s*"([0-9a-f]{40})"/g)) {
            revisions += 1
            if (match[1] !== FRAMEWORK_REVISION) {
                fail(
                    file,
                    `pinned rev ${match[1]} does not match the framework revision ${FRAMEWORK_REVISION} from Cargo metadata`,
                )
            }
        }
    }

    if (file === path.join("src", "content", "en", "reference", "feature-flags.mdx")) {
        for (const match of content.matchAll(/`([a-z][a-z0-9-]+)`/g)) {
            const name = match[1]
            if (!name || name === "axvora") continue
            featureReferences += 1
            if (!FACADE_FEATURES.has(name)) {
                fail(file, `feature not in facade Cargo metadata: ${name}`)
            }
        }
    }

    for (const match of content.matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
        if (match.index !== undefined && content[match.index - 1] === "!") continue
        const href = match[1]
        if (!href) continue
        links += 1

        if (/^(https?:|mailto:|tel:)/.test(href)) continue

        if (href.startsWith("#")) {
            const anchor = decodeURIComponent(href.slice(1))
            if (anchor && !pageHeadings.has(anchor)) fail(file, `anchor not found: ${href}`)
            continue
        }

        const [rawTarget = "", rawAnchor] = href.split("#")
        const target = rawTarget.split("?")[0] ?? ""
        const anchor = rawAnchor ? decodeURIComponent(rawAnchor) : ""

        if (!target) continue

        if (target.startsWith("/en")) {
            const slug = target.replace(/^\/en\/?/, "").replace(/^docs\/?/, "")
            if (slug === "") continue
            if (!docFileForSlug(slug)) {
                fail(file, `internal link has no document: ${href}`)
            } else if (anchor) {
                checkAnchor(file, slug, anchor, href)
            }
        } else if (!target.startsWith("/")) {
            const resolved = path.normalize(path.join(path.dirname(file), target))
            if (!existsSync(resolved) && !existsSync(`${resolved}.mdx`)) {
                fail(file, `relative link not found: ${href}`)
            }
        }
    }

    for (const match of content.matchAll(/\baxvora[a-z0-9-]*\b/g)) {
        const name = match[0]
        if (CRATE_REFERENCE_ALLOWLIST.has(name)) continue
        if (knownCrates.size > 0 && !knownCrates.has(name)) {
            fail(file, `crate reference not in Cargo metadata: ${name}`)
        }
        crates += 1
    }

    for (const match of content.matchAll(/`axvora ([^`]+)`/g)) {
        const value = match[1]
        if (!value) continue
        const words: string[] = []
        for (const token of value.trim().split(/\s+/)) {
            if (/^[a-z][a-z0-9-]*$/.test(token)) words.push(token)
            else break
        }
        if (words.length === 0) continue
        let known = false
        for (let size = words.length; size > 0; size--) {
            if (knownCliCommands.has(words.slice(0, size).join(" "))) {
                known = true
                break
            }
        }
        if (knownCliCommands.size > 0 && !known) {
            if (unreleasedCliCommands.has(words.join(" "))) {
                fail(
                    file,
                    `unreleased CLI command (present in the working tree, not in the release): axvora ${words.join(" ")}`,
                )
            } else {
                fail(file, `CLI command not in axvora --help inventory: axvora ${words.join(" ")}`)
            }
        }
        cliReferences += 1
    }

    for (const match of content.matchAll(/^\s*import\s+[^"']*from\s+["']([^"']+)["']/gm)) {
        const specifier = match[1]
        if (!specifier) continue
        imports += 1
        if (specifier.startsWith("@/") && !resolveImport(specifier)) {
            fail(file, `MDX import does not resolve: ${specifier}`)
        }
    }
}

if (failures.length > 0) {
    console.error(`Documentation integrity failed (${failures.length}):`)
    for (const failure of failures) console.error(`  - ${failure}`)
    process.exit(1)
}

console.log(
    `Documentation integrity passed: ${files} files, ${links} links, ${imports} imports, ${versions} dependency versions, ${revisions} pinned revisions, ${featureReferences} feature references, ${crates} crate references, ${cliReferences} CLI references.`,
)
