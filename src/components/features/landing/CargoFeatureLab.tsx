"use client"

import { Check } from "lucide-react"
import { useMemo, useState } from "react"
import { CodeBlock } from "@/components/arc/code-block/code-block"
import { cn } from "@/lib/utils"

const OPTIONS = [
    { id: "sqlite", label: "SQLite", flag: "sqlite" },
    { id: "auth-jwt", label: "JWT auth", flag: "auth-jwt" },
    { id: "jobs", label: "Durable jobs", flag: "jobs" },
    { id: "ai-provider-openai", label: "OpenAI", flag: "ai-provider-openai" },
] as const

type FeatureId = (typeof OPTIONS)[number]["id"]

export default function CargoFeatureLab() {
    const [enabled, setEnabled] = useState<FeatureId[]>(["sqlite", "auth-jwt"])

    const manifest = useMemo(() => {
        const flags = OPTIONS.filter((option) => enabled.includes(option.id)).map(
            (option) => option.flag,
        )
        if (!flags.length) return '[dependencies]\naxvora = "0.0.1"'
        return `[dependencies]
axvora = { version = "0.0.1", features = [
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
                                    "flex cursor-pointer items-center gap-2 border px-2.5 py-2 text-left font-mono text-[10px] transition-colors",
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
                                <span className="text-[9px] text-muted-foreground/70">
                                    {option.flag}
                                </span>
                            </button>
                        )
                    })}
                </div>
            </fieldset>

            <div aria-live="polite" aria-atomic="true" data-arc-scope="" className="min-w-0">
                <CodeBlock code={manifest} filename="Cargo.toml" language="toml" maxLines={12} />
            </div>
            <p className="font-mono text-[9px] leading-relaxed text-muted-foreground/70">
                Flags mirror the published axvora facade. No features are enabled by default.
            </p>
        </div>
    )
}
