"use client"

import { Check, Copy } from "lucide-react"
import { useMemo, useState } from "react"
import { CAPABILITY_GROUPS } from "@/config/capabilities"
import { useCopy } from "@/hooks/use-copy"
import { cn } from "@/lib/utils"
import { FRAMEWORK_VERSION } from "@/lib/versions"

const DEFAULT_SELECTION = ["data", "identity", "messaging"] as const

export default function CapabilityComposer() {
    const [selected, setSelected] = useState<Set<string>>(new Set(DEFAULT_SELECTION))
    const [focused, setFocused] = useState<string>("data")
    const { copied, copy } = useCopy({ resetAfterMs: 1800 })

    const focusedGroup =
        CAPABILITY_GROUPS.find((group) => group.id === focused) ?? CAPABILITY_GROUPS[0]

    const activeGroups = useMemo(
        () => CAPABILITY_GROUPS.filter((group) => selected.has(group.id)),
        [selected],
    )
    const features = useMemo(() => activeGroups.flatMap((group) => group.features), [activeGroups])

    const manifest =
        features.length === 0
            ? `[dependencies]\naxvora = "${FRAMEWORK_VERSION}"\n# host and core only`
            : [
                  "[dependencies]",
                  `axvora = { version = "${FRAMEWORK_VERSION}", features = [`,
                  ...features.map((feature) => `    "${feature}",`),
                  "] }",
              ].join("\n")

    const toggle = (id: string) => {
        setSelected((current) => {
            const next = new Set(current)
            if (next.has(id)) next.delete(id)
            else next.add(id)
            return next
        })
    }

    return (
        <div className="flex h-full flex-col">
            <div className="relative h-px w-full overflow-hidden bg-border">
                <span className="a-border-beam absolute inset-y-0 left-0 w-1/5 bg-signal" />
            </div>

            <div className="flex flex-wrap items-end justify-between gap-3 border-b px-4 py-4 sm:px-5">
                <div>
                    <h3 className="text-xl tracking-tight">Compose the runtime you need</h3>
                    <p className="mt-1 max-w-md text-sm text-muted-foreground">
                        Toggle capabilities. The manifest updates with real facade features.
                    </p>
                </div>
                <span className="mono-label">
                    {activeGroups.length} / {CAPABILITY_GROUPS.length} groups
                </span>
            </div>

            <div className="grid flex-1 grid-cols-1 lg:grid-cols-[1.05fr_1fr]">
                <div className="flex flex-col border-b lg:border-b-0 lg:border-r">
                    <ul className="flex flex-1 flex-col">
                        {CAPABILITY_GROUPS.map((group) => {
                            const on = selected.has(group.id)
                            return (
                                <li key={group.id} className="flex flex-1 border-b last:border-b-0">
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={on}
                                        onClick={() => {
                                            toggle(group.id)
                                            setFocused(group.id)
                                        }}
                                        onMouseEnter={() => setFocused(group.id)}
                                        onFocus={() => setFocused(group.id)}
                                        className={cn(
                                            "group flex h-full w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/70",
                                            on && "bg-muted/35",
                                        )}
                                    >
                                        <span
                                            aria-hidden="true"
                                            className={cn(
                                                "mt-0.5 flex size-3.5 shrink-0 items-center justify-center border transition-colors",
                                                on
                                                    ? "border-signal bg-signal text-signal-foreground"
                                                    : "border-muted-foreground/70 text-transparent group-hover:border-foreground",
                                            )}
                                        >
                                            <Check className="size-2.5" strokeWidth={3} />
                                        </span>

                                        <span className="min-w-0 flex-1">
                                            <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                                                <span className="text-sm">{group.name}</span>
                                                <span className="font-mono text-[10px] text-muted-foreground">
                                                    {group.features.join(" · ")}
                                                </span>
                                            </span>
                                            <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                                                {group.providers.join(" / ")}
                                            </span>
                                        </span>
                                    </button>
                                </li>
                            )
                        })}
                    </ul>

                    <div className="border-t bg-background px-4 py-3.5">
                        <div className="flex items-center justify-between gap-3">
                            <span className="font-mono text-[10px] uppercase tracking-wider">
                                {focusedGroup.name}
                            </span>
                            <span className="font-mono text-[10px] text-muted-foreground">
                                {focusedGroup.maturityLabel}
                            </span>
                        </div>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                            {focusedGroup.summary}
                        </p>
                        <p className="mt-1.5 font-mono text-[10px] text-muted-foreground">
                            providers · {focusedGroup.providers.join(" · ")}
                        </p>
                    </div>
                </div>

                <div className="flex min-w-0 flex-col bg-muted/20">
                    <div className="flex h-9 items-center justify-between border-b px-3 font-mono text-[11px] text-muted-foreground">
                        <span>Cargo.toml</span>
                        <button
                            type="button"
                            onClick={() => copy(manifest)}
                            aria-label="Copy generated manifest"
                            className="flex size-6 cursor-pointer items-center justify-center transition-colors hover:text-foreground"
                        >
                            {copied ? (
                                <Check aria-hidden="true" className="size-3" />
                            ) : (
                                <Copy aria-hidden="true" className="size-3" />
                            )}
                        </button>
                        <span aria-live="polite" className="sr-only">
                            {copied ? "Copied" : ""}
                        </span>
                    </div>

                    <pre className="min-h-40 flex-1 overflow-auto px-4 py-4 font-mono text-[11px] leading-relaxed sm:text-xs">
                        <code>
                            {manifest.split("\n").map((line, index) => (
                                <span key={index} className="block whitespace-pre">
                                    {line.startsWith("#") || line.startsWith("[") ? (
                                        <span className="text-muted-foreground">{line}</span>
                                    ) : line.includes('"') ? (
                                        line.split('"').map((part, partIndex) =>
                                            partIndex % 2 === 1 ? (
                                                <span
                                                    key={partIndex}
                                                    className="text-signal"
                                                >{`"${part}"`}</span>
                                            ) : (
                                                <span
                                                    key={partIndex}
                                                    className="text-muted-foreground"
                                                >
                                                    {part}
                                                </span>
                                            ),
                                        )
                                    ) : (
                                        line
                                    )}
                                </span>
                            ))}
                        </code>
                    </pre>

                    <div
                        aria-live="polite"
                        className="flex items-center justify-between gap-3 border-t px-3 py-2 font-mono text-[10px] text-muted-foreground"
                    >
                        <span>{features.length} features enabled</span>
                        <span>providers stack on contracts</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
