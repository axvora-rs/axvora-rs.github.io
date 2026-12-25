"use client"

import { motion } from "motion/react"
import type { CapabilityInput } from "@/config/capabilities"
import { Link } from "@/i18n/navigation"

export type Wiring = Record<string, { name: string; dependencies: string[] }[]>

const responsibilities: Record<string, string> = {
    http: "Decide which fields each caller may see and validate incoming requests.",
    data: "Define transaction boundaries and test simultaneous writes.",
    identity: "Set access rules and enforce tenant isolation on every query.",
    messaging: "Define retry limits and handle duplicate deliveries.",
    storage: "Restrict object access and choose retention limits.",
    ai: "Authorize tool calls and check outputs before using them.",
    enterprise: "Define approval thresholds and who can approve each request.",
    runtime: "Choose recovery policies and monitor failed calls.",
    crypto: "Choose key storage and rotation policies.",
}

const evidence: Record<string, string> = {
    http: "Host startup and rollback have test coverage. Verify your response contract separately.",
    data: "PostgreSQL relational tests ran against a disposable database. MySQL has compile coverage.",
    identity:
        "Integration tests exercise cross-tenant denial. You must still enforce scope on every query.",
    messaging: "SQLite queue behavior was verified. Redis runtime behavior remains unverified.",
    storage: "Filesystem tests ran locally. S3 and Azure coverage uses mocks.",
    ai: "Local feature tests only. Evaluate live model output and enforce tool permissions yourself.",
    runtime:
        "Hybrid examples cover authentication failure and recovery. You choose the retry policy.",
    crypto: "Verification varies by primitive. You own key policy and rotation.",
}

export default function Circuit({
    modules,
    wiring,
    active,
    choose,
}: {
    modules: CapabilityInput[]
    wiring: Wiring
    active: number
    choose: (index: number) => void
}) {
    const item = modules[active]
    if (!item) return null
    const crates = wiring[item.id] ?? []
    return (
        <div className="min-w-0">
            <h4 className="font-medium">Inspect a capability</h4>
            <div className="relative my-5 pl-10">
                <svg
                    aria-hidden="true"
                    width="40"
                    height={modules.length * 52}
                    className="absolute top-0 left-0 text-signal"
                >
                    {modules.map((m, i) => (
                        <path
                            key={m.id}
                            d={`M2 0V${i * 52 + 12}q0 14 14 14h22`}
                            stroke="currentColor"
                            fill="none"
                            opacity=".35"
                        />
                    ))}
                    <path
                        className="draw-route"
                        key={item.id}
                        pathLength="1"
                        d={`M2 0V${active * 52 + 12}q0 14 14 14h22`}
                        stroke="currentColor"
                        strokeWidth="2"
                        fill="none"
                    />
                </svg>
                {modules.map((m, i) => (
                    <motion.button
                        layout="position"
                        whileHover={{ x: 2 }}
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        className="relative flex h-[52px] w-full cursor-pointer items-center justify-between border-b px-3 text-left text-sm hover:text-signal aria-pressed:text-signal"
                        key={m.id}
                        aria-pressed={i === active}
                        onClick={() => choose(i)}
                    >
                        {i === active && (
                            <motion.span
                                layoutId="active-contract"
                                className="absolute inset-y-3 left-0 w-0.5 bg-signal"
                            />
                        )}
                        {m.name}
                        <span aria-hidden="true">{i === active ? "✓" : "→"}</span>
                    </motion.button>
                ))}
            </div>
            <motion.div layout="position" aria-live="polite" className="text-sm leading-relaxed">
                <p className="mb-2 font-mono text-xs uppercase text-signal">
                    {item.maturity} / contract
                </p>
                <p>{item.summary}</p>
                <p className="mt-3">
                    <strong>Your part. </strong>
                    {responsibilities[item.id]}
                </p>
                <details className="my-3" key={item.id}>
                    <summary className="cursor-pointer underline underline-offset-4">
                        Inspect dependencies and evidence
                    </summary>
                    <p className="my-3">
                        Selected crates → direct AXVORA dependencies in the workspace snapshot,
                        including optional edges
                    </p>
                    {crates.map((c) => (
                        <p key={c.name} className="border-t py-2 font-mono text-xs break-words">
                            {c.name} → {c.dependencies.join(", ") || "none listed"}
                        </p>
                    ))}
                    <p className="my-3">
                        {evidence[item.id] ??
                            "Check the specific service and provider before choosing it. This example establishes no live coverage."}
                    </p>
                    <Link className="underline" href="/docs/reference/status-and-maturity">
                        Read the maturity ledger
                    </Link>
                </details>
            </motion.div>
        </div>
    )
}
