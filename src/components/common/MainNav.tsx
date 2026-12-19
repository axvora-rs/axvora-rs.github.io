"use client"

import { ArrowUpRight, Menu } from "lucide-react"
import { motion, useScroll, useSpring } from "motion/react"
import { useTranslations } from "next-intl"
import Brand from "@/components/common/Brand"
import CommandMenu from "@/components/common/CommandMenu"
import ThemeToggle from "@/components/common/ThemeToggle"
import Button from "@/components/ui/Button"
import { Link, usePathname } from "@/i18n/navigation"
import { REPO_URL, VERSION } from "@/lib/constants"
import { useGlobalStore } from "@/lib/store"
import { cn } from "@/lib/utils"

const NAV_LINKS = [{ href: "/docs", labelKey: "docs" }] as const

type MainNavProps = {
    className?: string
    showMenu?: boolean
    anchors?: { href: string; label: string }[]
}

export default function MainNav({ className, showMenu = false, anchors = [] }: MainNavProps) {
    const toggleSheetSidebar = useGlobalStore((state) => state.toggleSheetSidebar)
    const tCommon = useTranslations("common")
    const pathname = usePathname()
    const { scrollYProgress } = useScroll()
    const progress = useSpring(scrollYProgress, {
        stiffness: 240,
        damping: 40,
        mass: 0.2,
    })

    return (
        <header className="sticky top-0 left-0 z-20 w-full border-b bg-background/88 backdrop-blur-md supports-[backdrop-filter]:bg-background/78">
            <motion.span
                aria-hidden="true"
                style={{ scaleX: progress }}
                className="absolute bottom-0 left-0 h-px w-full origin-left bg-signal"
            />
            <div
                className={cn(
                    "mx-auto flex h-nav-h w-full items-center justify-between gap-4",
                    "max-w-[calc(var(--spacing-landing-w)+var(--spacing-shell-x)*2)] px-shell-x",
                    className,
                )}
            >
                <div className="flex min-w-0 items-center gap-5 lg:gap-7">
                    {showMenu && (
                        <Button
                            onClick={toggleSheetSidebar}
                            className="lg:hidden"
                            size="icon"
                            variant="ghost"
                            aria-label="Open sidebar"
                        >
                            <Menu aria-hidden="true" className="size-5" />
                        </Button>
                    )}

                    <Link href="/" className="shrink-0" aria-label="Axvora home">
                        <Brand />
                    </Link>

                    <nav
                        aria-label="Main"
                        className="hidden items-center gap-5 text-[13px] text-muted-foreground lg:flex"
                    >
                        {NAV_LINKS.map(({ href, labelKey }) => (
                            <Link
                                key={href}
                                href={href}
                                className={cn("transition-colors hover:text-foreground", {
                                    "text-foreground": pathname.includes(href),
                                })}
                            >
                                {tCommon(labelKey)}
                            </Link>
                        ))}

                        {anchors.map((anchor) => (
                            <a
                                key={anchor.href}
                                href={anchor.href}
                                className="transition-colors hover:text-foreground"
                            >
                                {anchor.label}
                            </a>
                        ))}
                    </nav>

                    {anchors.length > 0 && (
                        <Link
                            href="/docs"
                            className="text-sm text-muted-foreground transition-colors hover:text-foreground lg:hidden"
                        >
                            {tCommon("docs")}
                        </Link>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <div className="hidden items-center gap-2 border-r pr-3 mr-1 lg:flex">
                        <span className="mono-label !text-[10px]">pre-1.0</span>
                        <span className="border bg-muted/40 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                            v{VERSION}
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
