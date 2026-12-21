"use client"

import { useState } from "react"

type UseCopyOptions = {
    onSuccess?: () => void
    onError?: (error: Error) => void
    resetAfterMs?: number
}

export function useCopy(options?: UseCopyOptions) {
    const [copied, setCopied] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const copy = async (text: string) => {
        if (copied) return

        try {
            await navigator.clipboard.writeText(text)
            setError(null)
            setCopied(true)
            options?.onSuccess?.()
            if (options?.resetAfterMs) {
                setTimeout(() => setCopied(false), options.resetAfterMs)
            }
        } catch (cause) {
            const message = cause instanceof Error ? cause.message : "Could not copy"
            setError(message)
            options?.onError?.(cause as Error)
            if (options?.resetAfterMs) {
                setTimeout(() => setError(null), options.resetAfterMs)
            }
        }
    }

    return { copied, error, copy }
}
