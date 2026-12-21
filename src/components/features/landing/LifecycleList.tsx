"use client"

import { useEffect, useRef, useState } from "react"
import { useInView } from "@/hooks/use-in-view"
import { useReducedMotion } from "@/hooks/use-reduced-motion"
import { cn } from "@/lib/utils"

const STAGES = [
    { title: "parse configuration", detail: "axvora.toml · service manifests" },
    { title: "validate graph", detail: "duplicates · cycles · routes" },
    { title: "open declared databases", detail: "health check before startup" },
    { title: "start services", detail: "dependency order, rollback on failure" },
    { title: "ready / serve", detail: "/health/live · /health/ready" },
] as const

/**
 * Adapted from Magic UI's AnimatedList: the documented host startup sequence
 * revealed in order. The list settles on the serving state instead of looping.
 */
export default function LifecycleList() {
    const ref = useRef<HTMLOListElement>(null)
    const inView = useInView(ref, { once: true, margin: "-20%" })
    const reduceMotion = useReducedMotion()
    const [active, setActive] = useState(0)

    useEffect(() => {
        if (reduceMotion) {
            setActive(STAGES.length - 1)
            return
        }
        if (!inView || active >= STAGES.length - 1) return

        const timer = setTimeout(() => setActive((index) => index + 1), 900)
        return () => clearTimeout(timer)
    }, [inView, active, reduceMotion])

    return (
        <div className="flex h-full flex-col">
            <ol ref={ref} className="space-y-0">
                {STAGES.map((stage, index) => {
                    const reached = index <= active
                    const current = index === active
                    return (
                        <li
                            key={stage.title}
                            className={cn(
                                "relative flex gap-3 border-l py-2.5 pl-4 transition-colors duration-500",
                                reached ? "border-signal/60" : "border-border",
                            )}
                        >
                            <span
                                aria-hidden="true"
                                className={cn(
                                    "absolute -left-[3px] top-4 size-[5px] transition-colors duration-500",
                                    reached ? "bg-signal" : "bg-border",
                                    current && "a-node-pulse",
                                )}
                            />
                            <div
                                className="min-w-0 transition-transform duration-400 ease-expo-out"
                                style={{
                                    transform: reached ? "translateX(0)" : "translateX(-2px)",
                                }}
                            >
                                <p
                                    className={cn(
                                        "font-mono text-xs transition-colors duration-500",
                                        reached ? "text-foreground" : "text-muted-foreground",
                                    )}
                                >
                                    {stage.title}
                                </p>
                                <p className="mt-0.5 text-[11px] text-muted-foreground">
                                    {stage.detail}
                                </p>
                            </div>
                        </li>
                    )
                })}
            </ol>

            <p className="mt-4 border-t border-dashed pt-3 font-mono text-[11px] text-muted-foreground">
                shutdown is the reverse: stop services, close pools.
            </p>

            <div className="mt-auto flex items-center justify-between border-t pt-3 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                <span>build → validate</span>
                <span>run → serve</span>
                <span>drop → drain</span>
            </div>
        </div>
    )
}
