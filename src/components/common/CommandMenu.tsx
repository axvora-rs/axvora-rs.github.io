"use client"

import {
    ArrowUpRight,
    BookOpen,
    Boxes,
    Command as CommandIcon,
    FileCode2,
    Gauge,
    Home,
    Layers3,
    ListChecks,
    Search,
} from "lucide-react"
import dynamic from "next/dynamic"
import { useEffect, useMemo, useRef, useState } from "react"
import type { CommandItem } from "@/components/arc/command-palette/command-palette"
import { REPO_URL } from "@/config/site"
import { useReducedMotion } from "@/hooks/use-reduced-motion"
import { useRouter } from "@/i18n/navigation"

// The palette is only needed after the user opens the dialog, so its code
// (and the animation/runtime it brings) stays out of the initial bundle.
const CommandPalette = dynamic(
    () =>
        import("@/components/arc/command-palette/command-palette").then(
            (module) => module.CommandPalette,
        ),
    { ssr: false },
)

type CommandMenuProps = {
    anchors: { href: string; label: string }[]
}

type SiteCommandItem = CommandItem & { href?: string; external?: boolean }

export default function CommandMenu({ anchors }: CommandMenuProps) {
    const [open, setOpen] = useState(false)
    const router = useRouter()
    const reduced = useReducedMotion()
    const dialogRef = useRef<HTMLDialogElement>(null)

    useEffect(() => {
        const dialog = dialogRef.current
        if (!dialog) return
        if (open && !dialog.open) dialog.showModal()
        if (!open && dialog.open) dialog.close()
    }, [open])

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
                event.preventDefault()
                setOpen(true)
            }
        }
        document.addEventListener("keydown", onKeyDown)
        return () => document.removeEventListener("keydown", onKeyDown)
    }, [])

    const items = useMemo<SiteCommandItem[]>(() => {
        const pageItems: SiteCommandItem[] = anchors.map((anchor) => ({
            id: `page-${anchor.href}`,
            label: anchor.label,
            description: "Jump to this section",
            group: "On this page",
            keywords: [anchor.label, "section", "jump"],
            icon: <Layers3 className="size-4" aria-hidden="true" />,
            href: anchor.href,
        }))

        return [
            {
                id: "home",
                label: "Home",
                description: "Axvora landing page",
                group: "Navigate",
                keywords: ["start", "landing"],
                icon: <Home className="size-4" aria-hidden="true" />,
                shortcut: "G H",
                href: "/",
            },
            {
                id: "docs",
                label: "Documentation",
                description: "Guides, concepts and reference",
                group: "Navigate",
                keywords: ["manual", "guide", "reference"],
                icon: <BookOpen className="size-4" aria-hidden="true" />,
                href: "/docs",
            },
            {
                id: "install",
                label: "Installation",
                description: "Add the axvora facade to Cargo.toml",
                group: "Navigate",
                keywords: ["cargo", "setup", "start"],
                icon: <FileCode2 className="size-4" aria-hidden="true" />,
                href: "/docs/getting-started/installation",
            },
            {
                id: "foundation",
                label: "Foundation",
                description: "Compose Cargo features",
                group: "Navigate",
                href: "/foundation",
                icon: <BookOpen />,
            },
            {
                id: "builders",
                label: "AI Builders",
                description: "Harness · Codex · OpenCode",
                group: "Navigate",
                href: "/docs/guides/ai-builders",
                keywords: ["harness", "agent"],
                icon: <BookOpen />,
            },
            {
                id: "trust",
                label: "Trust and evidence",
                description: "Publication inventory and security reporting",
                group: "Navigate",
                href: "/docs/reference/trust",
                icon: <Gauge />,
            },
            ...pageItems,
            {
                id: "status",
                label: "Status and maturity",
                description: "Per-capability implementation status",
                group: "Reference",
                keywords: ["pre-1.0", "roadmap", "version"],
                icon: <Gauge className="size-4" aria-hidden="true" />,
                href: "/docs/reference/status-and-maturity",
            },
            {
                id: "capabilities",
                label: "Capability catalog",
                description: "Feature flags, providers and maturity",
                group: "Reference",
                keywords: ["features", "providers", "catalog"],
                icon: <ListChecks className="size-4" aria-hidden="true" />,
                href: "/docs/reference/capability-catalog",
            },
            {
                id: "host",
                label: "Application host",
                description: "Service graph, routing and lifecycle",
                group: "Reference",
                keywords: ["architecture", "services", "lifecycle"],
                icon: <Boxes className="size-4" aria-hidden="true" />,
                href: "/docs/concepts/application-host",
            },
            {
                id: "source",
                label: "GitHub repository",
                description: "Source, issues and releases (opens in a new tab)",
                group: "Resources",
                keywords: ["code", "repo", "github"],
                icon: <ArrowUpRight className="size-4" aria-hidden="true" />,
                shortcut: "G R",
                href: REPO_URL,
                external: true,
            },
        ]
    }, [anchors])

    const select = (item: SiteCommandItem) => {
        setOpen(false)
        const href = item.href
        if (!href) return
        if (item.external) {
            window.open(href, "_blank", "noopener,noreferrer")
            return
        }
        if (href.startsWith("#")) {
            const target = document.querySelector(href)
            target?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" })
            return
        }
        router.push(href)
    }

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                aria-keyshortcuts="Meta+K Control+K"
                className="flex h-9 cursor-pointer items-center gap-2 border border-border bg-muted/30 px-2.5 text-muted-foreground transition-colors hover:border-foreground/30 hover:bg-muted/60 hover:text-foreground max-sm:hidden"
            >
                <Search aria-hidden="true" className="size-3.5" />
                <span className="font-mono text-meta">Search</span>
                <kbd className="flex items-center gap-0.5 border bg-background px-1 py-0.5 font-mono text-micro text-muted-foreground">
                    <CommandIcon aria-hidden="true" className="size-2.5" />
                    <span aria-hidden="true">K</span>
                </kbd>
            </button>

            <dialog
                ref={dialogRef}
                onClose={() => setOpen(false)}
                onClick={(event) => {
                    if (event.target === dialogRef.current) setOpen(false)
                }}
                onKeyDown={(event) => {
                    if (event.key === "Escape") setOpen(false)
                }}
                aria-labelledby="command-menu-title"
                className="fixed top-[12vh] left-1/2 m-0 w-[calc(100%-1.5rem)] max-w-xl -translate-x-1/2 bg-transparent p-0 outline-none backdrop:bg-background/70 backdrop:backdrop-blur-sm"
            >
                <h2 id="command-menu-title" className="sr-only">
                    Command menu
                </h2>
                <p className="sr-only">Search navigation, documentation and repository links.</p>
                {open && (
                    <div data-arc-scope="">
                        <CommandPalette
                            items={items}
                            placeholder="Search docs, sections, commands..."
                            label="Search Axvora"
                            autoFocus
                            onClose={() => setOpen(false)}
                            onSelect={(item) => select(item as CommandItem & { href?: string })}
                        />
                    </div>
                )}
            </dialog>
        </>
    )
}
