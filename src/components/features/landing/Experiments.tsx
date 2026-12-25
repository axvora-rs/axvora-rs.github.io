"use client"

import {
    animate,
    AnimatePresence,
    type MotionValue,
    motion,
    useMotionValue,
    useScroll,
    useTransform,
} from "motion/react"
import { type ReactNode, useEffect, useRef, useState } from "react"
import { useReducedMotion } from "@/hooks/use-reduced-motion"
import { routeTransition } from "./ScrollScene"
import Selector from "./Selector"

const steps = [
    ["Human intent", "Keep each company’s contracts private in Contract Hub."],
    [
        "Requirements",
        "Read CH-001. Add an acceptance check that a second company sees none of the first company’s records.",
    ],
    [
        "AI agent",
        "Give the agent one job. Trace the tenant from request to store. Keep approval of changes with a human.",
    ],
    [
        "Harness",
        "Use the local CLI to check the spec and prepare a task bundle. Review it for sensitive data before sharing. No model call is required.",
    ],
    [
        "Capability discovery",
        "Inspect the tenancy declaration with capability show tenancy. External crates limit strict source verification here.",
    ],
    [
        "Implementation",
        "Check caller scope at the handler and constrain the store query. Review the diff against the task.",
    ],
    [
        "Verification",
        "Run cargo test in Contract Hub. Confirm isolation with distinct companies and check that same-company reads still work.",
    ],
] as const

const journey = {
    start: 0.15,
    end: 0.85,
    pending: 0.65,
}

function JourneyConnector({
    reduced,
    index,
    total,
    progress,
}: {
    reduced: boolean
    index: number
    total: number
    progress: MotionValue<number>
}) {
    // Each row owns the two half-edges adjoining its node.
    const interval = (journey.end - journey.start) / (total - 1)
    const arrival = journey.start + index * interval
    const start = index === 0 ? arrival : arrival - interval / 2
    const end = index === total - 1 ? arrival : arrival + interval / 2
    const pathLength = useTransform(progress, [start, end], [0, 1])
    const reached = useTransform(progress, [arrival - 0.015, arrival], [0, 1])
    const strokeOpacity = useTransform(
        progress,
        [arrival - interval / 2, arrival],
        [journey.pending, 1],
    )
    return (
        <>
            <motion.path
                d={`M8 ${index === 0 ? 14 : -8}V${index === total - 1 ? 14 : 36}`}
                stroke="currentColor"
                fill="none"
                style={{ pathLength: reduced ? 1 : pathLength }}
            />
            <motion.circle
                cx="8"
                cy="14"
                r="10"
                fill="none"
                className="stroke-signal"
                style={{ opacity: reduced ? 1 : reached }}
            />
            <motion.circle
                cx="8"
                cy="14"
                r="6"
                stroke="currentColor"
                style={{ strokeOpacity: reduced ? 1 : strokeOpacity }}
                className="fill-background group-aria-pressed:fill-signal"
            />
        </>
    )
}

export function Journey() {
    const [stage, setStage] = useState(0)
    const reduced = useReducedMotion()
    const ref = useRef<HTMLOListElement>(null)
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start end", "end start"],
    })
    return (
        <div className="min-w-0">
            <p className="font-mono text-xs uppercase">Contract Hub · Guided example</p>
            <ol ref={ref} className="my-5 border-y py-3">
                {steps.map(([name], i) => (
                    <li key={name}>
                        <button
                            type="button"
                            className="group flex h-11 w-full cursor-pointer items-center gap-3 text-left text-sm hover:text-signal sm:gap-5 sm:text-base aria-pressed:text-signal"
                            onClick={() => setStage(i)}
                            aria-pressed={i === stage}
                        >
                            <span className="font-mono text-xs">0{i + 1}</span>
                            <svg
                                aria-hidden="true"
                                width="32"
                                height="28"
                                className="overflow-visible"
                            >
                                <JourneyConnector
                                    index={i}
                                    total={steps.length}
                                    progress={scrollYProgress}
                                    reduced={reduced}
                                />
                                {i === stage && (
                                    <path
                                        pathLength="1"
                                        className="draw-route"
                                        d="M14 14h18l-5-5m5 5-5 5"
                                        stroke="currentColor"
                                        fill="none"
                                    />
                                )}
                            </svg>
                            {name}
                            {stage === i && (
                                <motion.span
                                    layoutId="journey-step"
                                    className="ml-auto font-mono text-xs"
                                >
                                    0{i + 1} / 07
                                </motion.span>
                            )}
                        </button>
                    </li>
                ))}
            </ol>
            <div aria-live="polite" className="min-h-24 border-t pt-4">
                <AnimatePresence initial={false} mode="wait">
                    <motion.p
                        key={stage}
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.14 }}
                    >
                        {steps[stage]?.[1]}
                    </motion.p>
                </AnimatePresence>
            </div>
        </div>
    )
}

const attempts = [
    ["Guest", "Sign-in required. No waitlist records are read."],
    ["Member", "Members can see their own place. The full waitlist requires an instructor role."],
    [
        "Other studio",
        "This instructor works at another studio. Reject the request before reading the list.",
    ],
    ["Instructor", "Return only the waitlist for the instructor’s own studio and assigned class."],
] as const

const boundary = {
    first: 36,
    spacing: 72,
    width: 360,
    pending: 0.72,
}

function gateX(index: number) {
    return boundary.first + index * boundary.spacing
}

function BoundaryGate({
    index,
    endpoint,
    progress,
    children,
}: {
    index: number
    endpoint: number
    progress: MotionValue<number>
    children: ReactNode
}) {
    const x = gateX(index)
    const opacity = useTransform(
        progress,
        [(x - boundary.first) / endpoint, x / endpoint],
        [boundary.pending, 1],
    )
    return (
        <motion.g
            transform={`translate(${x} 54)`}
            style={{ opacity: x > endpoint ? 0.45 : opacity }}
        >
            {children}
        </motion.g>
    )
}

export function Boundary() {
    const [pass, setPass] = useState(2)
    const reduced = useReducedMotion()
    const progress = useMotionValue(1)
    const endpoint = pass === attempts.length - 1 ? boundary.width : gateX(pass)

    const marker = useTransform(
        progress,
        [0, 1],
        [5, endpoint === boundary.width ? endpoint - 5 : endpoint],
    )

    useEffect(() => {
        if (reduced) progress.jump(1)
        return () => progress.stop()
    }, [progress, reduced])

    function request(next: number) {
        progress.stop()
        setPass(next)
        progress.jump(reduced ? 1 : 0)
        if (!reduced)
            void animate(progress, 1, {
                ...routeTransition,
                duration: (0.8 * endpoint) / boundary.width,
            })
    }
    return (
        <div className="min-w-0">
            <p className="mb-3 font-mono text-xs uppercase">
                Studio · 18:30 / Request the full waitlist
            </p>
            <Selector
                legend="Request as"
                labels={attempts.map(([name]) => name)}
                selected={pass}
                select={request}
            />
            <svg viewBox="0 0 360 112" aria-hidden="true" className="my-4 w-full">
                <path d="M0 54H360" stroke="currentColor" strokeDasharray="3 4" />
                <motion.path
                    d={`M0 54H${endpoint}`}
                    strokeWidth="3"
                    className="stroke-signal"
                    fill="none"
                    style={{ pathLength: reduced ? 1 : progress }}
                />
                {["Identity", "Role", "Studio", "List", "Rows"].map((n, i) => (
                    <BoundaryGate key={n} index={i} endpoint={endpoint} progress={progress}>
                        <path d="M0-46V26" strokeDasharray="2 3" stroke="currentColor" />
                        <circle
                            r="16"
                            stroke="currentColor"
                            className={
                                pass === i || (pass === 3 && i === 4)
                                    ? "fill-signal"
                                    : "fill-background"
                            }
                        />
                        <path
                            d={
                                i > pass && pass !== 3
                                    ? "M-6 0H6"
                                    : i === pass && pass !== 3
                                      ? "M-6-6L6 6M-6 6L6-6"
                                      : "M-7 0l5 5 9-11"
                            }
                            strokeWidth="2"
                            fill="none"
                            className={
                                i === pass || (pass === 3 && i === 4)
                                    ? "stroke-signal-foreground"
                                    : "stroke-foreground"
                            }
                        />
                        <text
                            y="46"
                            textAnchor="middle"
                            className="fill-foreground font-mono"
                            fontSize="14"
                        >
                            {n}
                        </text>
                    </BoundaryGate>
                ))}
                <motion.path
                    d="M-5 20H5L0 27Z"
                    className="fill-signal"
                    style={{ x: reduced ? endpoint - 5 : marker }}
                />
            </svg>
            <p className="text-sm text-muted-foreground mb-3">
                Check the studio and class again in the database query. Test that a caller from
                another studio receives no names.
            </p>
            <p className="min-h-24" aria-live="polite">
                <strong>{pass === 3 ? "Allow. " : "Deny. "}</strong>
                {attempts[pass]?.[1]}
            </p>
        </div>
    )
}
