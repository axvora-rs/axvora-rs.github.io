import { Arrow, Chip, DiagramFrame, Node, Row } from "./primitives"

const CAPABILITIES = ["data", "identity", "messaging", "storage", "ai", "security"]

const REPOSITORIES = [
    { name: "axvora", role: "facade + CLI" },
    { name: "foundation", role: "core contracts" },
    { name: "runtime", role: "host + comms" },
    { name: "data", role: "database + query" },
    { name: "identity", role: "auth + tenancy" },
    { name: "messaging", role: "messaging + jobs" },
    { name: "storage", role: "storage + integration" },
    { name: "enterprise", role: "audit ... i18n" },
    { name: "ai", role: "providers + agents" },
    { name: "crypto", role: "crypto policy" },
    { name: "harness", role: "agent harness" },
    { name: "studio", role: "desktop studio" },
    { name: "integration", role: "examples + verification" },
]

export function ArchitectureDiagram() {
    return (
        <DiagramFrame
            title="application architecture"
            caption="Conceptual. Not every capability or provider shown is fully implemented."
        >
            <div className="mx-auto flex max-w-xl flex-col items-stretch">
                <div className="grid grid-cols-3 gap-2">
                    <Chip>orders</Chip>
                    <Chip>users</Chip>
                    <Chip>billing</Chip>
                </div>

                <Arrow label="registered on" />

                <Node tone="strong">
                    application host
                    <span className="mt-1 block font-mono text-[11px] text-muted-foreground">
                        configuration / lifecycle / http
                    </span>
                </Node>

                <Arrow label="exposes" />

                <div className="grid grid-cols-3 gap-2">
                    {CAPABILITIES.map((capability) => (
                        <Chip key={capability}>{capability}</Chip>
                    ))}
                </div>

                <Arrow label="backed by" />

                <Node tone="dashed">
                    providers
                    <span className="mt-1 block font-mono text-[11px]">
                        sqlx / jwt / redis / s3 / models / openbao
                    </span>
                </Node>
            </div>
        </DiagramFrame>
    )
}

export function CapabilityLayersDiagram() {
    return (
        <DiagramFrame
            title="capability layers"
            caption="A feature enables a contract; a provider feature enables an adapter."
        >
            <div className="flex flex-col gap-2 font-mono text-xs">
                <div className="grid items-center gap-2 sm:grid-cols-[110px_1fr]">
                    <span className="text-muted-foreground">facade</span>
                    <Node tone="strong" className="text-left">
                        axvora = &#123; features = [...] &#125;
                    </Node>
                </div>

                <div className="grid items-center gap-2 sm:grid-cols-[110px_1fr]">
                    <span className="text-muted-foreground">contracts</span>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        <Chip>axvora-api</Chip>
                        <Chip>axvora-auth</Chip>
                        <Chip>axvora-jobs</Chip>
                        <Chip>axvora-storage</Chip>
                        <Chip>axvora-ai</Chip>
                        <Chip>axvora-crypto</Chip>
                    </div>
                </div>

                <div className="grid items-center gap-2 sm:grid-cols-[110px_1fr]">
                    <span className="text-muted-foreground">providers</span>
                    <Node tone="dashed" className="text-left">
                        sqlite / postgres / mysql / redis / s3 / azure / jwt / oidc / openai /
                        ollama / openbao
                    </Node>
                </div>
            </div>
        </DiagramFrame>
    )
}

export function RepositoryMapDiagram() {
    return (
        <DiagramFrame
            title="ecosystem repositories"
            caption="Each repository is its own Cargo workspace and git repository."
        >
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {REPOSITORIES.map((repository) => (
                    <Node
                        key={repository.name}
                        tone={repository.name === "axvora" ? "strong" : "default"}
                        className="px-2 py-2"
                    >
                        <span className="font-mono text-xs">{repository.name}</span>
                        <span className="mt-0.5 block text-[10px] text-muted-foreground">
                            {repository.role}
                        </span>
                    </Node>
                ))}
            </div>
        </DiagramFrame>
    )
}

export function ServiceGraphDiagram() {
    return (
        <DiagramFrame
            title="service dependency graph"
            caption="Registration order does not decide startup order; the graph does."
        >
            <div className="flex flex-col items-center gap-3">
                <Row className="w-full max-w-md items-center">
                    <Node className="flex-1">users</Node>
                    <span className="font-mono text-[10px] text-muted-foreground">required →</span>
                    <Node className="flex-1">orders</Node>
                </Row>

                <Row className="w-full max-w-md items-center">
                    <Node tone="dashed" className="flex-1">
                        notifications
                    </Node>
                    <span className="font-mono text-[10px] text-muted-foreground">optional →</span>
                    <Node tone="muted" className="flex-1">
                        skipped if absent
                    </Node>
                </Row>
            </div>
        </DiagramFrame>
    )
}
