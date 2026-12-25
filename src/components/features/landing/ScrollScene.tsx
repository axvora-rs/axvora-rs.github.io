"use client"

import {
    type MotionValue,
    motion,
    useReducedMotion,
    useScroll,
    useSpring,
    useTransform,
} from "motion/react"
import { type ReactNode, useRef, useSyncExternalStore } from "react"
import { motionTokens } from "@/components/arc/motion-tokens"
import { smoothScrollSpring } from "@/lib/motion-presets"

export { interactiveSpring } from "@/lib/motion-presets"

const { duration, ease, spring } = motionTokens

export const controlFeedback = {
    whileHover: { y: -1 },
    whileTap: { scale: 0.98, transition: { duration: duration.instant, ease: ease.enter } },
    transition: { duration: duration.fast, ease: ease.enter },
} as const

export const sharedIndicator = spring.morph
export const routeTransition = { duration: duration.considered, ease: ease.inOut } as const

/** Smoothed progress for decorative secondary motion only; precise synchronized scenes use the raw value. */
export function useSmoothProgress(progress: MotionValue<number>) {
    return useSpring(progress, smoothScrollSpring)
}

type ScrollSceneProps = {
    children: (ctx: { progress: MotionValue<number>; reduced: boolean | null }) => ReactNode
    className?: string
    stageClassName?: string
    /** Tall scroll runway; collapsed on small screens / reduced motion via CSS. */
    minHeightClassName?: string
}

/** Sticky stage inside a tall section; progress is local to the section. */
export default function ScrollScene({
    children,
    className = "scroll-scene",
    stageClassName = "scroll-stage",
    minHeightClassName,
}: ScrollSceneProps) {
    const ref = useRef<HTMLElement>(null)
    const reduced = useReducedMotion()
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start start", "end end"],
    })
    return (
        <section ref={ref} className={[className, minHeightClassName].filter(Boolean).join(" ")}>
            <div className={stageClassName}>{children({ progress: scrollYProgress, reduced })}</div>
        </section>
    )
}

export function useScenePerspective(progress: MotionValue<number>, reduced: boolean | null) {
    const scale = useTransform(progress, [0, 0.3, 0.75, 1], [1, 0.88, 0.88, 1])
    const rotateX = useTransform(progress, [0, 0.35, 0.75, 1], [0, 28, 28, 0])
    const rotateZ = useTransform(progress, [0, 0.35, 0.75, 1], [0, -8, -8, 0])
    return {
        scale: reduced ? 1 : scale,
        rotateX: reduced ? 0 : rotateX,
        rotateZ: reduced ? 0 : rotateZ,
    }
}

export { motion, useReducedMotion, useScroll, useSpring, useTransform }

const stageQuery = "(min-width: 1024px) and (min-height: 760px) and (prefers-reduced-motion: no-preference)"

function subscribeStage(update: () => void) {
    const query = window.matchMedia(stageQuery)
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
}

export function useStaticStage() {
    return useSyncExternalStore(subscribeStage, () => !window.matchMedia(stageQuery).matches, () => true)
}
