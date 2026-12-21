import { ArrowUpRight } from "lucide-react"
import { Link } from "@/i18n/navigation"

const GUIDES = [
    {
        title: "Build an HTTP service",
        detail: "router, service, host",
        href: "/docs/guides/build-an-http-service",
        tag: "start",
    },
    {
        title: "Modular monolith",
        detail: "many services, one process",
        href: "/docs/guides/modular-monolith",
        tag: "compose",
    },
    {
        title: "Database",
        detail: "connections, transactions, migrations",
        href: "/docs/guides/database",
        tag: "data",
    },
    {
        title: "Authentication and security",
        detail: "JWT, OIDC, RBAC, tenancy",
        href: "/docs/guides/authentication",
        tag: "identity",
    },
    {
        title: "Jobs and messaging",
        detail: "outbox, queues, retries",
        href: "/docs/guides/jobs-and-messaging",
        tag: "async",
    },
    {
        title: "AI and MCP",
        detail: "providers, tools, agents",
        href: "/docs/guides/ai-and-mcp",
        tag: "ai",
    },
    {
        title: "Deployment",
        detail: "containers, CI/CD, topologies",
        href: "/docs/guides/deployment",
        tag: "ship",
    },
    {
        title: "Troubleshooting",
        detail: "config, graph, database errors",
        href: "/docs/guides/troubleshooting",
        tag: "debug",
    },
] as const

export default function GuideIndex() {
    return (
        <section aria-labelledby="guides" className="border-b bg-muted/[0.18]">
            <div className="shell grid gap-8 py-section md:grid-cols-12 md:py-14">
                <div className="md:col-span-4">
                    <p className="mono-label">Guides</p>
                    <h2
                        id="guides"
                        className="mt-3 max-w-xs font-display text-3xl tracking-tight sm:text-4xl"
                    >
                        Start from a{" "}
                        <span className="italic text-muted-foreground">working example.</span>
                    </h2>
                    <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
                        Practical paths from one service to a modular application. Each guide maps
                        to a real capability slice.
                    </p>
                </div>

                <ul className="grid gap-px border bg-border sm:grid-cols-2 md:col-span-8">
                    {GUIDES.map((guide, index) => (
                        <li key={guide.href} className="bg-background">
                            <Link
                                href={guide.href}
                                className="group flex h-full items-start justify-between gap-4 px-4 py-4 transition-colors hover:bg-muted/30 sm:px-5"
                            >
                                <span className="min-w-0">
                                    <span className="flex items-center gap-3">
                                        <span className="mono-label !text-[10px] !text-muted-foreground">
                                            0{index + 1}
                                        </span>
                                        <span className="mono-label !text-[10px] !text-signal/80">
                                            {guide.tag}
                                        </span>
                                    </span>
                                    <span className="mt-3 block text-[15px] tracking-tight text-foreground">
                                        {guide.title}
                                    </span>
                                    <span className="mt-1 block font-mono text-[11px] text-muted-foreground">
                                        {guide.detail}
                                    </span>
                                </span>
                                <ArrowUpRight
                                    aria-hidden="true"
                                    className="mt-1 size-3.5 shrink-0 -translate-x-1 text-muted-foreground opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:text-signal group-hover:opacity-100"
                                />
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}
