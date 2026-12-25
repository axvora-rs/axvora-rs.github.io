/* ---------------------------------------------------------------------------
 * Repository presentation configuration.
 *
 * Repository identity (name, responsibility, URL, branch) is generated from
 * the coordinator manifest. Only presentation choices - the short label, the
 * diagram group and whether a repository is focal - are editorial, and each
 * ecosystem repository must be categorised exactly once.
 * ------------------------------------------------------------------------- */
import { z } from "zod"
import { REPOSITORIES } from "./ecosystem"

export type RepositoryGroup = "framework" | "capabilities" | "tooling" | "examples"

const GROUP_IDS = ["framework", "capabilities", "tooling", "examples"] as const

const presentationSchema = z.strictObject({
    name: z.string().min(1),
    role: z.string().min(1),
    group: z.enum(GROUP_IDS),
    focal: z.boolean().optional(),
})

const PRESENTATION = z.array(presentationSchema).parse([
    { name: "axvora", role: "facade + CLI", group: "framework", focal: true },
    { name: "foundation", role: "core contracts", group: "framework" },
    { name: "runtime", role: "host + comms", group: "framework" },
    { name: "data", role: "database + query", group: "capabilities" },
    { name: "identity", role: "auth + tenancy", group: "capabilities" },
    { name: "messaging", role: "messaging + jobs", group: "capabilities" },
    { name: "storage", role: "storage + adapters", group: "capabilities" },
    { name: "enterprise", role: "audit ... i18n", group: "capabilities" },
    { name: "ai", role: "providers + agents", group: "capabilities" },
    { name: "crypto", role: "crypto policy", group: "capabilities" },
    { name: "harness", role: "agent harness", group: "tooling" },
    { name: "studio", role: "local workbench", group: "tooling" },
    { name: "integration", role: "examples + checks", group: "examples" },
])

const byName = new Map(PRESENTATION.map((entry) => [entry.name, entry]))
const repositoryNames = new Set(REPOSITORIES.map((repository) => repository.name))
const missing = REPOSITORIES.filter((repository) => !byName.has(repository.name)).map(
    (repository) => repository.name,
)
const unknown = PRESENTATION.filter((entry) => !repositoryNames.has(entry.name)).map(
    (entry) => entry.name,
)
if (missing.length > 0 || unknown.length > 0) {
    throw new Error(
        `Repository presentation is out of sync with the ecosystem manifest (missing: ${missing.join(", ") || "none"}; unknown: ${unknown.join(", ") || "none"}).`,
    )
}

export type EcosystemRepository = {
    name: string
    role: string
    group: RepositoryGroup
    focal?: boolean
    url: string
    responsibility: string
    defaultBranch: string | null
}

export const ECOSYSTEM_REPOSITORIES: EcosystemRepository[] = REPOSITORIES.map((repository) => {
    const presentation = byName.get(repository.name)
    if (!presentation) throw new Error(`No presentation for ${repository.name}`)
    return {
        name: repository.name,
        role: presentation.role,
        group: presentation.group,
        ...(presentation.focal === undefined ? {} : { focal: presentation.focal }),
        url: repository.url,
        responsibility: repository.responsibility,
        defaultBranch: repository.default_branch,
    }
})

export const REPOSITORY_GROUPS: { id: RepositoryGroup; label: string; note: string }[] = [
    { id: "framework", label: "Framework", note: "facade, contracts, host" },
    { id: "capabilities", label: "Capabilities", note: "one workspace per area" },
    { id: "tooling", label: "Tooling", note: "harness, studio" },
    { id: "examples", label: "Examples", note: "runnable + verification" },
]

/**
 * Axvora-named crates that are not members of a collected Cargo workspace.
 * `axvora-age` is a vendored fork under `crypto/forks`, referenced by the
 * crypto capability. Every entry here must still be an unresolved dependency
 * in the metadata, so this list cannot go stale.
 */
export const EXTERNAL_AXVORA_PACKAGES: string[] = ["axvora-age"]
