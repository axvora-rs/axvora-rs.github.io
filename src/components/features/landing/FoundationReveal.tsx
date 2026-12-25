import { AnimatePresence, motion } from "motion/react"
import { PRIMARY_STATEMENTS } from "@/config/brand-messaging"
import { interactiveSpring } from "@/lib/motion-presets"

export const layers = [
    [
        "Application",
        "Offer the seat to the first person in line. You decide when their offer expires.",
    ],
    [
        "Runtime & API",
        "Receive the claim and return a clear outcome, even when the seat has already gone.",
    ],
    [
        "Identity & access",
        "Check that the signed-in person owns this offer and belongs to the right studio.",
    ],
    [
        "Data & transactions",
        "Claim the available seat and record the booking in one transaction. A second claim must fail.",
    ],
    [
        "Messaging & storage",
        "Send the confirmation after commit. Use a booking ID to avoid duplicate messages on retry.",
    ],
    [
        "Security & observability",
        "Trace a failed claim without writing names, credentials or ticket contents to logs.",
    ],
    [
        "Contracts & verification",
        "Race two claims in a test. Check that exactly one booking survives and the seat count stays valid.",
    ],
] as const

type Props = {
    selected: number | null
    select: (next: number | null) => void
}

export default function FoundationReveal({ selected, select }: Props) {
    return (
        <section
            id="foundation-reveal"
            className="scroll-mt-nav-h"
            aria-labelledby="foundation-reveal-heading"
            data-experience="foundation-reveal"
        >
            <div className="booking-index">
                <h2
                    id="foundation-reveal-heading"
                    className="font-display text-5xl leading-none tracking-tight sm:text-6xl"
                >
                    {PRIMARY_STATEMENTS.architecture}
                </h2>
                <p className="mt-5 max-w-md text-muted-foreground">
                    Select a responsibility to inspect the booking. These are conceptual groups, not
                    a dependency order.
                </p>
                <fieldset
                    className="my-6 min-w-0 border-0 border-t p-0"
                    aria-label="Inspect a booking responsibility"
                >
                    {layers.map(([label, detail], i) => (
                        <div key={label} className="border-b">
                            <button
                                type="button"
                                aria-expanded={selected === i}
                                aria-controls={`booking-detail-${i}`}
                                onClick={() => select(selected === i ? null : i)}
                                className="group relative flex w-full cursor-pointer items-center gap-5 py-2 text-left hover:text-signal aria-expanded:text-signal"
                            >
                                {selected === i && (
                                    <motion.span
                                        layoutId="booking-rule"
                                        transition={interactiveSpring}
                                        className="absolute inset-x-0 -bottom-px h-px bg-signal"
                                    />
                                )}
                                <span className="font-mono text-xs">0{i + 1}</span>
                                {label}
                                <span aria-hidden="true" className="ml-auto font-mono">
                                    {selected === i ? "−" : "+"}
                                </span>
                            </button>
                            <div id={`booking-detail-${i}`}>
                                <AnimatePresence initial={false}>
                                    {selected === i && (
                                        <motion.p
                                            initial={{ opacity: 0, y: -4 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0 }}
                                            transition={{ duration: 0.14 }}
                                            className="max-w-md py-3 pl-9 text-sm leading-relaxed text-muted-foreground"
                                        >
                                            {detail}
                                        </motion.p>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    ))}
                </fieldset>
            </div>
        </section>
    )
}
