/* ---------------------------------------------------------------------------
 * Diagram data.
 *
 * Crate names, versions, features and internal dependency edges come from the
 * generated ecosystem snapshot (`ecosystem.json`, refreshed with
 * `bun run metadata:sync`). Only facts that cannot be derived - capability
 * grouping, provider display names, topology status - are written by hand.
 *
 * Presentation components read from here; they never hard-code project facts.
 * ------------------------------------------------------------------------- */
import {
    TOPOLOGIES as CONFIG_TOPOLOGIES,
    DIAGRAM_CAPABILITY_GROUPS,
    PROVIDER_FOOTNOTE,
    PROVIDER_MAP,
} from "@/config/capabilities"
import { assertCapabilityCatalog } from "@/config/capability-validation"
import {
    CARGO_METADATA,
    cargoPackage,
    FACADE_DEPENDENCIES,
    FACADE_FEATURES,
    HOST_DEPENDENCIES,
    PACKAGE_COUNT,
    repositoryOf,
    WORKSPACE_COUNT,
} from "@/config/ecosystem"
import {
    ECOSYSTEM_REPOSITORIES,
    REPOSITORY_GROUPS,
    type RepositoryGroup,
} from "@/config/repositories"

assertCapabilityCatalog()

export {
    CARGO_METADATA,
    cargoPackage,
    FACADE_DEPENDENCIES,
    FACADE_FEATURES,
    HOST_DEPENDENCIES,
    PACKAGE_COUNT,
    PROVIDER_FOOTNOTE,
    PROVIDER_MAP,
    REPOSITORY_GROUPS,
    repositoryOf,
    WORKSPACE_COUNT,
}

type CargoPackage = import("@/config/ecosystem").CargoPackage

function packagesIn(repository: string): CargoPackage[] {
    return CARGO_METADATA.repositories.find((entry) => entry.name === repository)?.packages ?? []
}

export type Repository = {
    name: string
    role: string
    group: RepositoryGroup
    focal?: boolean
    crates: string[]
}

export const REPOSITORIES: Repository[] = ECOSYSTEM_REPOSITORIES.map((repository) => ({
    name: repository.name,
    role: repository.role,
    group: repository.group,
    ...(repository.focal === undefined ? {} : { focal: repository.focal }),
    crates: packagesIn(repository.name).map((cargoPackage) => cargoPackage.name),
}))

export type CapabilityGroup = {
    id: string
    label: string
    crates: string[]
}

export const CAPABILITY_GROUPS: CapabilityGroup[] = DIAGRAM_CAPABILITY_GROUPS

/** One composition track per row: facade feature -> contract -> provider -> adapter. */
export type CompositionTrack = {
    id: string
    label: string
    feature: string
    contracts: string[]
    providerFeatures: string[]
    adapter: string
    focal?: boolean
}

export const COMPOSITION_TRACKS: CompositionTrack[] = [
    {
        id: "security",
        label: "identity",
        feature: "security",
        contracts: ["axvora-auth", "axvora-authz", "axvora-tenancy"],
        providerFeatures: ["auth-jwt", "auth-oidc-http"],
        adapter: "bearer guard · policy chain",
        focal: true,
    },
    {
        id: "jobs",
        label: "messaging",
        feature: "jobs-sqlite",
        contracts: ["axvora-jobs"],
        providerFeatures: ["jobs-sqlite"],
        adapter: "SQL queue · worker loop",
    },
    {
        id: "storage",
        label: "storage",
        feature: "storage-s3",
        contracts: ["axvora-storage"],
        providerFeatures: ["storage-s3"],
        adapter: "S3-compatible adapter",
    },
]

export type SequenceStepData = {
    title: string
    detail?: string
    branch?: string
    tone?: "default" | "focal" | "muted"
}

export const REQUEST_STAGES: SequenceStepData[] = [
    {
        title: "Axum router",
        detail: "The host assembles service routes into one router.",
    },
    {
        title: "Security guard",
        detail: "Bearer authentication and explicit tenant resolution.",
        branch: "missing credentials or principal/tenant mismatch → 401 / 403 problem details",
        tone: "focal",
    },
    {
        title: "RequestContext",
        detail: "The authenticated principal and tenant context reach the handler.",
    },
    {
        title: "Service router",
        detail: "Method and path dispatch to the owning service.",
    },
    {
        title: "Handler",
        detail: "Domain logic. No infrastructure discovery, no hidden global state.",
    },
    {
        title: "Declared capabilities",
        detail: "Database handles, jobs, storage, messaging, AI and crypto.",
    },
    {
        title: "Response",
        detail: "Success payload, or an RFC 9457 problem-details error.",
    },
]

export const STARTUP_STAGES: SequenceStepData[] = [
    { title: "Parse configuration", detail: "Profile merge and environment references." },
    {
        title: "Validate the service graph",
        detail: "Duplicate ids, cycles, missing required services and route conflicts.",
    },
    {
        title: "Open declared databases",
        detail: "Only databases referenced by active services; health-checked first.",
    },
    {
        title: "Start services",
        detail: "Dependency order. A failed hook rolls back the services already started.",
        tone: "focal",
    },
    { title: "Serve", detail: "HTTP routes plus liveness and readiness endpoints." },
]

export const SHUTDOWN_STAGES: SequenceStepData[] = [
    { title: "Shutdown signal", detail: "Graceful stop request." },
    { title: "Stop services", detail: "Reverse dependency order." },
    { title: "Close database pools", detail: "Host-owned resources close after service hooks." },
    { title: "Exit", detail: "The process ends.", tone: "muted" },
]

export const SERVICE_CALL_STAGES: SequenceStepData[] = [
    {
        title: "Typed call",
        detail: "The caller implements ServiceCall: a static service id and path, a response type.",
        branch: "JSON request and response · paths are static relative ASCII segments",
    },
    {
        title: "ServiceClient",
        detail: "Resolves delivery through a replaceable ServiceTransport.",
    },
    {
        title: "Local handler first",
        detail: "An in-process operation registered at the composition root takes precedence.",
        tone: "focal",
    },
    {
        title: "HTTP transport",
        detail: "Falls through only when no local provider exists. Plain HTTP is rejected outside loopback.",
        branch: "token from an environment variable or secret provider · redirects disabled",
    },
    {
        title: "Target handler",
        detail: "Executes the operation and returns the typed response.",
    },
    {
        title: "Result",
        detail: "Calls never retry automatically: a client cannot know whether a timed-out write committed.",
    },
]

export const SERVICE_CALL_BUDGETS = [
    "1 MiB request limit",
    "1 MiB response limit",
    "64 active handlers",
    "Overloaded instead of queueing",
    "Per-service deadlines",
]

export type Topology = {
    id: "embedded" | "standalone" | "hybrid"
    label: string
    status: "available" | "in development"
    note: string
    processes: { label: string; services: string[]; remote?: boolean }[]
}

export const TOPOLOGIES: Topology[] = CONFIG_TOPOLOGIES.map((topology) => ({
    id: topology.id,
    label: topology.label,
    status: topology.status,
    note: topology.summary,
    processes: topology.processes.map((process) => ({
        label: process.label,
        services: process.services,
        ...(process.remote === undefined ? {} : { remote: process.remote }),
    })),
}))

export const SERVICE_GRAPH_RULES = [
    "cycles",
    "duplicate service ids",
    "missing required services",
    "conflicting HTTP routes",
]

export const SECURITY_CHECKS = [
    { label: "authenticate", detail: "Bearer token or API key → Principal" },
    { label: "resolve tenant", detail: "Explicit tenant context, never from input alone" },
    { label: "authorize", detail: "Deny by default · RBAC / ABAC policy chain" },
    { label: "guard tenant", detail: "Reject missing or mismatched tenant context" },
]

export const TENANCY_RULES = [
    "A missing tenant is absence, never an empty string or default tenant.",
    "Tenant-less and tenant-scoped owners are distinct scopes for uniqueness, reads, deletes and purges.",
    "Authorization and tenant checks fail closed at the use-case and persistence boundary.",
    "Flags select behaviour, never access.",
]

export type ChainLayer = { name: string; meta: string; focal?: boolean }

export const FRAMEWORK_CHAIN: ChainLayer[] = [
    { name: "application services", meta: "consume public contracts" },
    { name: "axvora facade", meta: "re-exports capabilities behind features" },
    { name: "axvora-host", meta: "composition · http · lifecycle", focal: true },
]

export const IMPLEMENTATION_CHAIN: ChainLayer[] = [
    { name: "capability crates", meta: "own domain contracts + adapters" },
    { name: "provider features", meta: "optional adapters, never defaults" },
]
