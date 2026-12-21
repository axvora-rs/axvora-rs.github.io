import type React from "react"
import { cn } from "@/lib/utils"

/**
 * DotPattern props.
 *
 * @param {number} [width=16] - Horizontal spacing between dots.
 * @param {number} [height=16] - Vertical spacing between dots.
 * @param {number} [x=0] - Pattern x offset.
 * @param {number} [y=0] - Pattern y offset.
 * @param {number} [cx=1] - Dot x offset inside a cell.
 * @param {number} [cy=1] - Dot y offset inside a cell.
 * @param {number} [cr=1] - Dot radius.
 * @param {string} [id] - Pattern id. Pass one when two identical patterns share a document.
 * @param {boolean} [glow=false] - Pulses dots with a soft radial gradient (CSS only).
 */
interface DotPatternProps extends React.SVGProps<SVGSVGElement> {
    width?: number
    height?: number
    x?: number
    y?: number
    cx?: number
    cy?: number
    cr?: number
    id?: string
    className?: string
    glow?: boolean
    [key: string]: unknown
}

/**
 * A dot-grid background drawn as a single SVG pattern. It needs no
 * measurement, no client JavaScript and no hydration; glow is a CSS pulse.
 */
export function DotPattern({
    width = 16,
    height = 16,
    x = 0,
    y = 0,
    cx = 1,
    cy = 1,
    cr = 1,
    id,
    className,
    glow = false,
    ...props
}: DotPatternProps) {
    const patternId = id ?? `dot-${width}-${height}-${x}-${y}-${cx}-${cy}-${cr}`
    const gradientId = `${patternId}-glow`

    return (
        <svg
            aria-hidden="true"
            className={cn(
                "pointer-events-none absolute inset-0 h-full w-full text-neutral-400/80",
                className,
            )}
            {...props}
        >
            <defs>
                <pattern
                    id={patternId}
                    width={width}
                    height={height}
                    x={x}
                    y={y}
                    patternUnits="userSpaceOnUse"
                >
                    <circle
                        cx={cx}
                        cy={cy}
                        r={cr}
                        fill={glow ? `url(#${gradientId})` : "currentColor"}
                        className={glow ? "a-dot-glow" : undefined}
                    />
                </pattern>
                {glow && (
                    <radialGradient id={gradientId}>
                        <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
                        <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                    </radialGradient>
                )}
            </defs>
            <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        </svg>
    )
}
