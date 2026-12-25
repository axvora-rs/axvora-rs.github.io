"use client"

import { Check, Copy } from "lucide-react"
import { useMemo, useState } from "react"
import { useCopy } from "@/hooks/use-copy"
import { cn } from "@/lib/utils"
import { FRAMEWORK_VERSION } from "@/lib/versions"

const OPTIONS = [
    { id: "sqlite", label: "SQLite", flag: "sqlite" },
    { id: "auth-jwt", label: "JWT auth", flag: "auth-jwt" },
    { id: "jobs", label: "Durable jobs", flag: "jobs" },
    { id: "ai-provider-openai", label: "OpenAI", flag: "ai-provider-openai" },
] as const

type FeatureId = (typeof OPTIONS)[number]["id"]

export default function CargoFeatureLab() {
    const [enabled, setEnabled] = useState<FeatureId[]>(["sqlite", "auth-jwt"])
    const { copied, copy } = useCopy({ resetAfterMs: 1800 })

    const manifest = useMemo(() => {
        const flags = OPTIONS.filter((option) => enabled.includes(option.id)).map(
            (option) => option.flag,
        )
        if (!flags.length) return `[dependencies]\naxvora = "${FRAMEWORK_VERSION}"`
        return `[dependencies]
axvora = { version = "${FRAMEWORK_VERSION}", features = [
${flags.map((flag) => `    "${flag}",`).join("\n")}
] }`
    }, [enabled])

    const toggle = (id: FeatureId) => {
        setEnabled((current) =>
            current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
        )
    }

    return (
        <div className="flex min-w-0 flex-col gap-3">
            <fieldset className="min-w-0">
                <legend className="mono-label mb-2">opt-in capabilities</legend>
                <div className="grid gap-1.5 sm:grid-cols-2">
                    {OPTIONS.map((option) => {
                        const active = enabled.includes(option.id)
                        return (
                            <button
                                key={option.id}
                                type="button"
                                role="switch"
                                aria-checked={active}
                                onClick={() => toggle(option.id)}
                                className={cn(
                                    "flex cursor-pointer items-center gap-2 border px-2.5 py-2 text-left font-mono text-micro transition-colors",
                                    active
                                        ? "border-signal bg-signal-muted text-foreground"
                                        : "bg-background/40 text-muted-foreground hover:border-foreground/30 hover:text-foreground",
                                )}
                            >
                                <span
                                    aria-hidden="true"
                                    className={cn(
                                        "grid size-3.5 shrink-0 place-items-center border",
                                        active
                                            ? "border-signal bg-signal text-signal-foreground"
                                            : "border-muted-foreground/40",
                                    )}
                                >
                                    {active && <Check className="size-2.5" />}
                                </span>
                                <span className="min-w-0 flex-1 truncate">{option.label}</span>
                                <span className="text-nano text-muted-foreground">
                                    {option.flag}
                                </span>
                            </button>
                        )
                    })}
                </div>
            </fieldset>

            <div aria-live="polite" aria-atomic="true" className="min-w-0 border bg-background">
                <div className="flex h-9 items-center justify-between border-b px-3 font-mono text-meta text-muted-foreground">
                    <span>Cargo.toml</span>
                    <button
                        type="button"
                        onClick={() => copy(manifest)}
                        aria-label="Copy manifest"
                        className="flex size-7 cursor-pointer items-center justify-center border border-transparent transition-colors hover:border-border hover:text-foreground"
                    >
                        {copied ? (
                            <Check aria-hidden="true" className="size-3.5 text-signal" />
                        ) : (
                            <Copy aria-hidden="true" className="size-3.5" />
                        )}
                    </button>
                </div>
                <pre
                    // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable region must be keyboard-focusable (axe scrollable-region-focusable)
                    tabIndex={0}
                    className="overflow-x-auto p-4 font-mono text-meta leading-relaxed"
                >
                    <code>{manifest}</code>
                </pre>
            </div>
            <p className="font-mono text-nano leading-relaxed text-muted-foreground">
                Flags mirror the published axvora facade. No features are enabled by default.
            </p>
        </div>
    )
}
