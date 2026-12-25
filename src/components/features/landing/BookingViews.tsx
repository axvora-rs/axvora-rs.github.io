import { motion, useReducedMotion } from "motion/react"
import { Link } from "@/i18n/navigation"
import type { BookingPhase } from "./booking-model"

const decisions = [
    [
        "Booked",
        "Save the booking and mark the seat taken in one transaction. Queue a receipt after commit.",
    ],
    [
        "Existing",
        "Return the saved booking for this caller and request ID. Skip both the write and the receipt.",
    ],
    ["Expired", "Reject the late request before changing any booking records."],
] as const

const branches = { open: null, booked: 0, retry: 1, denied: 2 } as const

const rust = [
    ["enum Decision { Booked, Existing, Expired }", null],
    ["", null],
    ["fn decide(saved: bool, minutes: u32) -> Decision {", null],
    ["    if saved {", 1],
    ["        return Decision::Existing;", 1],
    ["    }", null],
    ["    if minutes >= 10 {", 2],
    ["        return Decision::Expired;", 2],
    ["    }", null],
    ["    Decision::Booked", 0],
    ["}", null],
] as const

export function DeveloperView({ phase }: { phase: BookingPhase }) {
    const branch = branches[phase]
    const decision = branch === null ? null : decisions[branch]
    return (
        <div>
            <h3 className="font-display text-3xl tracking-tight">What do you write?</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Your rule runs after checking the caller and invitation. Look up the request ID
                within that caller’s studio and account before deciding whether to book.
            </p>
            <div className="my-5 border-y">
                <p className="mono-label border-b py-3">Rust · Illustrative application logic</p>
                <pre
                    // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable region must be keyboard-focusable (axe scrollable-region-focusable)
                    tabIndex={0}
                    className="overflow-x-auto py-3 text-xs leading-6 sm:text-sm"
                >
                    <code>
                        {rust.map(([line, path], i) => {
                            const hit = branch !== null && path === branch
                            return (
                                <span
                                    key={`${i}-${line}`}
                                    className={`block min-w-max ${hit ? "bg-muted font-semibold text-signal" : ""}`}
                                >
                                    <span
                                        aria-hidden="true"
                                        className="mr-3 inline-block w-7 text-right text-muted-foreground"
                                    >
                                        {hit ? "→" : i + 1}
                                    </span>
                                    {line}
                                    {"\n"}
                                </span>
                            )
                        })}
                    </code>
                </pre>
            </div>
            <p className="text-sm leading-relaxed" role="status">
                {decision ? (
                    <>
                        <strong>{decision[0]}. </strong>
                        {decision[1]}
                    </>
                ) : (
                    "Submit a request to highlight the decision."
                )}
            </p>
            <p className="mt-4 text-sm text-muted-foreground">
                This function only chooses a path. Enforce unique request IDs and seat availability
                in the database transaction to handle simultaneous requests.
            </p>
            <Link
                href="/docs/getting-started/quickstart"
                className="mt-4 inline-block text-sm underline underline-offset-4"
            >
                Run the Rust quickstart
            </Link>
        </div>
    )
}

const nodes = [
    ["Invitation", "Check who owns the offer."],
    ["Booking store", "Look up a previous request."],
    ["Seat 12", "Save only if the seat is free."],
    ["Message queue", "Queue a receipt after commit."],
] as const

const routes = {
    open: ["Waiting", "Waiting", "Available", "Empty"],
    booked: ["Matched", "New request", "Reserved", "Queued"],
    retry: ["Matched", "Found B-012", "Unchanged", "Skipped"],
    denied: ["Matched", "Offer expired", "Unchanged", "Skipped"],
} as const

const phaseMessage: Record<BookingPhase, string> = {
    open: "Submit a request to trace the path. These steps can run in one application.",
    booked: "The transaction committed before the receipt was queued.",
    retry: "The store returned B-012. The app skipped the seat update and message queue.",
    denied: "No existing booking was found. The ten-minute offer expired, so the app stopped here.",
}

type ArchNodeProps = {
    title: string
    detail: string
    index: number
    phase: BookingPhase
    reached: boolean
    visited: number
    reduced: boolean
}

function ArchNode({ title, detail, index, phase, reached, visited, reduced }: ArchNodeProps) {
    const line = index === 3 ? "M16 0V50" : "M16 0V100"
    const activeLine = index + 1 === visited ? "M16 0V50" : "M16 0V100"
    const status = reached ? "✓" : "–"
    const tone = reached ? "border-signal text-signal" : ""
    const routeTone = reached ? "text-signal" : "text-muted-foreground"
    return (
        <li className="relative grid min-h-24 grid-cols-[2rem_1fr] items-center gap-3">
            <svg
                viewBox="0 0 32 100"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute inset-y-0 h-full w-8"
            >
                <path d={line} className="stroke-border" strokeWidth="2" />
                {reached && (
                    <motion.path
                        key={phase}
                        d={activeLine}
                        initial={{ pathLength: reduced ? 1 : 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{
                            duration: reduced ? 0 : 0.18,
                            delay: reduced ? 0 : index * 0.18,
                        }}
                        className="stroke-signal"
                        strokeWidth="2"
                    />
                )}
            </svg>
            <span
                aria-hidden="true"
                className={`relative grid size-8 place-items-center rounded-full border bg-background font-mono text-xs ${tone}`}
            >
                {status}
            </span>
            <div className="border-b py-4">
                <div className="flex flex-wrap justify-between gap-2">
                    <strong>{title}</strong>
                    <span className={`font-mono text-xs ${routeTone}`}>{routes[phase][index]}</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{detail}</p>
            </div>
        </li>
    )
}

export function ArchitectureView({ phase }: { phase: BookingPhase }) {
    const reduced = useReducedMotion()
    const visited = phase === "open" ? 0 : phase === "booked" ? 4 : 2
    return (
        <div>
            <h3 className="font-display text-3xl tracking-tight">Where does the request go?</h3>
            <ol className="my-5 border-y">
                {nodes.map(([title, detail], i) => (
                    <ArchNode
                        key={title}
                        title={title}
                        detail={detail}
                        index={i}
                        phase={phase}
                        reached={i < visited}
                        visited={visited}
                        reduced={reduced ?? false}
                    />
                ))}
            </ol>
            <p role="status" className="text-sm leading-relaxed">
                {phaseMessage[phase]}
            </p>
        </div>
    )
}
