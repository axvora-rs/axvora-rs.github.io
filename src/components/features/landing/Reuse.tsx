"use client"

import { motion, type MotionValue, useScroll, useTransform } from "motion/react"
import { useRef } from "react"
import { useStaticStage } from "./ScrollScene"

const products = [
    [
        "Book a seat",
        "M-32-14H32V-4a5 5 0 0 0 0 10v10H-32V6a5 5 0 0 0 0-10ZM14-14v30M-23-4h26M-23 5h16",
    ],
    ["Hold stock", "M-25-10L0-21l25 11v22L0 23l-25-11ZM-25-10L0 1l25-11M0 1v22M-12-16L13-5v10"],
    ["Approve costs", "M-19-22h38v44h-38ZM-10-12h20M-10-5h12M-9 7l6 6L10 1"],
] as const

const contracts = ["Access checks", "Transactions", "Notifications"] as const

function Strip({
    progress,
    row,
    shared,
    still,
}: {
    progress: MotionValue<number>
    row: number
    shared: boolean
    still: boolean
}) {
    const start = 0.1 + row * 0.06
    const reveal = useTransform(progress, [start, start + 0.14], [0.35, 1])
    const offset = useTransform(progress, [start, start + 0.14], [16, 0])
    const gather = useTransform(progress, [start + 0.19, start + 0.37], [180, 0])
    const left = useTransform(gather, (x) => -x)
    const copies = useTransform(progress, [start + 0.19, start + 0.32], [1, 0])
    const extend = useTransform(progress, [start + 0.33, start + 0.48], [0.31, 1])
    const centerScale = still ? 1 : extend

    const sideStyle = (side: -1 | 1) => {
        if (!shared) return { x: side * 180, opacity: 1 }
        if (still) return { x: 0, opacity: 0 }
        return { x: side < 0 ? left : gather, opacity: copies }
    }

    return (
        <g transform={`translate(270 ${165 + row * 56})`}>
            <motion.g style={{ y: still ? 0 : offset, opacity: still ? 1 : reveal }}>
                {([-1, 1] as const).map((side) => (
                    <motion.g key={side} style={sideStyle(side)}>
                        <motion.g style={{ scaleX: 0.31 }}>
                            <path
                                d="M-260-21H260V16L250 23H-260Z"
                                className="fill-card"
                                stroke="currentColor"
                            />
                            <path d="M-260 16H260" stroke="currentColor" opacity=".5" />
                        </motion.g>
                        <text textAnchor="middle" y="4" className="fill-foreground" fontSize="16">
                            {contracts[row]}
                        </text>
                    </motion.g>
                ))}
                <motion.g style={{ x: 0, opacity: 1 }}>
                    <motion.g style={{ scaleX: shared ? centerScale : 0.31 }}>
                        <path
                            d="M-260-21H260V16L250 23H-260Z"
                            className="fill-card"
                            stroke="currentColor"
                        />
                        <path d="M-260 16H260" stroke="currentColor" opacity=".5" />
                    </motion.g>
                    <text textAnchor="middle" y="4" className="fill-foreground" fontSize="16">
                        {contracts[row]}
                    </text>
                </motion.g>
            </motion.g>
        </g>
    )
}

export default function Reuse() {
    const ref = useRef<HTMLDivElement>(null)
    const still = useStaticStage()
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start 90%", "end 14%"] })
    const trace = useTransform(scrollYProgress, [0.46, 0.72], [0, 1])
    const emphasis = useTransform(scrollYProgress, [0.54, 0.72], [0.55, 1])
    return (
        <div ref={ref} className="mt-14">
            <p className="mono-label mb-4 text-muted-foreground">
                Conceptual comparison · Three applications
            </p>
            <div className="grid gap-10 md:grid-cols-2">
                {[false, true].map((shared) => (
                    <figure key={String(shared)} className="border-t pt-5">
                        <figcaption className="font-display text-2xl">
                            {shared
                                ? "Reuse AXVORA building blocks"
                                : "Build the same tools for each app"}
                        </figcaption>
                        <svg
                            viewBox="0 0 540 330"
                            aria-hidden="true"
                            className={shared ? "text-signal" : "text-muted-foreground"}
                        >
                            {products.map(([name, path], i) => (
                                <g key={name} transform={`translate(${90 + i * 180} 54)`}>
                                    <motion.path
                                        d={path}
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        style={{ opacity: still ? 1 : emphasis }}
                                    />
                                    <text
                                        y="50"
                                        textAnchor="middle"
                                        fontSize="18"
                                        className="fill-foreground"
                                    >
                                        {name}
                                    </text>
                                    <motion.path
                                        d="M0 60v30m-5-6 5 6 5-6"
                                        fill="none"
                                        stroke="currentColor"
                                        style={{ pathLength: still ? 1 : trace }}
                                    />
                                </g>
                            ))}
                            {contracts.map((label, row) => (
                                <Strip
                                    key={label}
                                    row={row}
                                    progress={scrollYProgress}
                                    shared={shared}
                                    still={still}
                                />
                            ))}
                        </svg>
                        <p className="max-w-lg leading-relaxed text-muted-foreground">
                            {shared
                                ? "Pick the AXVORA tools each app needs. For example, use the same access checks in all three apps. You decide who can book a seat, reserve stock or approve an expense. Each app keeps its own data."
                                : "Each team writes its own code to check permissions, save changes and send notifications. If all three teams find the same bug, each has to fix it separately."}
                        </p>
                    </figure>
                ))}
            </div>
        </div>
    )
}
