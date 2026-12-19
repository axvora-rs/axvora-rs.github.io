"use client"

import type { LenisOptions } from "lenis"
import { type LenisRef, ReactLenis } from "lenis/react"
import { cancelFrame, type FrameData, frame } from "motion"
import { useReducedMotion } from "motion/react"
import { type ReactNode, useEffect, useRef } from "react"

type SmoothScrollProps = {
    children: ReactNode
    options?: LenisOptions
}

/*
 * Motion is the clock: scroll and animations run on a single loop so they
 * stay in sync instead of each driving its own rAF.
 */
export default function SmoothScroll({ children, options }: SmoothScrollProps) {
    const lenisRef = useRef<LenisRef>(null)
    const reduceMotion = useReducedMotion()

    useEffect(() => {
        function update(data: FrameData) {
            lenisRef.current?.lenis?.raf(data.timestamp)
        }
        frame.update(update, true)
        return () => cancelFrame(update)
    }, [])

    return (
        <ReactLenis
            root
            ref={lenisRef}
            options={{
                syncTouch: true,
                ...options,
                smoothWheel: !reduceMotion,
                autoRaf: false,
            }}
        >
            {children}
        </ReactLenis>
    )
}
