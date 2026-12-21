"use client"

import { useEffect, useRef, useState } from "react"
import { useInView } from "@/hooks/use-in-view"
import { useReducedMotion } from "@/hooks/use-reduced-motion"
import { cn } from "@/lib/utils"

export type TerminalLine = {
    kind: "command" | "output" | "comment"
    text: string
}

type TerminalProps = {
    lines: TerminalLine[]
    title?: string
    shell?: string
    className?: string
}

/**
 * Adapted from Magic UI's Terminal. Lines are always present in the DOM and
 * revealed one at a time, so assistive technology reads the full transcript.
 */
export default function Terminal({
    lines,
    title = "terminal",
    shell = "bash",
    className,
}: TerminalProps) {
    const ref = useRef<HTMLDivElement>(null)
    const inView = useInView(ref, { once: true, margin: "-15%" })
    const reduceMotion = useReducedMotion()
    const [visible, setVisible] = useState(0)

    useEffect(() => {
        if (reduceMotion) {
            setVisible(lines.length)
            return
        }
        if (!inView || visible >= lines.length) return

        const timer = setTimeout(() => setVisible((count) => count + 1), visible === 0 ? 250 : 180)
        return () => clearTimeout(timer)
    }, [inView, visible, lines.length, reduceMotion])

    return (
        <div
            ref={ref}
            className={cn("flex h-full flex-col border bg-background font-mono text-xs", className)}
        >
            <div className="flex h-9 items-center justify-between border-b px-3 text-muted-foreground">
                <span>{title}</span>
                <span>{shell}</span>
            </div>

            <div className="flex-1 space-y-1.5 px-4 py-4 leading-relaxed">
                {lines.map((line, index) => {
                    const shown = index < visible
                    return (
                        <div
                            key={`${line.kind}-${line.text}`}
                            className={cn(
                                "flex gap-2 transition-[opacity,transform] duration-500 ease-expo-out",
                                shown ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0",
                                line.kind === "comment" && "text-muted-foreground italic",
                                line.kind === "output" && "text-foreground",
                            )}
                        >
                            {line.kind === "command" && (
                                <span aria-hidden="true" className="select-none text-signal">
                                    $
                                </span>
                            )}
                            <span className={cn(line.kind === "command" && "text-foreground/90")}>
                                {line.text}
                            </span>
                            {shown && index === visible - 1 && visible < lines.length && (
                                <span
                                    aria-hidden="true"
                                    className="a-caret mt-0.5 inline-block h-3 w-1.5 bg-signal"
                                />
                            )}
                        </div>
                    )
                })}
            </div>

            <div
                aria-hidden="true"
                className="flex h-8 items-center gap-2 border-t px-4 text-muted-foreground"
            >
                <span className="text-signal">$</span>
                <span className="a-caret inline-block h-3 w-1.5 bg-signal" />
            </div>
        </div>
    )
}
