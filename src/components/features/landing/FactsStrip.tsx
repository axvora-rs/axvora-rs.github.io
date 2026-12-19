"use client"

import { NumberTicker } from "@/components/ui/number-ticker"

const FACTS = [
    {
        value: 13,
        label: "focused repositories",
        detail: "independent Rust workspaces",
        accent: false,
    },
    {
        value: 0,
        label: "default Cargo features",
        detail: "capabilities are opt-in",
        accent: true,
    },
    {
        value: 1,
        label: "composition root",
        detail: "the axvora facade + CLI",
        accent: false,
    },
    {
        value: 2024,
        label: "edition",
        detail: "MSRV Rust 1.94",
        accent: false,
    },
] as const

export default function FactsStrip() {
    return (
        <dl className="grid grid-cols-2 gap-px border-t bg-border lg:grid-cols-4">
            {FACTS.map((fact, index) => (
                <div
                    key={fact.label}
                    className="group relative min-w-0 bg-background px-4 py-5 transition-colors hover:bg-card/70 sm:px-6 sm:py-6"
                >
                    <span className="absolute top-0 left-0 h-px w-0 bg-signal transition-all duration-500 group-hover:w-full" />
                    <dt className="mono-label max-w-[16ch]">{fact.label}</dt>
                    <dd className="mt-2 flex items-baseline gap-2">
                        <span
                            className={`font-display text-[clamp(2.25rem,4vw,3.5rem)] leading-none tracking-[-0.06em] ${
                                fact.accent ? "text-signal" : "text-foreground"
                            }`}
                        >
                            <NumberTicker value={fact.value} startValue={0} delay={index * 0.08} />
                        </span>
                    </dd>
                    <p className="mt-2 font-mono text-[10px] tracking-tight text-muted-foreground">
                        {fact.detail}
                    </p>
                </div>
            ))}
        </dl>
    )
}
