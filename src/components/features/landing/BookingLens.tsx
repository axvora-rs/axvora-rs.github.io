"use client"

import { ArrowRight, Check, RotateCcw } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { useReducer, useState } from "react"
import { controlFeedback } from "./ScrollScene"

import { bookingPhase, initialBooking, updateBooking, type BookingPhase } from "./booking-model"
import { ArchitectureView, DeveloperView } from "./BookingViews"
import Selector from "./Selector"

const walkthrough = [
    {
        title: "Check the invitation",
        tool: "Identity",
        open: "Your studio gives the first person on the waitlist ten minutes to accept.",
        booked: "You’re signed in, the invitation is yours and the offer is still valid.",
        denied: "The invitation belongs to you, but your ten-minute window has closed.",
        retry: "The same person sent the same booking request again.",
    },
    {
        title: "Reserve the seat",
        tool: "Data & transactions",
        open: "The app must save the booking and mark the seat as taken in a single step.",
        booked: "One database transaction saved your booking and marked seat 12 as taken.",
        denied: "The studio can now offer the seat to the next person. No booking was created.",
        retry: "The app found the original booking by its request ID and returned it instead of reserving another seat.",
    },
    {
        title: "Send the confirmation",
        tool: "Messaging",
        open: "The app should send a receipt only after the booking is saved.",
        booked: "The booking is saved. Your app queued one confirmation.",
        denied: "There’s no booking to confirm. The queue stays empty.",
        retry: "No new booking means there’s no new confirmation to send.",
    },
] as const

const captions = {
    open: "You’re first on the waitlist. A spot just opened up.",
    booked: "Seat 12 is yours. What if your phone retries the booking?",
    retry: "Two requests. One booking. One confirmation queued.",
    denied: "The offer expired. No seat was booked.",
}

function seatTextClass(seat: number, booked: boolean): string {
    if (seat !== 12) return "fill-muted-foreground"
    return booked ? "fill-signal-foreground" : "fill-signal"
}

function SeatPlan({ booked }: { booked: boolean }) {
    return (
        <svg viewBox="0 0 360 134" className="my-4 w-full" aria-hidden="true">
            <defs>
                <pattern id="occupied-seat" patternUnits="userSpaceOnUse" width="6" height="6">
                    <path d="M0 6L6 0" stroke="currentColor" opacity=".32" />
                </pattern>
            </defs>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((seat) => {
                const target = seat === 12
                return (
                    <g
                        key={seat}
                        transform={`translate(${10 + ((seat - 1) % 6) * 58} ${seat > 6 ? 74 : 10})`}
                    >
                        <path
                            d="M0 0h50v50H0z"
                            fill={target ? "none" : "url(#occupied-seat)"}
                            className={target ? "stroke-signal" : "stroke-border"}
                            strokeDasharray={target && !booked ? "4 3" : undefined}
                        />
                        {target && (
                            <motion.rect
                                initial={false}
                                width="50"
                                height="50"
                                className="fill-signal"
                                animate={{ scaleY: booked ? 1 : 0 }}
                                style={{ originY: 1 }}
                                transition={{ duration: 0.24 }}
                            />
                        )}
                        <text
                            x="25"
                            y="30"
                            textAnchor="middle"
                            fontSize="14"
                            className={`font-mono ${seatTextClass(seat, booked)}`}
                        >
                            {String(seat).padStart(2, "0")}
                        </text>
                    </g>
                )
            })}
        </svg>
    )
}

function stepIcon(phase: BookingPhase, index: number, booked: boolean) {
    if (phase === "denied") return index === 0 ? "×" : "–"
    if (phase === "retry" && index === 2) return "–"
    if (booked) return <Check size={16} />
    return `0${index + 1}`
}

function userViewTitle(phase: BookingPhase) {
    if (phase === "open") return "What happens when you book?"
    if (phase === "denied") return "Why the booking stopped"
    if (phase === "booked") return "How you got the last seat"
    return "Why you only booked once"
}

function UserView({ phase }: { phase: BookingPhase }) {
    const reduced = useReducedMotion()
    const booked = phase === "booked" || phase === "retry"
    return (
        <div>
            <h3 className="font-display text-3xl tracking-tight">{userViewTitle(phase)}</h3>
            <ol className="mt-6 border-y">
                {walkthrough.map((step, i) => (
                    <li
                        key={step.tool}
                        className="relative grid grid-cols-[2rem_1fr] gap-3 py-5 not-last:border-b"
                    >
                        <motion.span
                            key={phase}
                            aria-hidden="true"
                            initial={booked && !reduced ? { scale: 0.7, opacity: 0.2 } : false}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{
                                delay: reduced || !booked ? 0 : i * 0.22,
                                duration: 0.18,
                            }}
                            className={`grid size-8 place-items-center rounded-full border font-mono text-xs ${booked ? "border-signal text-signal" : ""}`}
                        >
                            {stepIcon(phase, i, booked)}
                        </motion.span>
                        <div>
                            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                                <h4 className="text-lg font-medium">{step.title}</h4>
                                <span className="font-mono text-xs text-signal">{step.tool}</span>
                            </div>
                            <p className="mt-2 max-w-lg leading-relaxed text-muted-foreground">
                                {step[phase]}
                            </p>
                        </div>
                    </li>
                ))}
            </ol>
            <p className="mt-5 max-w-xl leading-relaxed">
                AXVORA provides tools for identity checks, database transactions and messaging. You
                write the waitlist rules and make sure repeated requests can’t create duplicate
                bookings.
            </p>
        </div>
    )
}

function actionLabel(finished: boolean, booked: boolean, expired: boolean): string {
    if (finished) return "Start over"
    if (booked) return "Send the same request again"
    if (expired) return "Try to book"
    return "Book now"
}

function requestLabel(requests: number, expired: boolean): string {
    if (requests) return "Request ID / R-012"
    if (expired) return "Offer expired"
    return "10 min left"
}

export default function BookingLens() {
    const [state, dispatch] = useReducer(updateBooking, initialBooking)
    const [view, setView] = useState(0)
    const reduced = useReducedMotion()
    const phase = bookingPhase(state)
    const booked = state.reservation !== null
    const finished = phase === "retry" || phase === "denied"
    const expired = state.minutes >= 10
    const caption =
        expired && !state.requests
            ? "Ten minutes have passed. Can you still claim the seat?"
            : captions[phase]

    return (
        <section
            id="playground"
            className="shell scroll-mt-nav-h border-t py-section"
            aria-labelledby="lens-title"
        >
            <p className="mono-label text-signal">Booking playground · Browser simulation</p>
            <h2
                id="lens-title"
                className="mt-4 font-display text-5xl leading-none tracking-tight sm:text-6xl lg:text-7xl"
            >
                One click. <em>Everything behind it.</em>
            </h2>
            <p className="mt-5 max-w-xl leading-relaxed text-muted-foreground">
                Book the last seat or let the invitation expire. Switch views to follow the same
                request from the customer’s screen to the code and the database.
            </p>
            <div className="mt-10 grid items-start gap-8 lg:grid-cols-[2fr_3fr] lg:gap-16">
                <div className="min-w-0 border bg-card px-5 py-6 sm:px-8">
                    <div className="flex items-center justify-between border-b pb-4 font-mono text-xs uppercase tracking-widest">
                        <span>Studio / 18:30</span>
                        <span className="text-signal">
                            {state.reservation ?? (expired ? "Expired" : "1 seat left")}
                        </span>
                    </div>
                    <SeatPlan booked={booked} />
                    <div className="border-t border-dashed pt-5">
                        <p
                            role="status"
                            className="min-h-20 font-display text-2xl leading-tight tracking-tight"
                        >
                            {caption}
                        </p>
                        <dl className="mt-4 grid grid-cols-3 gap-2 border-y py-3 text-xs">
                            {(
                                [
                                    ["Requests", state.requests],
                                    ["Bookings", booked ? 1 : 0],
                                    ["Receipts queued", state.queued],
                                ] as const
                            ).map(([label, count]) => (
                                <div
                                    key={label}
                                    className="flex flex-col-reverse justify-end gap-1"
                                >
                                    <dt className="text-muted-foreground">{label}</dt>
                                    <motion.dd
                                        key={count}
                                        initial={reduced || !count ? false : { y: 5 }}
                                        animate={{ y: 0 }}
                                        className="font-mono text-lg"
                                    >
                                        {count}
                                    </motion.dd>
                                </div>
                            ))}
                        </dl>
                        <motion.button
                            type="button"
                            onClick={() => dispatch(finished ? "reset" : "submit")}
                            aria-controls="booking-trace"
                            {...controlFeedback}
                            className="mt-4 flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 bg-signal px-4 py-3 text-left font-medium text-signal-foreground"
                        >
                            {actionLabel(finished, booked, expired)}
                            {finished ? <RotateCcw size={18} /> : <ArrowRight size={18} />}
                        </motion.button>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                            <span className="font-mono text-xs text-muted-foreground">
                                {requestLabel(state.requests, expired)}
                            </span>
                            {!finished && (
                                <button
                                    type="button"
                                    className="cursor-pointer py-2 underline underline-offset-4"
                                    onClick={() => dispatch(booked || expired ? "reset" : "expire")}
                                >
                                    {booked || expired ? "Reset" : "Skip ahead 10 minutes"}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
                <div className="min-w-0">
                    <Selector
                        legend="Playground perspective"
                        labels={["User", "Developer", "Architecture"]}
                        selected={view}
                        select={setView}
                    />
                    <motion.div
                        id="booking-trace"
                        key={view}
                        className="mt-6 min-w-0"
                        initial={reduced ? false : { opacity: 0.65, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.18 }}
                    >
                        {view === 0 && <UserView phase={phase} />}
                        {view === 1 && <DeveloperView phase={phase} />}
                        {view === 2 && <ArchitectureView phase={phase} />}
                    </motion.div>
                </div>
            </div>
        </section>
    )
}
