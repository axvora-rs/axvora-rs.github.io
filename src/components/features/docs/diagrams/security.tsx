import { SECURITY_CHECKS, TENANCY_RULES } from "./data"
import { Chip, Connector, DiagramFrame, Node, Zone } from "./primitives"

export function SecurityBoundaryDiagram() {
    return (
        <DiagramFrame
            title="security boundaries"
            kind="boundaries"
            description="Untrusted input crosses the security guard, which authenticates, resolves the tenant, authorizes and guards tenant context. The handler receives a request context. Persistence repeats tenant checks and fails closed."
            caption="Every boundary fails closed: authentication, authorization, tenancy and persistence."
            legend={[
                { label: "enforced boundary", swatch: "focal" },
                { label: "trust boundary", swatch: "dashed" },
            ]}
        >
            <div className="mx-auto max-w-xl">
                <Zone label="untrusted input" meta="never trusted alone" tone="boundary">
                    <div className="grid gap-1.5 @sm:grid-cols-2">
                        <Chip>bearer token</Chip>
                        <Chip>tenant header</Chip>
                    </div>
                </Zone>

                <Connector label="crosses boundary" />

                <Zone label="http security guard" meta="fail closed" tone="focal">
                    <ol className="grid gap-1.5">
                        {SECURITY_CHECKS.map((check, index) => (
                            <li
                                key={check.label}
                                className="flex items-start gap-2 border bg-background px-2 py-1.5"
                            >
                                <span className="mt-0.5 font-mono text-[10px] tabular-nums text-muted-foreground">
                                    {String(index + 1).padStart(2, "0")}
                                </span>
                                <div className="min-w-0">
                                    <p className="font-mono text-[11px] leading-tight">
                                        {check.label}
                                    </p>
                                    <p className="mt-0.5 text-[10px] leading-snug text-muted-foreground">
                                        {check.detail}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ol>

                    <Connector label="context established" />

                    <Node tone="muted" meta="principal · tenant">
                        RequestContext
                    </Node>
                </Zone>

                <Connector label="dispatch" />

                <Node meta="no infrastructure discovery">service handler</Node>

                <Connector label="persist" tone="dashed" />

                <Zone label="persistence boundary" meta="checks fail closed" tone="boundary">
                    <div className="grid gap-1.5 @sm:grid-cols-2">
                        <Chip>parameterized queries</Chip>
                        <Chip>bounded reads</Chip>
                        <Chip>tenant predicate</Chip>
                        <Chip>explicit transactions</Chip>
                    </div>
                </Zone>

                <Connector />

                <Node tone="solid" meta="tenant-scoped rows">
                    data store
                </Node>

                <div className="mt-5 border-t border-dashed pt-3">
                    <p className="mono-label mb-2 text-muted-foreground">tenancy invariants</p>
                    <ul className="grid gap-1.5">
                        {TENANCY_RULES.map((rule) => (
                            <li
                                key={rule}
                                className="flex gap-2 text-xs leading-relaxed text-muted-foreground"
                            >
                                <span
                                    aria-hidden="true"
                                    className="mt-1.5 size-1 shrink-0 bg-signal"
                                />
                                {rule}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </DiagramFrame>
    )
}
