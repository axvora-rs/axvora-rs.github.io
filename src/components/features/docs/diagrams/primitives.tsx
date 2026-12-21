import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

/* ---------------------------------------------------------------------------
 * Editorial diagram primitives.
 *
 * The visual grammar follows the editorial diagram system used across the
 * docs: hairline borders, one accent (signal), a serif display title, sans
 * node names and mono technical sublabels. Layout is CSS grid/flex only;
 * inline SVG is reserved for connector geometry.
 * ------------------------------------------------------------------------- */

type DiagramTone = "default" | "focal" | "muted" | "dashed" | "solid" | "boundary"

type LegendItem = {
    label: string
    swatch: "focal" | "muted" | "dashed" | "line"
}

const SWATCH: Record<LegendItem["swatch"], string> = {
    focal: "border-signal bg-signal-muted",
    muted: "border-border bg-muted",
    dashed: "border border-dashed border-border",
    line: "border-0 bg-border",
}

function Legend({ items }: { items: LegendItem[] }) {
    return (
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {items.map((item) => (
                <li
                    key={item.label}
                    className="flex items-center gap-2 font-mono text-[10px] text-muted-foreground"
                >
                    <span aria-hidden="true" className={cn("size-2 border", SWATCH[item.swatch])} />
                    {item.label}
                </li>
            ))}
        </ul>
    )
}

type DiagramFrameProps = {
    title: string
    kind?: string
    caption?: string
    description?: string
    legend?: LegendItem[]
    children: ReactNode
}

export function DiagramFrame({
    title,
    kind = "diagram",
    caption,
    description,
    legend,
    children,
}: DiagramFrameProps) {
    return (
        <figure aria-label={title} className="not-prose my-8 overflow-hidden border bg-background">
            {description ? <p className="sr-only">{description}</p> : null}
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b px-4 py-3">
                <div className="flex min-w-0 items-baseline gap-3">
                    <span
                        aria-hidden="true"
                        className="size-2 shrink-0 translate-y-[-1px] bg-signal"
                    />
                    <span className="min-w-0 font-display text-xl leading-tight">{title}</span>
                </div>
                <span className="mono-label max-w-full break-words text-right text-muted-foreground">
                    {kind}
                </span>
            </div>

            <div className="@container p-4 sm:p-6">{children}</div>

            {(caption || legend) && (
                <figcaption className="flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-end sm:justify-between">
                    {caption ? (
                        <p className="max-w-prose text-xs leading-relaxed text-muted-foreground">
                            {caption}
                        </p>
                    ) : (
                        <span />
                    )}
                    {legend ? <Legend items={legend} /> : null}
                </figcaption>
            )}
        </figure>
    )
}

type NodeProps = {
    children: ReactNode
    meta?: ReactNode
    tone?: DiagramTone
    className?: string
}

export function Node({ children, meta, tone = "default", className }: NodeProps) {
    return (
        <div
            data-diagram-box="node"
            className={cn(
                "relative min-w-0 border bg-background px-3 py-2.5 text-center [overflow-wrap:anywhere]",
                tone === "focal" && "border-signal bg-signal-muted",
                tone === "muted" && "bg-muted/40 text-muted-foreground",
                tone === "dashed" && "border-dashed text-muted-foreground",
                tone === "solid" && "border-foreground",
                className,
            )}
        >
            <span className="block text-sm leading-snug">{children}</span>
            {meta ? (
                <span className="mt-1 block font-mono text-[10px] leading-tight text-muted-foreground">
                    {meta}
                </span>
            ) : null}
        </div>
    )
}

type ChipProps = {
    children: ReactNode
    tone?: "default" | "focal" | "plain"
    className?: string
}

export function Chip({ children, tone = "default", className }: ChipProps) {
    return (
        <span
            className={cn(
                "inline-flex min-w-0 max-w-full items-center border bg-background px-2 py-1 font-mono text-[11px] leading-none text-muted-foreground [overflow-wrap:anywhere]",
                tone === "focal" && "border-signal bg-signal-muted text-foreground",
                tone === "plain" && "border-transparent bg-transparent px-0",
                className,
            )}
        >
            {children}
        </span>
    )
}

type ZoneProps = {
    label: string
    meta?: string
    tone?: DiagramTone
    className?: string
    children: ReactNode
}

export function Zone({ label, meta, tone = "default", className, children }: ZoneProps) {
    return (
        <section
            data-diagram-box="zone"
            className={cn(
                "border p-3",
                tone === "boundary" && "border-dashed",
                tone === "muted" && "border-border bg-muted/20",
                tone === "focal" && "border-signal",
                tone === "solid" && "border-foreground",
                className,
            )}
        >
            <header className="mb-3 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                <span className="mono-label min-w-0 text-muted-foreground">{label}</span>
                {meta ? (
                    <span className="max-w-full break-words text-right font-mono text-[10px] text-muted-foreground">
                        {meta}
                    </span>
                ) : null}
            </header>
            {children}
        </section>
    )
}

function ArrowHead({ className }: { className?: string | undefined }) {
    return (
        <svg
            aria-hidden="true"
            width="9"
            height="5"
            viewBox="0 0 9 5"
            fill="none"
            className={cn("shrink-0 stroke-border", className)}
        >
            <path d="M0 0l4.5 4.5L9 0" />
        </svg>
    )
}

type ConnectorProps = {
    label?: string
    tone?: "default" | "dashed" | "focal"
    className?: string
}

export function Connector({ label, tone = "default", className }: ConnectorProps) {
    return (
        <div className={cn("flex flex-col items-center py-1", className)}>
            <span
                aria-hidden="true"
                className={cn(
                    "h-4 w-px",
                    tone === "dashed" && "border-l border-dashed border-border",
                    tone === "focal" && "bg-signal",
                    tone === "default" && "bg-border",
                )}
            />
            {label ? (
                <span className="my-0.5 break-words text-center font-mono text-[10px] text-muted-foreground">
                    {label}
                </span>
            ) : null}
            <ArrowHead className={tone === "focal" ? "stroke-signal" : undefined} />
        </div>
    )
}

/**
 * Joins two stacked columns into one centred path, for diagrams where two
 * independent chains share a single dependency.
 */
export function MergeRail({ label, className }: { label?: string; className?: string }) {
    return (
        <div className={cn("flex flex-col items-center py-1", className)}>
            <div aria-hidden="true" className="relative h-5 w-full max-w-md">
                <span className="absolute inset-x-0 top-0 border-t border-border" />
                <span className="absolute left-1/2 top-0 h-full w-px bg-border" />
            </div>
            {label ? (
                <span className="my-0.5 break-words text-center font-mono text-[10px] text-muted-foreground">
                    {label}
                </span>
            ) : null}
            <ArrowHead />
        </div>
    )
}

export function InlineConnector({ label, tone = "default", className }: ConnectorProps) {
    return (
        <div className={cn("flex min-w-0 items-center gap-2", className)}>
            <span
                aria-hidden="true"
                className={cn(
                    "h-px flex-1",
                    tone === "dashed" && "border-t border-dashed border-border",
                    tone === "focal" && "bg-signal",
                    tone === "default" && "bg-border",
                )}
            />
            {label ? (
                <span className="min-w-0 break-words font-mono text-[10px] text-muted-foreground">
                    {label}
                </span>
            ) : null}
            <svg
                aria-hidden="true"
                width="5"
                height="9"
                viewBox="0 0 5 9"
                fill="none"
                className={cn("shrink-0", tone === "focal" ? "stroke-signal" : "stroke-border")}
            >
                <path d="M0 0l4.5 4.5L0 9" />
            </svg>
        </div>
    )
}

export type SequenceStep = {
    title: string
    detail?: string
    branch?: string
    tone?: "default" | "focal" | "muted"
}

export function Sequence({ steps, start = 1 }: { steps: SequenceStep[]; start?: number }) {
    return (
        <ol className="flex flex-col">
            {steps.map((step, index) => {
                const last = index === steps.length - 1
                return (
                    <li
                        key={`${step.title}-${index}`}
                        className="grid grid-cols-[1.25rem_1fr] gap-3"
                    >
                        <div className="flex flex-col items-center">
                            <span
                                className={cn(
                                    "flex size-5 shrink-0 items-center justify-center border font-mono text-[10px] tabular-nums",
                                    step.tone === "focal"
                                        ? "border-signal bg-signal-muted text-foreground"
                                        : "border-border text-muted-foreground",
                                )}
                            >
                                {String(start + index).padStart(2, "0")}
                            </span>
                            {last ? null : <span className="my-1 w-px flex-1 bg-border" />}
                        </div>
                        <div className={cn("min-w-0", last ? "pb-0" : "pb-5")}>
                            <p className="break-words text-sm leading-snug">{step.title}</p>
                            {step.detail ? (
                                <p className="mt-1 break-words text-xs leading-relaxed text-muted-foreground">
                                    {step.detail}
                                </p>
                            ) : null}
                            {step.branch ? (
                                <p className="mt-1.5 break-words border-l border-dashed border-border pl-2 font-mono text-[10px] leading-relaxed text-muted-foreground">
                                    {step.branch}
                                </p>
                            ) : null}
                        </div>
                    </li>
                )
            })}
        </ol>
    )
}

export function Annotation({ children }: { children: ReactNode }) {
    return (
        <p className="mt-4 flex gap-2 break-words font-display text-sm italic leading-snug text-muted-foreground">
            <span aria-hidden="true" className="mt-2 h-px w-6 shrink-0 bg-border" />
            <span>{children}</span>
        </p>
    )
}
