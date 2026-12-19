const ITEMS = [
    "explicit service graph",
    "Axum underneath",
    "feature-gated capabilities",
    "typed boundaries",
    "embedded today",
    "standalone / hybrid next",
    "no framework lock-in",
    "Rust 1.94+",
] as const

export default function SignalMarquee() {
    const row = [...ITEMS, ...ITEMS, ...ITEMS]

    return (
        <div className="relative overflow-hidden border-b bg-muted/20">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-background to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-background to-transparent" />
            <div
                role="marquee"
                aria-label="Framework signals"
                className="flex w-max gap-0 py-3 motion-safe:a-scroll-x motion-reduce:animate-none"
            >
                {row.map((item, index) => (
                    <span
                        key={`${item}-${index}`}
                        className="flex items-center gap-4 px-4 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground"
                    >
                        <span aria-hidden="true" className="size-1 bg-signal/70" />
                        {item}
                    </span>
                ))}
            </div>
        </div>
    )
}
