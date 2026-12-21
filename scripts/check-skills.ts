import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import matter from "gray-matter"

/**
 * Skills integrity: frontmatter, provenance pins, lockfile consistency,
 * reviewed executable content and routing references.
 *
 * Runs offline against the committed tree, so CI can verify the skill layer
 * without the `skills` CLI or network access. Governance: docs/skills.md.
 */
const skillsRoot = path.join(".agents", "skills")
const lockPath = "skills-lock.json"
const problems: string[] = []

/**
 * Executable content that has been reviewed. A skill update that adds or
 * changes a script must be reviewed and added here explicitly.
 */
const REVIEWED_SCRIPTS = new Set([
    ".agents/skills/stitched-full-page-capture/scripts/stitch_full_page_capture.mjs",
])

type LockEntry = {
    commit?: string
    source?: string
    sourceType?: string
    skillPath?: string
    computedHash?: string
}

const installed = new Map<string, string>()
if (existsSync(skillsRoot)) {
    for (const entry of readdirSync(skillsRoot, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue
        const file = path.join(skillsRoot, entry.name, "SKILL.md")
        if (!existsSync(file)) {
            problems.push(`skill directory without SKILL.md: ${entry.name}`)
            continue
        }
        const { data, content } = matter(readFileSync(file, "utf8"))
        if (typeof data.name !== "string" || !data.name.trim()) {
            problems.push(`${entry.name}: frontmatter name is required`)
        }
        if (typeof data.description !== "string" || !data.description.trim()) {
            problems.push(`${entry.name}: frontmatter description is required`)
        }
        if (!content.trim()) problems.push(`${entry.name}: empty skill body`)
        installed.set(entry.name, typeof data.description === "string" ? data.description : "")
    }
} else {
    problems.push(`missing skills directory: ${skillsRoot}`)
}

let locked = 0
if (!existsSync(lockPath)) {
    problems.push(`missing ${lockPath}`)
} else {
    const lock = JSON.parse(readFileSync(lockPath, "utf8")) as { skills: Record<string, LockEntry> }
    const entries = Object.entries(lock.skills ?? {})
    locked = entries.length
    for (const [id, entry] of entries) {
        if (!entry.source) problems.push(`${id}: lock entry has no source`)
        if (entry.sourceType === "github" && !/^[0-9a-f]{40}$/.test(entry.commit ?? "")) {
            problems.push(`${id}: github source must pin a 40-hex commit`)
        }
        if (!entry.skillPath) problems.push(`${id}: lock entry has no skillPath`)
        if (!installed.has(id)) problems.push(`${id}: locked but not installed under ${skillsRoot}`)
    }
    for (const id of installed.keys()) {
        // Native AXVORA skills are authored and versioned here, not fetched upstream.
        if (id.startsWith("axvora-")) continue
        if (!lock.skills[id]) problems.push(`${id}: installed but missing from ${lockPath}`)
    }
}

let scripts = 0
for (const raw of new Bun.Glob(`${skillsRoot}/**/*`).scanSync({ onlyFiles: true })) {
    const file = path.normalize(raw)
    if (!/\.(mjs|cjs|js|ts|sh|py)$/.test(file)) continue
    scripts += 1
    if (!REVIEWED_SCRIPTS.has(file)) problems.push(`unreviewed executable content: ${file}`)
}

const agents = readFileSync("AGENTS.md", "utf8")
const routing = agents.split("## Skills routing")[1]?.split(/\n## /)[0] ?? ""
if (!routing) problems.push("AGENTS.md has no Skills routing section")
for (const row of routing.split("\n")) {
    if (!row.startsWith("|")) continue
    for (const cell of row.split("|").slice(2, 4)) {
        for (const match of cell.matchAll(/`([a-z0-9]+(?:-[a-z0-9]+)*)`/g)) {
            const id = match[1] ?? ""
            if (!installed.has(id))
                problems.push(`AGENTS.md routing references unknown skill: ${id}`)
        }
    }
}

if (problems.length > 0) {
    console.error(`Skills integrity failed (${problems.length}):`)
    for (const problem of problems) console.error(`  - ${problem}`)
    process.exit(1)
}

const native = [...installed.keys()].filter((id) => id.startsWith("axvora-")).length
console.log(
    `Skills integrity passed: ${installed.size} skills (${native} native, ${installed.size - native} external), ${locked} locked, ${scripts} reviewed script(s).`,
)
