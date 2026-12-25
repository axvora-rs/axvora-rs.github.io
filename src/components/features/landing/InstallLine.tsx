"use client"

import { Check, Copy } from "lucide-react"
import { useCopy } from "@/hooks/use-copy"
import { FRAMEWORK_VERSION } from "@/lib/versions"

const COMMAND = `axvora = "${FRAMEWORK_VERSION}"`

/** Copyable dependency line; the only interactive part of the hero. */
export default function InstallLine() {
    const { copied, copy } = useCopy({ resetAfterMs: 1800 })

    return (
        <div className="group mt-8 inline-flex max-w-full flex-wrap items-stretch border bg-card/80 font-mono text-xs backdrop-blur-sm">
            <span className="hidden items-center border-r px-2.5 text-muted-foreground sm:flex">
                Cargo.toml
            </span>
            <code className="min-w-0 break-words px-3 py-2.5 text-foreground/90">{COMMAND}</code>
            <button
                type="button"
                onClick={() => copy(COMMAND)}
                aria-label={copied ? "Copied dependency line" : "Copy dependency line"}
                className="flex w-10 cursor-pointer items-center justify-center border-l text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
            >
                {copied ? (
                    <Check
                        aria-hidden="true"
                        className="size-3.5 text-signal motion-safe:animate-in motion-safe:zoom-in"
                    />
                ) : (
                    <Copy aria-hidden="true" className="size-3.5" />
                )}
            </button>
        </div>
    )
}
