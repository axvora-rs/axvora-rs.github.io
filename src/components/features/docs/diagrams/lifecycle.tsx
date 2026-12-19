import { Arrow, DiagramFrame, Node, Stage } from "./primitives"

const REQUEST_STAGES = [
    {
        title: "Axum router",
        detail: "The host assembles service routes into one router.",
    },
    {
        title: "security guard (optional)",
        detail: "Bearer authentication, explicit tenant resolution, deny-by-default authorization.",
    },
    {
        title: "RequestContext",
        detail: "The authenticated principal and tenant context are available to handlers.",
    },
    {
        title: "service router",
        detail: "Method and path dispatch to the owning service.",
    },
    {
        title: "handler",
        detail: "Domain logic. No infrastructure discovery, no hidden global state.",
    },
    {
        title: "capabilities",
        detail: "Declared database handles, jobs, storage, messaging, AI, crypto.",
    },
    {
        title: "response",
        detail: "Success payload, or an RFC 9457 problem-details error.",
    },
]

export function RequestLifecycleDiagram() {
    return (
        <DiagramFrame
            title="request lifecycle"
            caption="The security guard is present only when the security capability is enabled."
        >
            <div className="mx-auto flex max-w-xl flex-col">
                {REQUEST_STAGES.map((stage, index) => (
                    <Stage
                        key={stage.title}
                        index={index + 1}
                        title={stage.title}
                        detail={stage.detail}
                    />
                ))}
            </div>
        </DiagramFrame>
    )
}

export function StartupSequenceDiagram() {
    return (
        <DiagramFrame
            title="startup and shutdown"
            caption="Shutdown is the reverse of startup. A failed start rolls back already-started services."
        >
            <div className="grid gap-6 sm:grid-cols-2">
                <div className="flex flex-col items-stretch">
                    <p className="mb-2 font-mono text-xs text-muted-foreground">start</p>
                    <Node>parse configuration</Node>
                    <Arrow />
                    <Node>validate graph</Node>
                    <Arrow label="duplicates / cycles / routes" />
                    <Node>open declared databases</Node>
                    <Arrow label="health check" />
                    <Node>start services</Node>
                    <Arrow label="dependency order" />
                    <Node tone="strong">ready / serve</Node>
                </div>

                <div className="flex flex-col items-stretch">
                    <p className="mb-2 font-mono text-xs text-muted-foreground">stop</p>
                    <Node>shutdown signal</Node>
                    <Arrow />
                    <Node>stop services</Node>
                    <Arrow label="reverse order" />
                    <Node>close database pools</Node>
                    <Arrow />
                    <Node tone="muted">process exits</Node>

                    <p className="mt-5 border-t border-dashed pt-3 text-xs text-muted-foreground">
                        A service whose start hook fails is rolled back together with the services
                        already started.
                    </p>
                </div>
            </div>
        </DiagramFrame>
    )
}

function Process({
    label,
    services,
    remote = false,
}: {
    label: string
    services: string[]
    remote?: boolean
}) {
    return (
        <div className={remote ? "border border-dashed p-2" : "border p-2"}>
            <p className="mb-2 font-mono text-[10px] text-muted-foreground">{label}</p>
            <div className="flex flex-col gap-1">
                {services.map((service) => (
                    <div
                        key={service}
                        className="border bg-background px-2 py-1.5 text-center font-mono text-[11px]"
                    >
                        {service}
                    </div>
                ))}
            </div>
        </div>
    )
}

export function TopologyDiagram() {
    return (
        <DiagramFrame
            title="deployment topologies"
            caption="Embedded has a working example. Standalone and hybrid are under development."
        >
            <div className="grid gap-3 sm:grid-cols-3">
                <div>
                    <p className="mb-2 font-mono text-xs">embedded</p>
                    <Process label="one process" services={["api", "orders", "jobs"]} />
                </div>

                <div>
                    <p className="mb-2 font-mono text-xs">standalone</p>
                    <div className="grid gap-2">
                        <Process label="process" services={["api"]} />
                        <Process label="process" services={["orders"]} />
                        <Process label="process" services={["jobs"]} />
                    </div>
                </div>

                <div>
                    <p className="mb-2 font-mono text-xs">hybrid</p>
                    <div className="grid gap-2">
                        <Process label="local process" services={["api", "orders"]} />
                        <Process label="remote" services={["jobs"]} remote />
                    </div>
                </div>
            </div>
        </DiagramFrame>
    )
}
