"use client"

import { useEffect } from "react"

type ErrorProps = {
    error: Error
    reset: () => void
}

export default function ErrorBoundary({ error, reset }: ErrorProps) {
    useEffect(() => {
        console.error(error)
    }, [error])

    return (
        <div className="mx-auto my-10 flex min-h-screen max-w-3xl flex-col gap-4 p-6 pt-offset">
            <div className="flex items-center gap-2 text-destructive">
                <span aria-hidden="true" className="text-xl">
                    ●
                </span>
                <span className="font-mono font-semibold">{error.name}</span>
            </div>

            <p className="font-mono text-sm">{error.message}</p>

            {error.stack && (
                <pre
                    // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable region must be keyboard-focusable (axe scrollable-region-focusable)
                    tabIndex={0}
                    className="overflow-x-auto whitespace-pre-wrap rounded-lg border bg-card p-4 font-mono text-xs text-card-foreground"
                >
                    {error.stack}
                </pre>
            )}

            <button
                type="button"
                onClick={reset}
                className="cursor-pointer self-start border bg-foreground px-4 py-2 text-sm text-background transition-opacity hover:opacity-90"
            >
                Retry
            </button>
        </div>
    )
}
