"use client"

import { type RefObject, useEffect, useState } from "react"

type InViewOptions = {
    once?: boolean
    margin?: string
}

/** Minimal IntersectionObserver hook used to defer reveal animations. */
export function useInView(
    ref: RefObject<Element | null>,
    { once = true, margin = "0px" }: InViewOptions = {},
): boolean {
    const [inView, setInView] = useState(false)

    useEffect(() => {
        const node = ref.current
        if (!node) return

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry) return
                if (entry.isIntersecting) {
                    setInView(true)
                    if (once) observer.disconnect()
                } else if (!once) {
                    setInView(false)
                }
            },
            { rootMargin: margin },
        )

        observer.observe(node)
        return () => observer.disconnect()
    }, [ref, once, margin])

    return inView
}
