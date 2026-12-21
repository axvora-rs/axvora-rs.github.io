"use client"

import { useEffect, useState } from "react"
import ListItem from "@/components/ui/ListItem"
import type { DocHeading } from "@/types/docs"

type DocTableOfContentProps = {
    headings: DocHeading[]
}

function scrollToHeading(id: string, event: React.MouseEvent<HTMLAnchorElement>) {
    const element = document.getElementById(id)
    if (!element) return
    event.preventDefault()
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    element.scrollIntoView({ behavior: reduced ? "auto" : "smooth" })
}

export default function DocTableOfContent({ headings }: DocTableOfContentProps) {
    const [activeId, setActiveId] = useState<string | null>(headings[0]?.id ?? null)

    useEffect(() => {
        const handleScroll = () => {
            const firstId = headings[0]?.id
            const firstElement = firstId ? document.getElementById(firstId) : null
            const offset = firstElement
                ? Number.parseFloat(getComputedStyle(firstElement).scrollMarginTop)
                : 0
            let currentActiveId: string | null = firstId ?? null

            for (const heading of headings) {
                const element = document.getElementById(heading.id)

                // browsers round pixel values slightly differently, +2 prevents the wrong heading from being selected
                if (element && element.getBoundingClientRect().top <= offset + 2) {
                    currentActiveId = heading.id
                }
            }

            setActiveId(currentActiveId)
        }

        handleScroll()
        window.addEventListener("scroll", handleScroll, { passive: true })
        return () => window.removeEventListener("scroll", handleScroll)
    }, [headings])

    const levelMargin = (level: number) => {
        if (level === 2) return "pl-5"
        if (level === 3) return "pl-7.5"
        if (level === 4) return "pl-10"
        return "0rem"
    }

    return (
        <div className="flex-col justify-between w-full relative">
            <div className="absolute z-10 left-0 bottom-0 w-full h-20 bg-linear-to-t from-background to-transparent pointer-events-none" />

            <div className="overflow-y-auto scrollbar-overlay pb-20">
                {headings.length > 0 && (
                    <ul className="mb-10 relative">
                        {headings.map((heading) => (
                            <ListItem
                                className={levelMargin(heading.level)}
                                key={heading.id}
                                sideLine
                                linkItem={{ href: `#${heading.id}`, label: heading.text }}
                                activeItem={activeId === heading.id}
                                onLinkClick={(event) => scrollToHeading(heading.id, event)}
                            />
                        ))}
                    </ul>
                )}
            </div>
        </div>
    )
}
