import { ArrowUpRight } from "lucide-react"
import type { ReactNode } from "react"
import { ORG_URL } from "@/config/site"
import { Link } from "@/i18n/navigation"
import { REPOSITORY_COUNT } from "@/lib/generated/facts"
import { cn } from "@/lib/utils"
import CapabilityComposer from "./CapabilityComposer"
import CargoFeatureLab from "./CargoFeatureLab"
import LifecycleList from "./LifecycleList"
import MaturityLedger from "./MaturityLedger"
import RepositoryExplorer from "./RepositoryExplorer"
import Terminal, { type TerminalLine } from "./Terminal"
import TopologyTabs from "./TopologyTabs"

const TERMINAL_LINES: TerminalLine[] = [
    { kind: "command", text: "cargo run -p example-minimal" },
    { kind: "command", text: "curl http://localhost:3000/hello" },
    { kind: "output", text: "hello from AXVORA" },
    { kind: "comment", text: "# no database, broker or Docker" },
    { kind: "command", text: "cargo run -p axvora-cli -- doctor" },
    { kind: "comment", text: "# checks Cargo.toml, axvora.toml, service manifests" },
]

type BentoCellProps = {
    children: ReactNode
    className?: string
    label?: string
    meta?: string
    note?: string
    footer?: { href: string; label: string; external?: boolean }
}

function BentoCell({ children, className, label, meta, note, footer }: BentoCellProps) {
    return (
        <section
            className={cn(
                "group flex min-w-0 flex-col bg-background/90 transition-colors hover:bg-background",
                className,
            )}
        >
            {label && (
                <header className="flex h-9 items-center justify-between gap-4 border-b px-4 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                    <span className="flex items-center gap-2">
                        <span aria-hidden="true" className="size-1 bg-signal/70" />
                        {label}
                    </span>
                    {meta && (
                        <span className="text-[10px] normal-case tracking-normal text-muted-foreground">
                            {meta}
                        </span>
                    )}
                </header>
            )}

            <div className={cn("min-w-0 flex-1", label ? "p-4 sm:p-5" : "")}>{children}</div>

            {note && (
                <p className="border-t px-4 py-2.5 text-[11px] leading-snug text-muted-foreground">
                    {note}
                </p>
            )}

            {footer && (
                <footer className="border-t px-4 py-2.5">
                    {footer.external ? (
                        <a
                            href={footer.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group/link inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground"
                        >
                            {footer.label}
                            <ArrowUpRight
                                aria-hidden="true"
                                className="size-3 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                            />
                        </a>
                    ) : (
                        <Link
                            href={footer.href}
                            className="group/link inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground"
                        >
                            {footer.label}
                            <span
                                aria-hidden="true"
                                className="transition-transform group-hover/link:translate-x-0.5"
                            >
                                →
                            </span>
                        </Link>
                    )}
                </footer>
            )}
        </section>
    )
}

export default function FeatureBento() {
    return (
        <div className="grid grid-cols-1 gap-px border bg-border lg:grid-cols-12">
            <BentoCell className="lg:col-span-7">
                <CapabilityComposer />
            </BentoCell>

            <BentoCell
                className="lg:col-span-5"
                label="deployment"
                meta="3 topologies"
                footer={{
                    href: "/docs/concepts/deployment-topologies",
                    label: "deployment topologies",
                }}
            >
                <TopologyTabs />
            </BentoCell>

            <BentoCell
                className="lg:col-span-5"
                label="startup"
                meta="host lifecycle"
                footer={{ href: "/docs/concepts/application-host", label: "application host" }}
            >
                <LifecycleList />
            </BentoCell>

            <BentoCell
                className="lg:col-span-7"
                label="feature lab"
                meta="live Cargo.toml"
                note="Select real facade flags and copy the resulting dependency line."
                footer={{
                    href: "/docs/reference/capability-catalog",
                    label: "full capability catalog",
                }}
            >
                <CargoFeatureLab />
            </BentoCell>

            <BentoCell
                className="lg:col-span-4"
                label="quickstart"
                meta="no docker"
                note="Run the minimal example from the integration repository."
                footer={{ href: "/docs/getting-started/quickstart", label: "quickstart" }}
            >
                <Terminal lines={TERMINAL_LINES} className="border-0 bg-transparent" />
            </BentoCell>

            <BentoCell
                className="lg:col-span-4"
                label="maturity"
                meta="per capability"
                note="Labels follow the published capability status, not marketing claims."
                footer={{
                    href: "/docs/reference/capability-catalog",
                    label: "capability catalog",
                }}
            >
                <MaturityLedger />
            </BentoCell>

            <BentoCell
                className="lg:col-span-4"
                label="workspace"
                meta={`${REPOSITORY_COUNT} repositories`}
                footer={{ href: ORG_URL, label: "axvora-rs on GitHub", external: true }}
            >
                <RepositoryExplorer />
            </BentoCell>
        </div>
    )
}
