"use client"

import { type ComponentPropsWithoutRef, useEffect, useRef, useState } from "react"
import { useInView } from "@/hooks/use-in-view"
import { useReducedMotion } from "@/hooks/use-reduced-motion"
import { cn } from "@/lib/utils"

interface NumberTickerProps extends ComponentPropsWithoutRef<"span"> {
    value: number
    startValue?: number
    direction?: "up" | "down"
    delay?: number
    decimalPlaces?: number
}

const DURATION_MS = 900

function formatNumber(value: number, decimalPlaces: number) {
    return Intl.NumberFormat("en-US", {
        minimumFractionDigits: decimalPlaces,
        maximumFractionDigits: decimalPlaces,
    }).format(Number(value.toFixed(decimalPlaces)))
}

/**
 * Counts up to `value` once it scrolls into view. The server renders the final
 * value, so screenshots, no-JS and reduced-motion users never see a zero.
 */
export function NumberTicker({
    value,
    startValue = 0,
    direction = "up",
    delay = 0,
    className,
    decimalPlaces = 0,
    ...props
}: NumberTickerProps) {
    const ref = useRef<HTMLSpanElement>(null)
    const inView = useInView(ref)
    const reduced = useReducedMotion()
    const [display, setDisplay] = useState(() => formatNumber(value, decimalPlaces))
    const started = useRef(false)

    useEffect(() => {
        if (!inView || reduced || started.current) return
        started.current = true

        const from = direction === "down" ? value : startValue
        const to = direction === "down" ? startValue : value
        let frame = 0
        let timer: ReturnType<typeof setTimeout> | null = null

        const tick = (now: number) => {
            const progress = Math.min((now - startedAt) / DURATION_MS, 1)
            const eased = 1 - (1 - progress) ** 3
            setDisplay(formatNumber(from + (to - from) * eased, decimalPlaces))
            if (progress < 1) frame = requestAnimationFrame(tick)
        }

        let startedAt = 0
        timer = setTimeout(() => {
            startedAt = performance.now()
            frame = requestAnimationFrame(tick)
        }, delay * 1000)

        return () => {
            if (timer !== null) clearTimeout(timer)
            cancelAnimationFrame(frame)
        }
    }, [inView, reduced, value, startValue, direction, delay, decimalPlaces])

    return (
        <span ref={ref} className={cn("inline-block tabular-nums", className)} {...props}>
            {display}
        </span>
    )
}
