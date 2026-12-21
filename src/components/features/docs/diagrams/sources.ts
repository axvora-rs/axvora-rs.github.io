/* ---------------------------------------------------------------------------
 * Diagram sources.
 *
 * This is the single place that lists the ecosystem checkouts. The Cargo
 * metadata synchroniser reads it to know which workspaces to inspect, and
 * `data.ts` joins it with the generated metadata artifact.
 * ------------------------------------------------------------------------- */

export type RepositoryGroup = "framework" | "capabilities" | "tooling" | "examples"

export type EcosystemRepository = {
    name: string
    role: string
    group: RepositoryGroup
    focal?: boolean
}

export const ECOSYSTEM_REPOSITORIES: EcosystemRepository[] = [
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
    { name: "studio", role: "desktop studio", group: "tooling" },
    { name: "integration", role: "examples + checks", group: "examples" },
]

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
