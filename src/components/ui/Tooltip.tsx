import type * as React from "react"
import { cn } from "@/lib/utils"

type TooltipProps = {
    title: React.ReactNode
    side?: "top" | "bottom" | "left" | "right"
    sideOffset?: number
    className?: string
    children: React.ReactNode
}

const sideClasses = {
    top: "bottom-full left-1/2 -translate-x-1/2",
    bottom: "top-full left-1/2 -translate-x-1/2",
    left: "right-full top-1/2 -translate-y-1/2",
    right: "left-full top-1/2 -translate-y-1/2",
} as const

/**
 * CSS-only tooltip. It is hidden from the accessibility tree until hover or
 * focus, so it stays a visual hint without adding a dialog runtime.
 */
export default function Tooltip({
    title,
    side = "top",
    sideOffset = 6,
    className,
    children,
}: TooltipProps) {
    return (
        <span className="group/tooltip relative inline-flex">
            {children}
            <span
                role="tooltip"
                className={cn(
                    "pointer-events-none absolute z-50 hidden rounded-full border bg-popover px-2 py-1 font-medium text-xs text-popover-foreground",
                    "group-hover/tooltip:block group-focus-within/tooltip:block",
                    sideClasses[side],
                    className,
                )}
                style={{
                    marginBlock: side === "top" || side === "bottom" ? sideOffset : undefined,
                    marginInline: side === "left" || side === "right" ? sideOffset : undefined,
                }}
            >
                {title}
            </span>
        </span>
    )
}
