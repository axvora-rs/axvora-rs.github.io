"use client"

import { motion, type Variants } from "motion/react"
import { cn } from "@/lib/utils"

const CAPABILITIES = ["data", "identity", "jobs", "storage", "ai", "security"] as const

const container: Variants = {
    hidden: {},
    show: {
        transition: { staggerChildren: 0.07, delayChildren: 0.15 },
    },
}

const node: Variants = {
    hidden: { opacity: 0, y: 8 },
    show: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
    },
}

const connector: Variants = {
    hidden: { scaleY: 0, opacity: 0 },
    show: {
        scaleY: 1,
        opacity: 1,
        transition: { duration: 0.35, ease: "easeOut" },
    },
}

function Connector() {
    return (
        <motion.span
            aria-hidden="true"
            variants={connector}
            className="h-5 w-px origin-top bg-border"
        />
    )
}

function DiagramNode({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <motion.div
            variants={node}
            className={cn("border bg-background px-3 py-2 text-center text-sm", className)}
        >
            {children}
        </motion.div>
    )
}

export default function CompositionDiagram() {
    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            role="img"
            aria-label="Conceptual Axvora architecture: business services compose through the application host into capabilities and providers."
            className="border bg-background"
        >
            <div className="flex h-11 items-center justify-between border-b px-4 font-mono text-xs text-muted-foreground">
                <span>service graph</span>
                <span>embedded</span>
            </div>

            <div className="flex flex-col items-center p-6">
                <DiagramNode className="w-full max-w-60">orders service</DiagramNode>
                <Connector />
                <DiagramNode className="w-full max-w-60 border-foreground">
                    application host
                </DiagramNode>
                <Connector />

                <div className="grid w-full grid-cols-3 gap-2">
                    {CAPABILITIES.map((capability, index) => (
                        <motion.div
                            key={capability}
                            variants={node}
                            style={{ animationDelay: `${index * 0.35}s` }}
                            className="a-cap-pulse border px-2 py-1.5 text-center font-mono text-[11px] text-muted-foreground"
                        >
                            {capability}
                        </motion.div>
                    ))}
                </div>

                <Connector />
                <DiagramNode className="w-full max-w-60 border-dashed font-mono text-xs text-muted-foreground">
                    providers
                </DiagramNode>
            </div>

            <div className="border-t px-4 py-2 font-mono text-[11px] text-muted-foreground">
                one process / many services
            </div>
        </motion.div>
    )
}
