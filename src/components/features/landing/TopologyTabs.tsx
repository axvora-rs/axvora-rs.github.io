"use client"

import { AnimatePresence, motion } from "motion/react"
import { useRef, useState } from "react"
import { TOPOLOGIES, type TopologyId } from "@/lib/capabilities"
import { cn } from "@/lib/utils"

function Service({ label, remote = false }: { label: string; remote?: boolean }) {
    return (
        <div
            className={cn(
                "border bg-background px-2 py-1.5 text-center font-mono text-[11px]",
                remote && "border-dashed text-muted-foreground",
            )}
        >
            {label}
            <span className="mt-0.5 block text-[10px] text-muted-foreground">service</span>
        </div>
    )
}

function Process({
    label,
    children,
    remote = false,
    className,
}: {
    label: string
    children: React.ReactNode
    remote?: boolean
    className?: string
}) {
    return (
        <div
            className={cn(
                "relative border bg-muted/20 p-2.5",
                remote && "border-dashed bg-transparent",
                className,
            )}
        >
            <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                {label}
            </p>
            {children}
        </div>
    )
}

function TopologyDiagram({ topology }: { topology: TopologyId }) {
    if (topology === "embedded") {
        return (
            <Process label="one process" className="mx-auto w-full max-w-sm">
                <div className="grid grid-cols-3 gap-1.5">
                    <Service label="api" />
                    <Service label="orders" />
                    <Service label="jobs" />
                </div>
                <p className="mt-2 border-t border-dashed pt-2 font-mono text-[10px] text-muted-foreground">
                    shared runtime · one service graph
                </p>
            </Process>
        )
    }

    if (topology === "standalone") {
        return (
            <div className="mx-auto grid w-full max-w-sm gap-2">
                {["api", "orders", "jobs"].map((service) => (
                    <Process key={service} label="process">
                        <Service label={service} />
                    </Process>
                ))}
                <p className="text-center font-mono text-[10px] text-muted-foreground">
                    remote transport between processes
                </p>
            </div>
        )
    }

    return (
        <div className="mx-auto grid w-full max-w-sm grid-cols-[1.4fr_1fr] gap-2">
            <Process label="local process">
                <div className="grid grid-cols-2 gap-1.5">
                    <Service label="api" />
                    <Service label="orders" />
                </div>
            </Process>
            <Process label="remote" remote>
                <Service label="jobs" remote />
            </Process>
            <p className="col-span-2 text-center font-mono text-[10px] text-muted-foreground">
                extract one service at a time · same contracts
            </p>
        </div>
    )
}

export default function TopologyTabs() {
    const [selected, setSelected] = useState<TopologyId>("embedded")
    const tabsRef = useRef<(HTMLButtonElement | null)[]>([])
    const active = TOPOLOGIES.find((topology) => topology.id === selected) ?? TOPOLOGIES[0]

    const move = (index: number, direction: number) => {
        const next = (index + direction + TOPOLOGIES.length) % TOPOLOGIES.length
        setSelected(TOPOLOGIES[next].id)
        tabsRef.current[next]?.focus()
    }

    return (
        <div className="flex h-full flex-col">
            <div
                role="tablist"
                aria-label="Deployment topologies"
                className="relative flex border-b"
            >
                {TOPOLOGIES.map((topology, index) => (
                    <button
                        key={topology.id}
                        ref={(element) => {
                            tabsRef.current[index] = element
                        }}
                        id={`topology-tab-${topology.id}`}
                        type="button"
                        role="tab"
                        tabIndex={selected === topology.id ? 0 : -1}
                        aria-selected={selected === topology.id}
                        aria-controls="topology-panel"
                        onClick={() => setSelected(topology.id)}
                        onKeyDown={(event) => {
                            if (event.key === "ArrowRight") move(index, 1)
                            if (event.key === "ArrowLeft") move(index, -1)
                            if (event.key === "Home") move(0, -index)
                            if (event.key === "End") move(TOPOLOGIES.length - 1, 0)
                        }}
                        className={cn(
                            "relative flex-1 cursor-pointer px-3 py-3 font-mono text-xs transition-colors",
                            selected === topology.id
                                ? "text-foreground"
                                : "text-muted-foreground hover:text-foreground",
                        )}
                    >
                        {selected === topology.id && (
                            <motion.span
                                layoutId="topology-tab-indicator"
                                className="absolute inset-x-0 bottom-0 h-px bg-signal"
                                transition={{ type: "spring", stiffness: 400, damping: 40 }}
                            />
                        )}
                        {topology.label}
                    </button>
                ))}
            </div>

            <div
                id="topology-panel"
                role="tabpanel"
                aria-labelledby={`topology-tab-${selected}`}
                className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5"
            >
                <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                        key={selected}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.22, ease: "easeOut" }}
                    >
                        <TopologyDiagram topology={selected} />

                        <div className="mt-4 border-t pt-3">
                            <div className="flex items-start justify-between gap-3">
                                <p className="text-lg leading-snug">{active.summary}</p>
                                <span className="mono-label flex shrink-0 items-center gap-1.5 pt-1">
                                    <span
                                        aria-hidden="true"
                                        className={cn(
                                            "size-1.5",
                                            active.id === "embedded"
                                                ? "bg-signal"
                                                : "border border-current",
                                        )}
                                    />
                                    {active.status}
                                </span>
                            </div>
                            <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                                {active.points.map((point) => (
                                    <li key={point} className="flex gap-2">
                                        <span
                                            aria-hidden="true"
                                            className="mt-[0.55rem] size-1 shrink-0 bg-current"
                                        />
                                        {point}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    )
}
