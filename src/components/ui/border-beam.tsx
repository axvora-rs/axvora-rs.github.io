import type React from "react"
import { cn } from "@/lib/utils"

interface BorderBeamProps {
    /** Size of the orbiting highlight, in pixels. */
    size?: number
    /** Duration of one full orbit, in seconds. */
    duration?: number
    /** Delay before the orbit starts, in seconds. Negative values start mid-orbit. */
    delay?: number
    colorFrom?: string
    colorTo?: string
    className?: string
    style?: React.CSSProperties
    reverse?: boolean
    /** Starting position around the border, 0-100. */
    initialOffset?: number
    borderWidth?: number
}

/**
 * A highlight that travels around a container's border. Implemented with a
 * CSS `offset-path` animation, so it renders on the server and never hydrates.
 */
export const BorderBeam = ({
    className,
    size = 50,
    delay = 0,
    duration = 6,
    colorFrom = "#ffaa40",
    colorTo = "#9c40ff",
    style,
    reverse = false,
    initialOffset = 0,
    borderWidth = 1,
}: BorderBeamProps) => {
    const start = (initialOffset / 100) * duration

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit] border-(length:--border-beam-width) border-transparent mask-[linear-gradient(transparent,transparent),linear-gradient(#000,#000)] mask-intersect [mask-clip:padding-box,border-box]"
            style={
                {
                    "--border-beam-width": `${borderWidth}px`,
                } as React.CSSProperties
            }
        >
            <div
                className={cn(
                    "a-border-orbit absolute aspect-square motion-reduce:hidden",
                    "bg-linear-to-l from-(--color-from) via-(--color-to) to-transparent",
                    className,
                )}
                style={
                    {
                        width: size,
                        offsetPath: `rect(0 auto auto 0 round ${size}px)`,
                        "--color-from": colorFrom,
                        "--color-to": colorTo,
                        animationDuration: `${duration}s`,
                        animationDelay: `${-(start + delay)}s`,
                        animationDirection: reverse ? "reverse" : "normal",
                        ...style,
                    } as React.CSSProperties
                }
            />
        </div>
    )
}
