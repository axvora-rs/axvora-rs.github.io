import { NumberTicker } from "@/components/ui/number-ticker"

const FACTS = [
    {
        value: 13,
        label: "focused repositories",
        detail: "independent Rust workspaces",
        accent: false,
        decimals: 0,
        animated: true,
    },
    {
        value: 0,
        label: "default Cargo features",
        detail: "capabilities are opt-in",
        accent: true,
        decimals: 0,
        animated: true,
    },
    {
        value: 1,
        label: "composition root",
        detail: "the axvora facade + CLI",
        accent: false,
        decimals: 0,
        animated: true,
    },
    {
        value: 1.94,
        label: "MSRV",
        detail: "Rust 1.94 · edition 2024",
        accent: false,
        decimals: 2,
        animated: false,
    },
] as const

export default function FactsStrip() {
    return (
        <dl className="grid grid-cols-2 gap-px border-t bg-border lg:grid-cols-4">
            {FACTS.map((fact, index) => (
                <div
                    key={fact.label}
                    className="group relative min-w-0 bg-background px-shell-x py-5 transition-colors before:absolute before:top-0 before:left-0 before:h-px before:w-0 before:bg-signal before:transition-all before:duration-500 hover:bg-card/70 hover:before:w-full sm:py-6"
                >
                    <dt className="mono-label max-w-[16ch]">{fact.label}</dt>
                    <dd className="mt-2">
                        <span
                            className={`block font-display text-[clamp(2.25rem,4vw,3.5rem)] leading-none tracking-[-0.06em] ${
                                fact.accent ? "text-signal" : "text-foreground"
                            }`}
                        >
                            {fact.animated ? (
                                <NumberTicker
                                    value={fact.value}
                                    startValue={0}
                                    decimalPlaces={fact.decimals}
                                    delay={index * 0.08}
                                />
                            ) : (
                                fact.value.toFixed(fact.decimals)
                            )}
                        </span>
                        <span className="mt-2 block font-mono text-[10px] tracking-tight text-muted-foreground">
                            {fact.detail}
                        </span>
                    </dd>
                </div>
            ))}
        </dl>
    )
}
