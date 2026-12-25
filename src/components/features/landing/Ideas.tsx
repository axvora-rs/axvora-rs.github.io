"use client"

import { AnimatePresence, motion } from "motion/react"
import { useState } from "react"
import { CAPABILITY_INPUT } from "@/config/capabilities"
import { useCopy } from "@/hooks/use-copy"
import { Link } from "@/i18n/navigation"
import Circuit, { type Wiring } from "./Circuit"
import { controlFeedback, interactiveSpring } from "./ScrollScene"

type Idea = {
    name: string
    humanIdea: string
    businessProblem: string
    yourPart: string
    groups: string
    verification: "Runnable HTTP example" | "Concept"
    docsHref: "/docs/guides/ai-builders" | "/docs/getting-started/quickstart"
    docsLabel: string
}

const ideas: Idea[] = [
    {
        name: "Bookings",
        humanIdea: "Give the next person on the waitlist the first chance at a cancellation.",
        businessProblem: "Cancellations should transfer fairly without double booking.",
        yourPart:
            "Set the offer window. Make the seat transfer atomic and test simultaneous claims.",
        groups: "data identity messaging",
        verification: "Concept",
        docsHref: "/docs/getting-started/quickstart",
        docsLabel: "Run the catalog API",
    },
    {
        name: "Catalog API",
        humanIdea: "Show a visitor what’s available.",
        businessProblem: "A public catalog needs a small, honest HTTP surface.",
        yourPart: "Choose the fields visitors can see and test the response.",
        groups: "http",
        verification: "Runnable HTTP example",
        docsHref: "/docs/getting-started/quickstart",
        docsLabel: "Run the catalog API",
    },
    {
        name: "SaaS",
        humanIdea: "Let each company manage its own contracts.",
        businessProblem: "Two companies must never see each other’s records.",
        yourPart: "Define roles and reject access to another company’s records.",
        groups: "identity data",
        verification: "Concept",
        docsHref: "/docs/guides/ai-builders",
        docsLabel: "Explore Contract Hub",
    },
    {
        name: "Knowledge assistant",
        humanIdea: "Answer questions from a team’s documents.",
        businessProblem: "Answers must respect document access and cite sources.",
        yourPart: "Check access before retrieval and verify the sources behind each answer.",
        groups: "storage ai identity",
        verification: "Concept",
        docsHref: "/docs/getting-started/quickstart",
        docsLabel: "Run the catalog API",
    },
    {
        name: "Shop",
        humanIdea: "Hold stock while a customer checks out.",
        businessProblem: "Inventory and payment recovery must stay consistent under retries.",
        yourPart: "Design stock reservations, payment recovery and retry rules.",
        groups: "data messaging",
        verification: "Concept",
        docsHref: "/docs/getting-started/quickstart",
        docsLabel: "Run the catalog API",
    },
    {
        name: "Approvals",
        humanIdea: "Route unusual expenses to a second reviewer.",
        businessProblem: "Policy thresholds and self-approval rules are application-owned.",
        yourPart: "Set thresholds and prohibit self-approval.",
        groups: "enterprise identity",
        verification: "Concept",
        docsHref: "/docs/getting-started/quickstart",
        docsLabel: "Run the catalog API",
    },
    {
        name: "Integration",
        humanIdea: "Send approved orders to a warehouse.",
        businessProblem: "External systems need durable delivery and credential hygiene.",
        yourPart: "Map external IDs, protect credentials and reconcile duplicate events.",
        groups: "messaging crypto runtime",
        verification: "Concept",
        docsHref: "/docs/getting-started/quickstart",
        docsLabel: "Run the catalog API",
    },
]
function Command({ command }: { command: string }) {
    const { copy, copied, error } = useCopy({ resetAfterMs: 1800 })
    return (
        <div className="mt-6 border-y py-4">
            <div className="flex items-center justify-between gap-3">
                <span className="mono-label text-muted-foreground">Cargo features</span>
                <motion.button
                    type="button"
                    onClick={() => void copy(command)}
                    {...controlFeedback}
                    className="cursor-pointer py-2 text-sm text-signal"
                >
                    <span aria-live="polite">{copied ? "Copied ✓" : "Copy command"}</span>
                </motion.button>
            </div>
            <pre className="whitespace-pre-wrap break-all text-sm">
                <code>{command}</code>
            </pre>
            {error && (
                <p role="status">Copy failed. Select the command above to copy it manually.</p>
            )}
        </div>
    )
}

export default function Ideas({ wiring }: { wiring: Wiring }) {
    const [index, setIndex] = useState(0)
    const [focus, inspect] = useState<string>()
    const [custom, change] = useState<string[]>()
    const idea = ideas[index] ?? ideas[0]
    if (!idea) throw new Error("Ideas catalog must include at least one scenario")
    const preset = idea.groups.split(" ")
    const enabled = custom ?? preset
    const modules = CAPABILITY_INPUT.filter((item) => enabled.includes(item.id))
    const active = Math.max(
        0,
        modules.findIndex((m) => m.id === focus),
    )
    const features = [...new Set(modules.flatMap((m) => m.features))]
    const command = features.length
        ? `cargo add axvora --features ${features.join(",")}`
        : "cargo add axvora"

    function toggle(id: string) {
        const remove = enabled.includes(id)
        change(remove ? enabled.filter((key) => key !== id) : [...enabled, id])
        if (!remove) inspect(id)
    }

    return (
        <div>
            <fieldset
                aria-label="Choose an application"
                className="flex flex-wrap gap-x-6 border-y"
            >
                {ideas.map((item, i) => (
                    <motion.button
                        key={item.name}
                        type="button"
                        aria-pressed={i === index}
                        className="relative cursor-pointer py-4 text-sm hover:text-signal aria-pressed:text-signal"
                        onClick={() => {
                            change(undefined)
                            setIndex(i)
                        }}
                        {...controlFeedback}
                    >
                        {item.name}
                        {index === i && (
                            <motion.span
                                layoutId="idea-switch"
                                transition={interactiveSpring}
                                className="absolute inset-x-0 bottom-0 h-0.5 bg-signal"
                            />
                        )}
                    </motion.button>
                ))}
            </fieldset>
            <div className="grid gap-10 pt-10 lg:grid-cols-2 lg:gap-16">
                <div className="min-w-0">
                    <div className="scenario-brief" aria-live="polite">
                        <AnimatePresence mode="popLayout" initial={false}>
                            <motion.div
                                key={idea.name}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.22 }}
                            >
                                <p className="mono-label text-signal">
                                    {idea.name} / {idea.verification}
                                </p>
                                <h4 className="my-5 max-w-lg font-display text-4xl leading-tight tracking-tight">
                                    {idea.humanIdea}
                                </h4>
                                <p className="max-w-md leading-relaxed text-muted-foreground">
                                    {idea.businessProblem}
                                </p>
                                <p className="mt-4 max-w-md leading-relaxed">
                                    <strong>Your rule. </strong>
                                    {idea.yourPart}
                                </p>
                            </motion.div>
                        </AnimatePresence>
                    </div>
                    <motion.div
                        layout="position"
                        layoutId="shared-foundation"
                        transition={interactiveSpring}
                    >
                        <div className="mt-8 border-t pt-4">
                            <div className="flex items-center justify-between">
                                <p className="mono-label">Build your foundation</p>
                                <button
                                    type="button"
                                    disabled={!custom}
                                    onClick={() => change(undefined)}
                                    className="cursor-pointer text-sm underline disabled:cursor-default disabled:opacity-50"
                                >
                                    Restore preset
                                </button>
                            </div>
                            <p className="my-3 text-sm text-muted-foreground">
                                Toggle capabilities to change the diagram and command. Choosing
                                another product loads its preset.
                            </p>
                            <fieldset
                                className="grid gap-x-5 sm:grid-cols-2"
                                aria-label="Optional capabilities"
                            >
                                {CAPABILITY_INPUT.map((item) => (
                                    <label
                                        key={item.id}
                                        className="flex min-h-11 cursor-pointer items-center gap-2 border-b py-2 text-sm"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={enabled.includes(item.id)}
                                            className="size-4 accent-signal"
                                            onChange={() => toggle(item.id)}
                                        />
                                        {item.name}
                                    </label>
                                ))}
                            </fieldset>
                        </div>
                    </motion.div>
                </div>
                <div className="min-w-0">
                    <p className="mono-label mb-4 text-signal" role="status">
                        {idea.name} / {modules.length} selected
                    </p>
                    {modules.length ? (
                        <Circuit
                            active={active}
                            choose={(slot) => inspect(modules[slot]?.id)}
                            modules={modules}
                            wiring={wiring}
                        />
                    ) : (
                        <p>
                            No optional groups selected. Add a capability to inspect its
                            dependencies.
                        </p>
                    )}
                    {custom && (
                        <p className="mt-4 text-sm text-muted-foreground">
                            This custom selection may not meet the product requirements. Check
                            provider compatibility before use.
                        </p>
                    )}
                    <Command key={command} command={command} />
                    <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                        {idea.verification === "Runnable HTTP example"
                            ? "The catalog runs without these extras."
                            : "Configure and test each provider in your own project."}{" "}
                        <Link
                            className="text-foreground underline underline-offset-4"
                            href={idea.docsHref}
                        >
                            {idea.docsLabel}
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}
