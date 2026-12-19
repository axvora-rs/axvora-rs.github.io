import { cn } from "@/lib/utils"

type DiagramFrameProps = {
    title: string
    caption?: string
    children: React.ReactNode
}

export function DiagramFrame({ title, caption, children }: DiagramFrameProps) {
    return (
        <figure className="not-prose my-8 overflow-hidden border bg-background">
            <div className="flex h-10 items-center justify-between border-b px-4 font-mono text-xs text-muted-foreground">
                <span>{title}</span>
                <span>diagram</span>
            </div>

            <div className="overflow-x-auto p-5">{children}</div>

            {caption && (
                <figcaption className="border-t px-4 py-2 text-xs text-muted-foreground">
                    {caption}
                </figcaption>
            )}
        </figure>
    )
}

type NodeProps = {
    children: React.ReactNode
    className?: string
    tone?: "default" | "strong" | "muted" | "dashed"
}

export function Node({ children, className, tone = "default" }: NodeProps) {
    return (
        <div
            className={cn(
                "border bg-background px-3 py-2 text-center text-sm",
                tone === "strong" && "border-foreground",
                tone === "muted" && "bg-muted text-muted-foreground",
                tone === "dashed" && "border-dashed text-muted-foreground",
                className,
            )}
        >
            {children}
        </div>
    )
}

export function Chip({ children }: { children: React.ReactNode }) {
    return (
        <span className="border px-2 py-1 text-center font-mono text-[11px] text-muted-foreground">
            {children}
        </span>
    )
}

export function Arrow({ label }: { label?: string }) {
    return (
        <span aria-hidden="true" className="flex flex-col items-center py-1 text-muted-foreground">
            <span className="h-4 w-px bg-border" />
            {label && <span className="font-mono text-[10px]">{label}</span>}
            <span className="text-[9px] leading-none">▼</span>
        </span>
    )
}

export function Row({ children, className }: { children: React.ReactNode; className?: string }) {
    return <div className={cn("flex items-stretch gap-2", className)}>{children}</div>
}

export function Stage({ index, title, detail }: { index: number; title: string; detail?: string }) {
    return (
        <div className="flex gap-3">
            <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center border font-mono text-[10px]">
                {index}
            </span>
            <div className="min-w-0 flex-1 border-b border-dashed pb-3">
                <p className="font-mono text-sm">{title}</p>
                {detail && <p className="mt-1 text-xs text-muted-foreground">{detail}</p>}
            </div>
        </div>
    )
}
