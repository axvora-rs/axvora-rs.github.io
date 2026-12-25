"use client"

import { motion } from "motion/react"
import { useState } from "react"
import { useReducedMotion } from "@/hooks/use-reduced-motion"
import Selector from "./Selector"

const faults = [
    {
        name: "Database offline",
        stop: 1,
        result: "No booking",
        reason: "The database was unreachable before the transaction began. The seat was never claimed.",
        action: "Reconnect and check availability",
        recovery:
            "The seat is still free in this example. Claim it with a conditional write and send confirmation only after commit.",
        final: "One booking",
        end: 3,
    },
    {
        name: "Duplicate event",
        stop: 2,
        result: "Second event received",
        reason: "A confirmation already went out. Processing the same event again could send a second receipt.",
        action: "Check the event ID",
        recovery:
            "The delivery record already contains this ID. Skip the duplicate. Your worker must persist and check these records.",
        final: "Duplicate skipped",
        end: 2,
    },
    {
        name: "Lost reply",
        stop: 3,
        result: "Delivery unknown",
        reason: "The booking committed. The delivery service accepted the message, but its reply never reached the caller.",
        action: "Look up the delivery receipt",
        recovery:
            "In this example the service returns a receipt for the original event ID. Keep the booking and avoid a second send.",
        final: "Delivery confirmed",
        end: 3,
    },
    {
        name: "Wrong studio",
        stop: 0,
        result: "Access denied",
        reason: "The offer belongs to another studio. The application rejects the claim before it reaches the booking store.",
        action: "Inspect the denial",
        recovery:
            "No booking was created and no names were returned. Keep the denial and test the same isolation at the storage boundary.",
        final: "No records exposed",
        end: 0,
    },
] as const

const stations = ["Access", "Booking", "Worker", "Receipt"]

function stationMark(ready: boolean, index: number, stop: number, blocked: boolean) {
    if (ready || index > stop) return <circle r="2" fill="currentColor" />
    const d = index !== stop || !blocked ? "M-7 0l5 5 10-11" : "M-6-6L6 6M6-6L-6 6"
    const stroke = index === stop ? "stroke-signal-foreground" : "stroke-foreground"
    return { d, stroke }
}

function statusText(
    ready: boolean,
    handled: boolean,
    fault: (typeof faults)[number],
): { heading: string; body: string } {
    if (ready)
        return { heading: fault.name, body: "Run the simulation to see where the request stops." }
    if (handled) return { heading: fault.final, body: fault.recovery }
    return { heading: fault.result, body: fault.reason }
}

export default function FailureLab() {
    const [index, setIndex] = useState(0)
    const [phase, setPhase] = useState<"ready" | "failed" | "handled">("ready")
    const reduced = useReducedMotion()
    const fault = faults[index] ?? faults[0]
    const ready = phase === "ready"
    const handled = phase === "handled"
    const stop = handled ? fault.end : fault.stop
    const blocked = !handled || fault.end === 0
    const end = 45 + 110 * stop
    const status = statusText(ready, handled, fault)

    return (
        <section
            className="grid items-start gap-10 py-section lg:grid-cols-2"
            aria-labelledby="failure-title"
        >
            <div>
                <p className="mono-label text-signal">Studio / Booking simulation</p>
                <h2
                    id="failure-title"
                    className="my-5 max-w-md font-display text-5xl leading-none sm:text-6xl"
                >
                    What happens when something breaks?
                </h2>
                <p className="max-w-md leading-relaxed text-muted-foreground">
                    Pick a fault and follow one booking. These are example policies you implement
                    and test in your application. No live services are involved.
                </p>
            </div>
            <div className="min-w-0">
                <Selector
                    legend="Choose a fault"
                    labels={faults.map((item) => item.name)}
                    selected={index}
                    select={(next) => {
                        setIndex(next)
                        setPhase("ready")
                    }}
                />
                <svg viewBox="0 0 420 114" aria-hidden="true" className="my-5 w-full">
                    <path d="M5 46H375" stroke="currentColor" strokeDasharray="3 5" opacity=".45" />
                    {!ready && (
                        <motion.path
                            key={index}
                            d="M5 46H375"
                            className="stroke-signal"
                            strokeWidth="2"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: (end - 5) / 370 }}
                            transition={{ duration: reduced ? 0 : 0.52 }}
                        />
                    )}
                    {stations.map((name, i) => {
                        const mark = stationMark(ready, i, stop, blocked)
                        const active = !ready && i === stop
                        return (
                            <g key={name} transform={`translate(${45 + 110 * i} 46)`}>
                                <circle
                                    r="16"
                                    stroke="currentColor"
                                    className={active ? "fill-signal" : "fill-background"}
                                />
                                {"type" in mark ? (
                                    mark
                                ) : (
                                    <motion.path
                                        key={phase}
                                        initial={{ pathLength: 0 }}
                                        animate={{ pathLength: 1 }}
                                        transition={{
                                            duration: reduced ? 0 : 0.18,
                                            delay: reduced ? 0 : 0.12 * i,
                                        }}
                                        d={mark.d}
                                        className={mark.stroke}
                                        strokeWidth="2"
                                        fill="none"
                                    />
                                )}
                                <text y="47" fill="currentColor" fontSize="16" textAnchor="middle">
                                    {name}
                                </text>
                            </g>
                        )
                    })}
                </svg>
                <div className="min-h-36 border-t pt-5" aria-live="polite">
                    <h3 className="font-display text-2xl">{status.heading}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {status.body}
                    </p>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-5">
                    <button
                        type="button"
                        className="cursor-pointer bg-signal px-5 py-3 text-sm font-medium text-signal-foreground motion-safe:active:scale-[0.98]"
                        onClick={() => setPhase(phase === "failed" ? "handled" : "failed")}
                    >
                        {ready ? "Simulate fault" : handled ? "Run again" : fault.action}
                    </button>
                    <button
                        type="button"
                        disabled={ready}
                        onClick={() => setPhase("ready")}
                        className="cursor-pointer py-3 text-sm underline disabled:cursor-default disabled:opacity-50"
                    >
                        Reset
                    </button>
                </div>
            </div>
        </section>
    )
}
