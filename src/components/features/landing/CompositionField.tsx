"use client"

import { useRef, useState } from "react"
import { CAPABILITY_GROUPS } from "@/config/capabilities"
import { cn } from "@/lib/utils"
import AnimatedBeam from "./AnimatedBeam"

const HERO_CAPABILITIES = ["data", "identity", "messaging", "storage", "ai", "runtime"] as const

const HERO_GROUPS = HERO_CAPABILITIES.map((id) =>
    CAPABILITY_GROUPS.find((group) => group.id === id),
).filter((group): group is (typeof CAPABILITY_GROUPS)[number] => Boolean(group))

function Node({
    children,
    meta,
    tone = "default",
}: {
    children: React.ReactNode
    meta?: React.ReactNode
    tone?: "default" | "strong" | "dashed"
}) {
    return (
        <div
            className={cn(
                "relative z-10 border bg-background/95 px-3 py-2.5 text-center shadow-[0_1px_0_rgba(0,0,0,0.02)] backdrop-blur-sm",
                tone === "strong" && "border-foreground bg-foreground text-background shadow-none",
                tone === "dashed" &&
                    "border-dashed bg-transparent text-muted-foreground shadow-none",
            )}
        >
            <span className="block font-mono text-[11px] leading-tight tracking-tight">
                {children}
            </span>
            {meta && (
                <span
                    className={cn(
                        "mt-1 block font-mono text-[10px] leading-tight text-muted-foreground",
                        tone === "strong" && "text-background/60",
                    )}
                >
                    {meta}
                </span>
            )}
        </div>
    )
}

export default function CompositionField() {
    const containerRef = useRef<HTMLDivElement>(null)
    const serviceRef = useRef<HTMLDivElement>(null)
    const hostRef = useRef<HTMLDivElement>(null)
    const capabilitiesRef = useRef<HTMLDivElement>(null)
    const providersRef = useRef<HTMLDivElement>(null)
    const [selectedId, setSelectedId] = useState<string>(HERO_GROUPS[0]?.id ?? "data")
    const selected = HERO_GROUPS.find((group) => group.id === selectedId) ?? HERO_GROUPS[0] ?? null

    return (
        <figure className="relative flex h-full flex-col border bg-card/70 shadow-[0_24px_80px_-40px_rgba(0,0,0,0.35)] backdrop-blur-sm">
            <div className="flex h-10 items-center justify-between border-b px-4 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                <span className="flex items-center gap-2">
                    <span aria-hidden="true" className="flex gap-1">
                        <span className="size-1.5 bg-foreground/15" />
                        <span className="size-1.5 bg-foreground/15" />
                        <span className="size-1.5 bg-signal/60" />
                    </span>
                    composition field
                </span>
                <span className="flex items-center gap-1.5 normal-case tracking-normal">
                    <span aria-hidden="true" className="a-node-pulse size-1.5 bg-signal" />
                    embedded
                </span>
            </div>

            <div ref={containerRef} className="relative flex-1 px-4 pt-8 pb-6 sm:px-6 sm:pt-10">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 grid-field opacity-35 [mask-image:linear-gradient(to_bottom,#000,transparent)]"
                />

                <div className="relative">
                    <p className="mono-label mb-3 text-center">your code</p>
                    <div ref={serviceRef} className="mx-auto w-full max-w-[17rem]">
                        <Node meta="service · declares routes + deps">orders service</Node>
                    </div>

                    <div className="mx-auto my-0 flex h-10 w-px items-end justify-center">
                        <span aria-hidden="true" className="h-full w-px bg-border" />
                    </div>

                    <div ref={hostRef} className="mx-auto w-full max-w-[17rem]">
                        <Node tone="strong" meta="config · graph · lifecycle · http">
                            Axvora host
                        </Node>
                    </div>

                    <div className="mx-auto my-0 flex h-10 w-px items-end justify-center">
                        <span aria-hidden="true" className="h-full w-px bg-border" />
                    </div>

                    <div className="relative z-10 mb-3 flex items-center gap-3">
                        <span className="h-px flex-1 bg-border" />
                        <span className="mono-label bg-card px-2">opt-in capabilities</span>
                        <span className="h-px flex-1 bg-border" />
                    </div>

                    <div ref={capabilitiesRef} className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                        {HERO_GROUPS.map((group) => {
                            const active = group.id === selectedId
                            return (
                                <button
                                    key={group.id}
                                    type="button"
                                    aria-pressed={active}
                                    aria-controls="composition-detail"
                                    onClick={() => setSelectedId(group.id)}
                                    className={cn(
                                        "flex min-w-0 cursor-pointer items-center gap-2 border px-2 py-2 font-mono text-[10px] transition-all",
                                        active
                                            ? "border-signal bg-signal-muted text-foreground"
                                            : "bg-background/90 text-muted-foreground hover:border-signal/50 hover:text-foreground",
                                    )}
                                >
                                    <span
                                        aria-hidden="true"
                                        className={cn(
                                            "size-1 shrink-0",
                                            group.maturity === "roadmap"
                                                ? "border border-current"
                                                : active
                                                  ? "bg-signal"
                                                  : "bg-signal/80",
                                        )}
                                    />
                                    <span className="truncate">{group.id}</span>
                                </button>
                            )
                        })}
                    </div>

                    <div className="mx-auto my-0 flex h-10 w-px items-end justify-center">
                        <span
                            aria-hidden="true"
                            className="h-full w-px border-l border-dashed border-muted-foreground/35"
                        />
                    </div>

                    <div ref={providersRef} className="mx-auto w-full max-w-[20rem]">
                        <Node tone="dashed" meta="sqlite · postgres · redis · s3 · jwt · openai">
                            your providers
                        </Node>
                    </div>

                    {selected && (
                        <div
                            id="composition-detail"
                            aria-live="polite"
                            aria-atomic="true"
                            className="mt-5 border-t pt-3"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="font-mono text-[11px] text-foreground">
                                        {selected.name}
                                    </p>
                                    <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                                        {selected.summary}
                                    </p>
                                </div>
                                <span className="mono-label shrink-0 !text-[9px] text-signal">
                                    {selected.maturity}
                                </span>
                            </div>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                                {selected.features.map((feature) => (
                                    <span
                                        key={feature}
                                        className="border bg-background px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground"
                                    >
                                        {feature}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <AnimatedBeam
                    containerRef={containerRef}
                    fromRef={serviceRef}
                    toRef={hostRef}
                    delay={0}
                    duration={4.5}
                />
                <AnimatedBeam
                    containerRef={containerRef}
                    fromRef={hostRef}
                    toRef={capabilitiesRef}
                    delay={0.8}
                    duration={5}
                />
                <AnimatedBeam
                    containerRef={containerRef}
                    fromRef={capabilitiesRef}
                    toRef={providersRef}
                    delay={1.6}
                    duration={5}
                />
            </div>

            <figcaption className="flex items-center justify-between gap-4 border-t px-4 py-2.5 font-mono text-[10px] text-muted-foreground">
                <span>one process / many services / explicit contracts</span>
                <span className="hidden sm:inline">not to scale</span>
            </figcaption>
        </figure>
    )
}
