import {
    REQUEST_STAGES,
    SERVICE_GRAPH_RULES,
    SHUTDOWN_STAGES,
    STARTUP_STAGES,
    TOPOLOGIES,
} from "./data"
import {
    Annotation,
    Chip,
    Connector,
    DiagramFrame,
    InlineConnector,
    Node,
    Sequence,
    Zone,
} from "./primitives"

export function RequestLifecycleDiagram() {
    return (
        <DiagramFrame
            title="request lifecycle"
            kind="lifecycle"
            description="A request passes the router, the security guard, request context, the service router, a handler and declared capabilities before the response. The guard rejects bad credentials or a tenant mismatch."
            caption="The security guard is present only when the security capability is enabled."
        >
            <div className="max-w-xl">
                <Sequence steps={REQUEST_STAGES} />
            </div>
            <Annotation>
                Errors are RFC 9457 problem details. Domain logic never discovers infrastructure.
            </Annotation>
        </DiagramFrame>
    )
}

export function StartupSequenceDiagram() {
    return (
        <DiagramFrame
            title="startup and shutdown"
            kind="lifecycle"
            description="Startup parses configuration, validates the service graph, opens databases, starts services in dependency order and serves. Shutdown stops services in reverse order before closing pools."
            caption="Shutdown is the reverse of startup. A failed start rolls back the services already started."
        >
            <div className="grid gap-6 @2xl:grid-cols-2">
                <div>
                    <p className="mono-label mb-3 text-muted-foreground">start</p>
                    <Sequence steps={STARTUP_STAGES} />
                </div>
                <div className="@2xl:border-l @2xl:border-dashed @2xl:pl-6">
                    <p className="mono-label mb-3 text-muted-foreground">stop</p>
                    <Sequence steps={SHUTDOWN_STAGES} />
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
        <div className={remote ? "border border-dashed p-2" : "border bg-muted/20 p-2"}>
            <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                {label}
            </p>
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
            kind="topology"
            description="Embedded runs all services in one process. Standalone gives each service its own process. Hybrid mixes local and remote processes with the same domain contracts."
            caption="Remote communication has different failure and consistency guarantees from local calls."
            legend={[
                { label: "working example", swatch: "focal" },
                { label: "in development", swatch: "dashed" },
            ]}
        >
            <div className="grid gap-3 @2xl:grid-cols-3">
                {TOPOLOGIES.map((topology) => (
                    <Zone
                        key={topology.id}
                        label={topology.label}
                        meta={topology.status}
                        tone={topology.status === "available" ? "focal" : "boundary"}
                    >
                        <div className="flex flex-col gap-2">
                            {topology.processes.map((process) => (
                                <Process
                                    key={`${topology.id}-${process.label}-${process.services.join("-")}`}
                                    label={process.label}
                                    services={process.services}
                                    remote={process.remote ?? false}
                                />
                            ))}
                        </div>
                        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                            {topology.note}
                        </p>
                    </Zone>
                ))}
            </div>
        </DiagramFrame>
    )
}

function DependencyRow({
    from,
    to,
    kind,
}: {
    from: string
    to: string
    kind: "required" | "optional"
}) {
    return (
        <div className="flex flex-col @sm:flex-row @sm:items-center @sm:gap-2">
            <Node tone={kind === "required" ? "default" : "dashed"} className="@sm:flex-1">
                {from}
            </Node>
            <Connector label={kind} className="@sm:hidden" />
            <InlineConnector
                label={kind}
                tone={kind === "required" ? "default" : "dashed"}
                className="hidden @sm:flex @sm:flex-1"
            />
            <Node tone={kind === "required" ? "default" : "muted"} className="@sm:flex-1">
                {to}
            </Node>
        </div>
    )
}

export function ServiceGraphDiagram() {
    return (
        <DiagramFrame
            title="service dependency graph"
            kind="graph"
            description="A required dependency starts before its dependent. An optional dependency starts first when present and is skipped when absent. Invalid graphs are rejected before startup."
            caption="Registration order does not decide startup order; the graph does."
        >
            <div className="mx-auto flex max-w-lg flex-col gap-2">
                <DependencyRow from="users" to="orders" kind="required" />
                <DependencyRow from="notifications" to="started first if present" kind="optional" />
            </div>

            <div className="mx-auto mt-5 max-w-lg border-t border-dashed pt-3">
                <p className="mono-label mb-2 text-muted-foreground">rejected before startup</p>
                <ul className="flex flex-wrap gap-1.5">
                    {SERVICE_GRAPH_RULES.map((rule) => (
                        <li key={rule}>
                            <Chip>{rule}</Chip>
                        </li>
                    ))}
                </ul>
            </div>
        </DiagramFrame>
    )
}
