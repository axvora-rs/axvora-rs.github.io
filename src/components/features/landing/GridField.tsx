"use client"

import { useRef } from "react"
import { cn } from "@/lib/utils"

type GridFieldProps = {
    className?: string
    cell?: number
}

/**
 * Adapted from Magic UI's InteractiveGridPattern: a single CSS grid with a
 * pointer-tracked signal lens instead of hundreds of reactive SVG cells.
 */
export default function GridField({ className, cell = 32 }: GridFieldProps) {
    const ref = useRef<HTMLDivElement>(null)

    const track = (event: React.PointerEvent<HTMLDivElement>) => {
        const bounds = ref.current?.getBoundingClientRect()
        if (!bounds || !ref.current) return
        ref.current.style.setProperty("--pointer-x", `${event.clientX - bounds.left}px`)
        ref.current.style.setProperty("--pointer-y", `${event.clientY - bounds.top}px`)
    }

    return (
        <div
            ref={ref}
            aria-hidden="true"
            onPointerMove={track}
            className={cn("grid-field relative overflow-hidden", className)}
            style={{ backgroundSize: `${cell}px ${cell}px` }}
        >
            <div className="pointer-lens absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        </div>
    )
}
