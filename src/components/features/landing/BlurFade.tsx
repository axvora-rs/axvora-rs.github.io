"use client"

import { motion } from "motion/react"
import type { ReactNode } from "react"

type BlurFadeProps = {
    children: ReactNode
    className?: string
    delay?: number
    duration?: number
}

/**
 * Adapted from Magic UI's BlurFade. A short, coordinated entrance used only
 * where new content appears; reduced motion renders the final state directly.
 */
export default function BlurFade({
    children,
    className,
    delay = 0,
    duration = 0.55,
}: BlurFadeProps) {
    return (
        <motion.div
            className={className}
            initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: true, margin: "-12%" }}
            transition={{ duration, delay, ease: [0.16, 1, 0.3, 1] }}
        >
            {children}
        </motion.div>
    )
}
