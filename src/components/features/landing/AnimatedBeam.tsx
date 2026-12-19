"use client"

import { type RefObject, useEffect, useState } from "react"
import { cn } from "@/lib/utils"

type AnimatedBeamProps = {
    containerRef: RefObject<HTMLElement | null>
    fromRef: RefObject<HTMLElement | null>
    toRef: RefObject<HTMLElement | null>
    className?: string
    delay?: number
    duration?: number
    reverse?: boolean
}

/**
 * Adapted from Magic UI's AnimatedBeam: a hairline path between two elements
 * with a signal packet travelling along it. Geometry is measured from the DOM,
 * so the diagram survives responsive layout changes.
 */
export default function AnimatedBeam({
    containerRef,
    fromRef,
    toRef,
    className,
    delay = 0,
    duration = 4,
    reverse = false,
}: AnimatedBeamProps) {
    const [path, setPath] = useState("")

    useEffect(() => {
        const update = () => {
            const container = containerRef.current
            const from = fromRef.current
            const to = toRef.current
            if (!container || !from || !to) return

            const base = container.getBoundingClientRect()
            const a = from.getBoundingClientRect()
            const b = to.getBoundingClientRect()

            const x1 = a.left + a.width / 2 - base.left
            const y1 = a.top + a.height / 2 - base.top
            const x2 = b.left + b.width / 2 - base.left
            const y2 = b.top + b.height / 2 - base.top

            const vertical = Math.abs(y2 - y1) >= Math.abs(x2 - x1)
            const mid = vertical ? (y1 + y2) / 2 : (x1 + x2) / 2
            const d = vertical
                ? `M ${x1} ${y1} C ${x1} ${mid}, ${x2} ${mid}, ${x2} ${y2}`
                : `M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`

            setPath(d)
        }

        update()
        const observer = new ResizeObserver(update)
        if (containerRef.current) observer.observe(containerRef.current)
        window.addEventListener("resize", update)
        return () => {
            observer.disconnect()
            window.removeEventListener("resize", update)
        }
    }, [containerRef, fromRef, toRef])

    return (
        <svg
            aria-hidden="true"
            className={cn(
                "pointer-events-none absolute inset-0 size-full overflow-visible",
                className,
            )}
        >
            {path && (
                <>
                    <path
                        d={path}
                        fill="none"
                        stroke="var(--color-border)"
                        strokeWidth={1}
                        vectorEffect="non-scaling-stroke"
                    />
                    <path
                        d={path}
                        fill="none"
                        stroke="var(--color-signal)"
                        strokeWidth={1.25}
                        pathLength={100}
                        strokeDasharray="10 90"
                        className="a-beam-dash"
                        style={{
                            animationDelay: `${delay}s`,
                            animationDuration: `${duration}s`,
                            animationDirection: reverse ? "reverse" : "normal",
                        }}
                        vectorEffect="non-scaling-stroke"
                    />
                </>
            )}
        </svg>
    )
}
