/* ---------------------------------------------------------------------------
 * Capability catalog (client-safe).
 *
 * This is editorial taxonomy, not ecosystem fact: which capability a crate
 * belongs to, how mature it is, and the human-readable provider labels.
 * Everything mechanical - crate existence, facade features, provider feature
 * names - is validated against the generated ecosystem metadata by
 * `capability-validation.ts`, which runs on the server/build path only. This
 * module deliberately imports no snapshot and no schema library so client
 * components stay small.
 *
 * One catalog feeds the landing page and the documentation diagrams.
 * ------------------------------------------------------------------------- */

export type Maturity = "implemented" | "initial" | "partial" | "roadmap"

const MATURITY_LABELS: Record<Maturity, string> = {
    implemented: "Implemented foundation",
    initial: "Initial implementation",
    partial: "Partial",
    roadmap: "Roadmap / active development",
}

export type Provider = {
    label: string
    /** Facade feature that enables the provider, when one exists. */
    feature?: string | undefined
}

type ProviderRow = {
    id: string
    label: string
    providers: Provider[]
}

export type CapabilityInput = {
    id: string
    name: string
    summary: string
    maturity: Maturity
    /** Whether the capability appears on the landing page. */
    landing: boolean
    /** Crates shown in the capability-layers diagram; empty means not shown. */
    crates: string[]
    /** Facade features offered by the composition examples. */
    features: string[]
    providerRows: ProviderRow[]
}

export const CAPABILITY_INPUT: CapabilityInput[] = [
    {
        id: "http",
        name: "HTTP & query",
        maturity: "initial",
        landing: true,
        crates: [],
        features: ["api", "query"],
        summary:
            "Problem-details errors, validation, bounded pagination, ETags and allow-listed query filters.",
        providerRows: [
            {
                id: "http",
                label: "HTTP",
                providers: [{ label: "Axum" }, { label: "RFC 9457" }],
            },
        ],
    },
    {
        id: "data",
        name: "Data & transactions",
        maturity: "partial",
        landing: true,
        crates: ["axvora-db", "axvora-query", "axvora-api"],
        features: ["database", "sqlite"],
        summary:
            "Named connections, explicit transactions, service-owned migrations and typed query compilation.",
        providerRows: [
            {
                id: "database",
                label: "database",
                providers: [
                    { label: "SQLite", feature: "sqlite" },
                    { label: "PostgreSQL", feature: "postgres" },
                    { label: "MySQL", feature: "mysql" },
                ],
            },
        ],
    },
    {
        id: "identity",
        name: "Identity & tenancy",
        maturity: "initial",
        landing: true,
        crates: ["axvora-auth", "axvora-authz", "axvora-tenancy"],
        features: ["auth", "authz", "tenancy"],
        summary:
            "Authentication contracts, deny-by-default RBAC/ABAC and tenant-scoped request context.",
        providerRows: [
            {
                id: "identity",
                label: "identity",
                providers: [
                    { label: "API keys", feature: "auth" },
                    { label: "JWT", feature: "auth-jwt" },
                    { label: "OIDC", feature: "auth-oidc-http" },
                    { label: "LDAP", feature: "auth-ldap" },
                    { label: "Keycloak", feature: "auth" },
                ],
            },
        ],
    },
    {
        id: "messaging",
        name: "Messaging & jobs",
        maturity: "initial",
        landing: true,
        crates: ["axvora-messaging", "axvora-jobs"],
        features: ["messaging", "jobs"],
        summary:
            "Outbox and inbox, retries, dead letters, cron schedules and durable worker queues.",
        providerRows: [
            {
                id: "messaging",
                label: "messaging",
                providers: [
                    { label: "SQLite", feature: "messaging-sqlite" },
                    { label: "PostgreSQL", feature: "messaging-postgres" },
                    { label: "MySQL", feature: "messaging-mysql" },
                    { label: "Redis Streams", feature: "messaging-redis" },
                ],
            },
            {
                id: "jobs",
                label: "jobs",
                providers: [
                    { label: "in-memory", feature: "jobs" },
                    { label: "SQLite", feature: "jobs-sqlite" },
                    { label: "PostgreSQL", feature: "jobs-postgres" },
                    { label: "MySQL", feature: "jobs-mysql" },
                ],
            },
        ],
    },
    {
        id: "storage",
        name: "Storage & transfer",
        maturity: "initial",
        landing: true,
        crates: ["axvora-storage", "axvora-documents", "axvora-transfer"],
        features: ["storage", "documents", "transfer"],
        summary:
            "Streaming storage, typed documents and bounded CSV, JSON-lines, XML and XLSX transfer.",
        providerRows: [
            {
                id: "storage",
                label: "storage",
                providers: [
                    { label: "filesystem", feature: "storage" },
                    { label: "S3", feature: "storage-s3" },
                    { label: "Azure Blob", feature: "storage-azure" },
                ],
            },
        ],
    },
    {
        id: "ai",
        name: "AI & MCP",
        maturity: "roadmap",
        landing: true,
        crates: ["axvora-ai"],
        features: ["ai", "ai-mcp"],
        summary:
            "Model providers, typed tools, MCP transports, retrieval and bounded agent execution.",
        providerRows: [
            {
                id: "ai",
                label: "ai",
                providers: [
                    { label: "OpenAI-compatible", feature: "ai-provider-openai" },
                    { label: "Ollama", feature: "ai-provider-ollama" },
                    { label: "Unsloth", feature: "ai-provider-unsloth" },
                ],
            },
        ],
    },
    {
        id: "enterprise",
        name: "Enterprise services",
        maturity: "initial",
        landing: true,
        crates: [
            "axvora-audit",
            "axvora-notifications",
            "axvora-integration",
            "axvora-workflow",
            "axvora-calendar",
            "axvora-flags",
            "axvora-i18n",
        ],
        features: ["audit", "workflow", "flags", "i18n"],
        summary:
            "Hash-chained audit, workflows, feature flags, notifications and locale-aware formatting.",
        providerRows: [
            {
                id: "audit",
                label: "audit",
                providers: [{ label: "SQL audit", feature: "audit" }],
            },
            {
                id: "notifications",
                label: "notifications",
                providers: [
                    { label: "in-memory", feature: "notifications" },
                    { label: "SMTP", feature: "notifications-smtp" },
                ],
            },
        ],
    },
    {
        id: "runtime",
        name: "Runtime & observability",
        maturity: "partial",
        landing: true,
        crates: ["axvora-communication", "axvora-resilience", "axvora-observability"],
        features: ["service-communication", "resilience", "observability"],
        summary:
            "Typed service calls, circuit breakers, health aggregation, metrics and structured tracing.",
        providerRows: [
            {
                id: "observability",
                label: "observability",
                providers: [
                    { label: "Prometheus", feature: "observability" },
                    { label: "OTLP/HTTP", feature: "observability-otlp" },
                ],
            },
        ],
    },
    {
        id: "crypto",
        name: "Cryptography",
        maturity: "initial",
        landing: false,
        crates: ["axvora-crypto"],
        features: ["crypto"],
        summary: "Provider-backed encryption, signatures and key policy.",
        providerRows: [
            {
                id: "crypto",
                label: "crypto",
                providers: [
                    { label: "OpenBao Transit", feature: "crypto-openbao-transit" },
                    { label: "age", feature: "crypto-envelope-age" },
                    { label: "ML-DSA", feature: "crypto-ml-dsa" },
                ],
            },
        ],
    },
]

export type CapabilityGroup = {
    id: string
    name: string
    features: string[]
    providers: string[]
    maturity: Maturity
    maturityLabel: string
    summary: string
}

function providersOf(capability: CapabilityInput): string[] {
    return [...new Set(capability.providerRows.flatMap((row) => row.providers.map((p) => p.label)))]
}

const landingGroups = CAPABILITY_INPUT.filter((capability) => capability.landing).map(
    (capability): CapabilityGroup => ({
        id: capability.id,
        name: capability.name,
        features: capability.features,
        providers: providersOf(capability),
        maturity: capability.maturity,
        maturityLabel: MATURITY_LABELS[capability.maturity],
        summary: capability.summary,
    }),
)
if (landingGroups.length === 0) throw new Error("Capability catalog has no landing groups.")

export const CAPABILITY_GROUPS: [CapabilityGroup, ...CapabilityGroup[]] = landingGroups as [
    CapabilityGroup,
    ...CapabilityGroup[],
]

export const DIAGRAM_CAPABILITY_GROUPS = CAPABILITY_INPUT.filter(
    (capability) => capability.crates.length > 0,
).map((capability) => ({
    id: capability.id,
    label: capability.name,
    crates: capability.crates,
}))

export const PROVIDER_MAP: { capability: string; providers: Provider[] }[] =
    CAPABILITY_INPUT.flatMap((capability) =>
        capability.providerRows.map((row) => ({ capability: row.label, providers: row.providers })),
    )

export const PROVIDER_FOOTNOTE =
    "In-memory implementations serve tests and single-process hosts. They are not durable providers."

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

export type TopologyId = "embedded" | "standalone" | "hybrid"

export type Topology = {
    id: TopologyId
    label: string
    summary: string
    status: "available" | "in development"
    points: string[]
    processes: { label: string; services: string[]; remote?: boolean | undefined }[]
}

export const TOPOLOGIES: [Topology, ...Topology[]] = [
    {
        id: "embedded",
        label: "Embedded",
        summary: "Multiple services in one process.",
        status: "available",
        points: [
            "Simple development and shared runtime resources.",
            "The composition root validates one service graph.",
        ],
        processes: [{ label: "one process", services: ["api", "orders", "jobs"] }],
    },
    {
        id: "standalone",
        label: "Standalone",
        summary: "A service running in its own process.",
        status: "in development",
        points: [
            "Independent scaling and operational isolation.",
            "Remote calls keep their failure guarantees explicit.",
        ],
        processes: [
            { label: "process", services: ["api"] },
            { label: "process", services: ["orders"] },
            { label: "process", services: ["jobs"] },
        ],
    },
    {
        id: "hybrid",
        label: "Hybrid",
        summary: "A combination of local and remote services.",
        status: "in development",
        points: [
            "Incremental extraction without replacing the architecture.",
            "The same domain logic, moved one service at a time.",
        ],
        processes: [
            { label: "local process", services: ["api", "orders"] },
            { label: "remote", services: ["jobs"], remote: true },
        ],
    },
]

if (new Set(TOPOLOGIES.map((topology) => topology.id)).size !== TOPOLOGIES.length) {
    throw new Error("Topology configuration has duplicate ids.")
}
