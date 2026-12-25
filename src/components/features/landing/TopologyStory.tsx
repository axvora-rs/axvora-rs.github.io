"use client"

import { motion } from "motion/react"
import { useState } from "react"
import { useReducedMotion } from "@/hooks/use-reduced-motion"
import { interactiveSpring } from "./ScrollScene"
import Selector from "./Selector"

const modes = [
    "One process owns the route. An in-memory seat count disappears at restart.",
    "The booking service owns the records. Commit a seat and its offer together. You own migrations and recovery.",
    "Keep delivery in the same process behind a module contract. Decide how to handle a failed delivery after committing a booking.",
    "A separate notification service owns delivery attempts. Authenticate calls and send an event ID. A lost reply leaves delivery uncertain. Deduplicate retries.",
    "The notification may already have arrived. Reconcile by event ID before retrying. Keep the booking committed even if the notification times out.",
]

const topology = {
    local: 118,
    remote: 12,
    delivery: 226,
}

function position(mode: number, index: number) {
    const host = mode < 2 ? topology.local : topology.remote
    const x = index === 2 ? topology.delivery : host
    const y = mode === 0 ? 66 : ([20, 116, 34][index] ?? 66)
    return { x, y }
}
function useTopologyTransition() {
    return useReducedMotion() ? { duration: 0 } : interactiveSpring
}

export function Growth() {
    const [mode, setMode] = useState(0)
    const transition = useTopologyTransition()
    return (
        <div className="min-w-0">
            <Selector
                legend="Booking design"
                labels={["Local", "Persistent", "Modular", "Remote", "Lose reply"]}
                selected={mode}
                select={setMode}
            />
            <svg viewBox="0 0 360 176" className="my-4 w-full" aria-hidden="true">
                <motion.rect
                    initial={false}
                    animate={{ opacity: mode >= 3 ? 1 : 0 }}
                    transition={transition}
                    x="202"
                    y="4"
                    width="156"
                    height="168"
                    strokeDasharray="4 3"
                    fill="none"
                    stroke="currentColor"
                />
                <motion.rect
                    initial={false}
                    animate={{ width: mode >= 3 ? 158 : 356, opacity: 1 }}
                    transition={transition}
                    x="2"
                    y="4"
                    height="168"
                    rx="1"
                    fill="none"
                    className="stroke-signal"
                />
                <motion.path
                    initial={false}
                    d="M181 10V170"
                    strokeDasharray="3 4"
                    stroke="currentColor"
                    animate={{ opacity: mode > 2 ? 1 : 0 }}
                    transition={transition}
                />
                <g stroke="currentColor" fill="none">
                    <motion.path
                        initial={false}
                        animate={{
                            x: position(mode, 0).x - topology.remote,
                            opacity: mode > 0 ? 1 : 0,
                        }}
                        transition={transition}
                        d="M75 64V118"
                    />
                    {mode === 2 && <path className="draw-route" pathLength="1" d="M135 40H226" />}
                    {mode > 2 && (
                        <path
                            className="draw-route stroke-signal"
                            pathLength="1"
                            strokeWidth="2"
                            d="M135 40H226l-6-6m6 6-6 6"
                        />
                    )}
                    {mode > 2 && (
                        <path
                            key={mode}
                            className="draw-route route-reply stroke-signal"
                            pathLength="1"
                            strokeWidth="2"
                            d={
                                mode === 4
                                    ? "M226 58H181m-6-6 12 12m0-12-12 12"
                                    : "M226 58H135l6-6m-6 6 6 6"
                            }
                        />
                    )}
                </g>
                {["Bookings", "Seats", "Delivery"].map((n, i) => (
                    <motion.g
                        key={n}
                        initial={false}
                        animate={{
                            ...position(mode, i),
                            opacity: i <= mode ? 1 : 0,
                        }}
                        transition={transition}
                    >
                        <rect
                            width="123"
                            height={i === 2 ? 58 : 44}
                            stroke="currentColor"
                            className={i === 0 ? "fill-signal" : "fill-background"}
                        />
                        <text
                            x="61"
                            y={i === 2 ? 34 : 27}
                            className={
                                i === 0
                                    ? "fill-signal-foreground font-mono"
                                    : "fill-foreground font-mono"
                            }
                            fontSize="15"
                            textAnchor="middle"
                        >
                            {n}
                        </text>
                    </motion.g>
                ))}
                {mode > 2 && (
                    <text x="226" y="126" fontSize="14" className="fill-signal font-mono">
                        {mode === 4 ? "Reply lost" : "Network"}
                    </text>
                )}
            </svg>
            <div className="mb-5 flex flex-wrap justify-between gap-2 border-y py-3 font-mono text-xs uppercase">
                <span>{mode < 3 ? "One process" : "Network boundary"}</span>
                <span className="text-signal">
                    {
                        [
                            "In memory",
                            "Booking committed",
                            "Local delivery",
                            "Reply received",
                            "Delivery unknown",
                        ][mode]
                    }
                </span>
            </div>
            <p aria-live="polite" className="min-h-28">
                {modes[mode]}
            </p>
        </div>
    )
}
