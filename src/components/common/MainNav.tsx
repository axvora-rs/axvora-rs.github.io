"use client"

import { ArrowUpRight, Menu } from "lucide-react"
import { animate, scroll } from "motion"
import { useTranslations } from "next-intl"
import { useEffect, useRef, useState } from "react"
import Brand from "@/components/common/Brand"
import CommandMenu from "@/components/common/CommandMenu"
import ThemeToggle from "@/components/common/ThemeToggle"
import Button from "@/components/ui/Button"
import { useSidebar } from "@/components/ui/sidebar-context"
import { REPO_URL } from "@/config/site"
import { Link, usePathname } from "@/i18n/navigation"
import { cn } from "@/lib/utils"
import { FRAMEWORK_VERSION, PUBLISHED_FRAMEWORK_VERSION } from "@/lib/versions"

const NAV_LINKS = [
    { href: "/foundation", labelKey: "foundation" },
    { href: "/docs/guides/ai-builders", labelKey: "builders" },
    { href: "/docs/reference/trust", labelKey: "trust" },
    { href: "/docs", labelKey: "docs" },
] as const

/**
 * Rendered only inside the docs layout, so it can rely on the sidebar provider
 * without pulling the heavy sidebar primitives into every page's bundle.
 */
function DocsMenuTrigger() {
    const { toggleSidebar } = useSidebar()

    return (
        <Button
            className="md:hidden"
            size="icon"
            variant="ghost"
            aria-label="Open sidebar"
            aria-keyshortcuts="Meta+B Control+B"
            data-sidebar="trigger"
            data-slot="sidebar-trigger"
            onClick={(event) => {
                event.currentTarget.focus()
                toggleSidebar()
            }}
        >
            <Menu aria-hidden="true" className="size-5" />
        </Button>
    )
}

type MainNavProps = {
    className?: string
    showMenu?: boolean
    anchors?: { href: string; label: string }[]
}

export default function MainNav({ className, showMenu = false, anchors = [] }: MainNavProps) {
    const tCommon = useTranslations("common")
    const pathname = usePathname()
    const progressRef = useRef<HTMLSpanElement>(null)
    const anchorKey = anchors.map((anchor) => anchor.href).join(" ")
    const [activeAnchor, setActiveAnchor] = useState<string | null>(null)

    useEffect(() => {
        const bar = progressRef.current
        if (!bar) return
        const fill = animate(
            bar,
            { transform: ["scaleX(0)", "scaleX(1)"] },
            { ease: "linear" },
        )
        const detach = scroll(fill)
        return () => {
            detach()
            fill.cancel()
        }
    }, [])

    useEffect(() => {
        const targets = anchorKey
            .split(" ")
            .filter(Boolean)
            .map((href) => document.querySelector<HTMLElement>(href))
            .filter((element): element is HTMLElement => Boolean(element))
        if (!targets.length) return

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
                if (visible) setActiveAnchor(`#${visible.target.id}`)
            },
            { rootMargin: "-20% 0px -60% 0px", threshold: [0, 0.2, 0.5, 1] },
        )
        for (const target of targets) observer.observe(target)
        return () => observer.disconnect()
    }, [anchorKey])

    return (
        <header className="sticky top-0 left-0 z-20 w-full border-b bg-background/88 backdrop-blur-md supports-[backdrop-filter]:bg-background/78">
            <span
                ref={progressRef}
                aria-hidden="true"
                className="absolute bottom-0 left-0 h-px w-full origin-left bg-signal motion-reduce:hidden"
                style={{ transform: "scaleX(0)" }}
            />
            <div
                className={cn(
                    "mx-auto flex h-nav-h w-full flex-wrap items-center justify-between gap-4",
                    "max-w-[calc(var(--spacing-landing-w)+var(--spacing-shell-x)*2)] px-shell-x",
                    className,
                )}
            >
                <div className="flex min-w-0 flex-wrap items-center gap-5 lg:gap-7">
                    {showMenu && <DocsMenuTrigger />}

                    <Link href="/" className="shrink-0" aria-label="Axvora home">
                        <Brand />
                    </Link>

                    <nav
                        aria-label="Main"
                        className="hidden min-w-0 flex-wrap items-center gap-5 gap-y-1 text-nav text-muted-foreground lg:flex"
                    >
                        {NAV_LINKS.map(({ href, labelKey }) => (
                            <Link
                                key={href}
                                href={href}
                                className={cn("transition-colors hover:text-foreground", {
                                    "font-semibold text-signal": pathname === href,
                                })}
                            >
                                {tCommon(labelKey)}
                            </Link>
                        ))}

                        {anchors.map((anchor) => {
                            const active = activeAnchor === anchor.href
                            return (
                                <a
                                    key={anchor.href}
                                    href={anchor.href}
                                    aria-current={active ? "location" : undefined}
                                    className={cn(
                                        "group/anchor flex items-center gap-1.5 transition-colors hover:text-foreground",
                                        active && "text-foreground",
                                    )}
                                >
                                    {anchor.label}
                                    <span
                                        aria-hidden="true"
                                        className={cn(
                                            "size-1 bg-signal transition-opacity duration-300",
                                            active ? "opacity-100" : "opacity-0",
                                        )}
                                    />
                                </a>
                            )
                        })}
                    </nav>

                    {!showMenu && (
                        <details className="lg:hidden">
                            <summary className="cursor-pointer py-2 text-sm">Menu</summary>
                            <nav
                                aria-label="Mobile"
                                className="absolute inset-x-0 top-full grid border-y bg-background px-shell-x py-3 shadow-sm"
                            >
                                {NAV_LINKS.map(({ href, labelKey }) => (
                                    <Link className="py-3" key={href} href={href}>
                                        {tCommon(labelKey)}
                                    </Link>
                                ))}
                                <a className="py-3" href={REPO_URL}>
                                    GitHub
                                </a>
                            </nav>
                        </details>
                    )}
                </div>

                <div className="flex min-w-0 flex-wrap items-center justify-end gap-2">
                    <div className="hidden items-center gap-2 border-r pr-3 mr-1 lg:flex">
                        <span className="mono-label !text-micro">workspace</span>
                        <span
                            title={`Workspace package version ${FRAMEWORK_VERSION}; crates.io publication ${PUBLISHED_FRAMEWORK_VERSION}`}
                            className="border bg-muted/40 px-1.5 py-0.5 font-mono text-micro text-muted-foreground"
                        >
                            v{FRAMEWORK_VERSION}
                        </span>
                    </div>

                    <CommandMenu anchors={anchors} />

                    <a
                        href={REPO_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="GitHub repository, opens in new tab"
                        className="hidden size-9 items-center justify-center border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-muted/40 hover:text-foreground sm:flex"
                    >
                        <ArrowUpRight aria-hidden="true" className="size-4" />
                    </a>

                    <ThemeToggle />

                    <Button size="sm" className="hidden shadow-none sm:inline-flex" asChild>
                        <Link href="/docs/getting-started/installation">
                            Get started
                            <span aria-hidden="true">→</span>
                        </Link>
                    </Button>
                </div>
            </div>
        </header>
    )
}
