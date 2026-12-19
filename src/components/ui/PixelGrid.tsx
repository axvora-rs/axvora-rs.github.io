import { DEFAULT_PIXEL_SIZE } from "@/lib/constants"
import { cn } from "@/lib/utils"

type StaticPixelGridProps = {
    pixelSize?: number
    className?: string
    style?: React.CSSProperties
    position?: "top left" | "top right" | "bottom left" | "bottom right" | "center"
}

export default function BackgroundPixelGrid({
    pixelSize = DEFAULT_PIXEL_SIZE,
    position = "top left",
    className,
    style,
}: StaticPixelGridProps) {
    return (
        <div
            aria-hidden="true"
            className={cn("absolute inset-0 z-1 pointer-events-none opacity-50", className)}
            style={{
                backgroundSize: `${pixelSize}px ${pixelSize}px`,
                backgroundPosition: position,
                clipPath: "inset(2px 0px 2px 0px)",
                backgroundImage: [
                    "linear-gradient(to right, var(--color-muted) 1px, transparent 1px)",
                    "linear-gradient(to bottom, var(--color-muted) 1px, transparent 1px)",
                ].join(", "),
                ...style,
            }}
        />
    )
}
