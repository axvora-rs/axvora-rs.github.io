"use client"

import { useEffect, useState } from "react"

const QUERY = "(prefers-reduced-motion: reduce)"

/**
 * Tracks the user's reduced-motion preference. The first render is always
 * `false` so server markup and the hydrated client agree; the real value is
 * applied after mount.
 */
export function useReducedMotion(): boolean {
    const [reduced, setReduced] = useState(false)

    useEffect(() => {
        const media = window.matchMedia(QUERY)
        const update = () => setReduced(media.matches)

        update()
        media.addEventListener("change", update)
        return () => media.removeEventListener("change", update)
    }, [])

    return reduced
}
