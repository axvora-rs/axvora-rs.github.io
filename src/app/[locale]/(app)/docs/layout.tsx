import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { hasLocale } from "next-intl"
import { setRequestLocale } from "next-intl/server"
import MainNav from "@/components/common/MainNav"
import SideBar from "@/components/features/docs/side-bar/SideBar"
import { SidebarProvider } from "@/components/ui/Sidebar"
import { routing } from "@/i18n/routing"
import { getDocsTree } from "@/lib/docs"

export const metadata: Metadata = {
    title: "Documentation",
    description: "Axvora documentation.",
}

type DocsLayoutProps = {
    children: React.ReactNode
    params: Promise<{ locale: string }>
}

export default async function DocsLayout({ children, params }: DocsLayoutProps) {
    const { locale } = await params
    setRequestLocale(locale)

    const sections = getDocsTree(locale)

    if (!hasLocale(routing.locales, locale)) {
        notFound()
    }

    return (
        <SidebarProvider
            className="mx-auto w-full relative flex-col"
            style={{ "--sidebar-offset": "var(--spacing-nav-h)" } as React.CSSProperties}
        >
            <MainNav showMenu />

            <div className="flex min-w-0 flex-1">
                <SideBar sections={sections} year={new Date().getFullYear()} />
                <div className="min-w-0 flex-1">{children}</div>
            </div>
        </SidebarProvider>
    )
}
