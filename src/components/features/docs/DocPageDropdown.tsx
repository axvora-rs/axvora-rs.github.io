"use client"

import { Check, Copy, Ellipsis, FileText } from "lucide-react"
import { useTranslations } from "next-intl"
import { useEffect, useRef } from "react"
import { useCopy } from "@/hooks/use-copy"

const DROPDOWN_ACTIONS = [
    { key: "copy-page", icon: Copy, action: "copy" },
    { key: "view-as-markdown", icon: FileText, action: "view" },
] as const

type DocPageDropdownProps = {
    rawMarkdown: string
}

export default function DocPageDropdown({ rawMarkdown }: DocPageDropdownProps) {
    const tDropdown = useTranslations("docs.page-dropdown")
    const { copied, copy } = useCopy({ resetAfterMs: 2000 })
    const detailsRef = useRef<HTMLDetailsElement>(null)

    useEffect(() => {
        const close = (event: Event) => {
            const details = detailsRef.current
            if (!details?.open) return
            if (event instanceof KeyboardEvent) {
                if (event.key === "Escape") details.open = false
                return
            }
            if (!details.contains(event.target as Node)) details.open = false
        }

        document.addEventListener("pointerdown", close)
        document.addEventListener("keydown", close)
        return () => {
            document.removeEventListener("pointerdown", close)
            document.removeEventListener("keydown", close)
        }
    }, [])

    const close = () => {
        if (detailsRef.current) detailsRef.current.open = false
    }

    const actionsMap = {
        copy: () => {
            void copy(rawMarkdown)
            close()
        },
        view: () => {
            const blob = new Blob([rawMarkdown], { type: "text/plain" })
            const url = URL.createObjectURL(blob)
            window.open(url, "_blank")
            close()
        },
    }

    return (
        <div className="flex items-center isolate max-lg:hidden">
            <details ref={detailsRef} className="group relative">
                <summary
                    aria-label="Page menu"
                    className="flex size-9 cursor-pointer list-none items-center justify-center border bg-background shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground [&::-webkit-details-marker]:hidden"
                >
                    {copied ? <Check className="size-4" /> : <Ellipsis className="size-4" />}
                </summary>

                <div className="a-pop-in absolute top-full right-0 z-10 mt-1 min-w-70 border bg-card p-2 text-card-foreground shadow-sm">
                    {DROPDOWN_ACTIONS.map(({ key, icon: Icon, action }) => (
                        <button
                            key={key}
                            type="button"
                            onClick={actionsMap[action]}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-xl p-2 text-left text-sm select-none hover:bg-accent focus:bg-accent focus:outline-none"
                        >
                            <span className="rounded-md border bg-background p-2">
                                <Icon className="size-4 text-foreground" />
                            </span>

                            <span>
                                <span className="font-medium">{tDropdown(key)}</span>
                                <span className="block text-xs text-muted-foreground">
                                    {tDropdown(`${key}-description`)}
                                </span>
                            </span>
                        </button>
                    ))}
                </div>
            </details>
        </div>
    )
}
