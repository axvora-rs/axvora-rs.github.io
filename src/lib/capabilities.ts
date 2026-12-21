export type Maturity = "implemented" | "initial" | "partial" | "roadmap"

export type CapabilityGroup = {
    id: string
    name: string
    features: string[]
    providers: string[]
    maturity: Maturity
    maturityLabel: string
    summary: string
}

const MATURITY_LABELS: Record<Maturity, string> = {
    implemented: "Implemented foundation",
    initial: "Initial implementation",
    partial: "Partial",
    roadmap: "Roadmap / active development",
}

export const CAPABILITY_GROUPS: [CapabilityGroup, ...CapabilityGroup[]] = [
    {
        id: "http",
        name: "HTTP & query",
        features: ["api", "query"],
        providers: ["Axum", "RFC 9457"],
        maturity: "initial",
        maturityLabel: MATURITY_LABELS.initial,
        summary:
            "Problem-details errors, validation, bounded pagination, ETags and allow-listed query filters.",
    },
    {
        id: "data",
        name: "Data & transactions",
        features: ["database", "sqlite"],
        providers: ["SQLite", "PostgreSQL", "MySQL"],
        maturity: "partial",
        maturityLabel: MATURITY_LABELS.partial,
        summary:
            "Named connections, explicit transactions, service-owned migrations and typed query compilation.",
    },
    {
        id: "identity",
        name: "Identity & tenancy",
        features: ["auth", "authz", "tenancy"],
        providers: ["JWT", "OIDC", "LDAP", "API keys"],
        maturity: "initial",
        maturityLabel: MATURITY_LABELS.initial,
        summary:
            "Authentication contracts, deny-by-default RBAC/ABAC and tenant-scoped request context.",
    },
    {
        id: "messaging",
        name: "Messaging & jobs",
        features: ["messaging", "jobs"],
        providers: ["SQLite", "PostgreSQL", "Redis"],
        maturity: "initial",
        maturityLabel: MATURITY_LABELS.initial,
        summary:
            "Outbox and inbox, retries, dead letters, cron schedules and durable worker queues.",
    },
    {
        id: "storage",
        name: "Storage & transfer",
        features: ["storage", "documents", "transfer"],
        providers: ["filesystem", "S3", "Azure"],
        maturity: "initial",
        maturityLabel: MATURITY_LABELS.initial,
        summary:
            "Streaming storage, typed documents and bounded CSV, JSON-lines, XML and XLSX transfer.",
    },
    {
        id: "ai",
        name: "AI & MCP",
        features: ["ai", "ai-mcp"],
        providers: ["OpenAI", "Ollama", "Unsloth"],
        maturity: "roadmap",
        maturityLabel: MATURITY_LABELS.roadmap,
        summary:
            "Model providers, typed tools, MCP transports, retrieval and bounded agent execution.",
    },
    {
        id: "enterprise",
        name: "Enterprise services",
        features: ["audit", "workflow", "flags", "i18n"],
        providers: ["SQL audit", "SMTP"],
        maturity: "initial",
        maturityLabel: MATURITY_LABELS.initial,
        summary:
            "Hash-chained audit, workflows, feature flags, notifications and locale-aware formatting.",
    },
    {
        id: "runtime",
        name: "Runtime & observability",
        features: ["service-communication", "resilience", "observability"],
        providers: ["Prometheus", "OTLP"],
        maturity: "partial",
        maturityLabel: MATURITY_LABELS.partial,
        summary:
            "Typed service calls, circuit breakers, health aggregation, metrics and structured tracing.",
    },
]

export type TopologyId = "embedded" | "standalone" | "hybrid"

export type Topology = {
    id: TopologyId
    label: string
    summary: string
    status: string
    points: string[]
}

export const TOPOLOGIES: [Topology, ...Topology[]] = [
    {
        id: "embedded",
        label: "Embedded",
        summary: "Multiple services in one process.",
        status: "Working example",
        points: [
            "Simple development and shared runtime resources.",
            "The composition root validates one service graph.",
        ],
    },
    {
        id: "standalone",
        label: "Standalone",
        summary: "A service running in its own process.",
        status: "Under development",
        points: [
            "Independent scaling and operational isolation.",
            "Remote calls keep their failure guarantees explicit.",
        ],
    },
    {
        id: "hybrid",
        label: "Hybrid",
        summary: "A combination of local and remote services.",
        status: "Under development",
        points: [
            "Incremental extraction without replacing the architecture.",
            "The same domain logic, moved one service at a time.",
        ],
    },
]
