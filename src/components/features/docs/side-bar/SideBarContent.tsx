"use client"

import { ChevronDown, FileText, Folder, FolderOpen, Search, X } from "lucide-react"
import type React from "react"
import { useEffect, useMemo, useRef, useState } from "react"
import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarInput,
    SidebarMenu,
    SidebarMenuBadge,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
} from "@/components/ui/Sidebar"
import { useSidebar } from "@/components/ui/sidebar-context"
import { Link, usePathname } from "@/i18n/navigation"
import { getLucideIcon } from "@/lib/lucide-icons"
import { cn, padStartFormat } from "@/lib/utils"
import type { DocTree } from "@/types/docs"
import {
    collectActiveFolders,
    countFiles,
    filterSections,
    filterTools,
    findActiveHref,
    type NavTool,
    normalizeQuery,
} from "./sidebar-nav"

type RenderBadge = (node: DocTree) => React.ReactNode

export type SideBarTool = NavTool & {
    icon?: React.ReactNode
    leftSlot?: React.ReactNode
}

type SideBarContentProps = {
    sections: DocTree[]
    tools?: SideBarTool[] | undefined
    renderBadge?: RenderBadge | undefined
}

type NodeProps = {
    node: DocTree
    pathname: string
    renderBadge: RenderBadge
}

type FolderProps = NodeProps & {
    activeFolders: Set<string>
    forceOpen: boolean
}

function defaultBadge(node: DocTree) {
    if (!node.tag) return null
    return <span className="text-muted-foreground font-mono text-[10px]">{node.tag}</span>
}

function FileNode({ node, pathname, renderBadge }: NodeProps) {
    const Icon = node.icon ? getLucideIcon(node.icon) : FileText
    const active = pathname === node.url
    const badge = renderBadge(node)

    return (
        <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={active} tooltip={node.title}>
                <Link href={node.url} aria-current={active ? "page" : undefined}>
                    <Icon />
                    <span className="group-data-[collapsible=icon]:sr-only">{node.title}</span>
                </Link>
            </SidebarMenuButton>

            {badge ? <SidebarMenuBadge>{badge}</SidebarMenuBadge> : null}
        </SidebarMenuItem>
    )
}

/**
 * Folders own their open state so toggling one only re-renders its subtree.
 * The active route re-opens a folder only when it becomes active, which keeps
 * an intentional user collapse intact while staying on the same route.
 */
function FolderNode({ node, pathname, renderBadge, activeFolders, forceOpen }: FolderProps) {
    const isActive = activeFolders.has(node.url)
    const [open, setOpen] = useState(true)
    const wasActive = useRef(isActive)

    useEffect(() => {
        if (isActive && !wasActive.current) setOpen(true)
        wasActive.current = isActive
    }, [isActive])

    const expanded = forceOpen || open
    const FolderIcon = expanded ? FolderOpen : Folder
    const submenuId = `sidebar-submenu-${node.url.replaceAll("/", "-")}`

    return (
        <SidebarMenuItem>
            <SidebarMenuButton
                type="button"
                onClick={() => {
                    if (!forceOpen) setOpen((value) => !value)
                }}
                aria-expanded={expanded}
                aria-controls={submenuId}
                tooltip={node.category ?? node.title}
            >
                <FolderIcon />
                <span className="min-w-0 truncate group-data-[collapsible=icon]:sr-only">
                    {node.category ?? node.title}
                </span>
                {!forceOpen && (
                    <ChevronDown
                        className={cn(
                            "ml-auto size-4 shrink-0 transition-transform duration-150 ease-expo-out motion-reduce:transition-none group-data-[collapsible=icon]:hidden",
                            !expanded && "-rotate-90",
                        )}
                    />
                )}
            </SidebarMenuButton>

            {expanded && (
                <SidebarMenuSub
                    id={submenuId}
                    className="animate-in fade-in-0 slide-in-from-top-1 motion-reduce:animate-none"
                >
                    {node.children.map((child) => (
                        <NavNode
                            key={child.url}
                            node={child}
                            pathname={pathname}
                            renderBadge={renderBadge}
                            activeFolders={activeFolders}
                            forceOpen={forceOpen}
                        />
                    ))}
                </SidebarMenuSub>
            )}
        </SidebarMenuItem>
    )
}

function NavNode(props: FolderProps) {
    return props.node.type === "file" ? <FileNode {...props} /> : <FolderNode {...props} />
}

export default function SideBarContent({
    sections,
    tools = [],
    renderBadge = defaultBadge,
}: SideBarContentProps) {
    const pathname = usePathname()
    const { setOpenMobile } = useSidebar()
    const [query, setQuery] = useState("")
    const previousPathname = useRef(pathname)

    useEffect(() => {
        // Close the mobile sheet only on an actual route change, not on mount.
        if (previousPathname.current === pathname) return
        previousPathname.current = pathname
        setOpenMobile(false)
    }, [pathname, setOpenMobile])

    const searching = normalizeQuery(query).length > 0
    const activeHref = findActiveHref(pathname, tools)

    const orderedSections = useMemo(
        () =>
            sections
                .filter((section) => (section.display ?? "flat") !== "folder")
                .sort((a, b) => a.order - b.order),
        [sections],
    )

    const activeFolders = useMemo(
        () => collectActiveFolders(sections, pathname),
        [sections, pathname],
    )

    const visibleSections = useMemo(
        () => filterSections(orderedSections, query),
        [orderedSections, query],
    )

    const visibleTools = useMemo(() => filterTools(tools, query), [tools, query])

    const hasResults = visibleTools.length > 0 || visibleSections.length > 0

    return (
        <>
            <div className="bg-sidebar sticky top-0 z-10 px-2 pt-2 pb-1 group-data-[collapsible=icon]:hidden">
                <div className="relative">
                    <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
                    <SidebarInput
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search docs…"
                        aria-label="Search documentation"
                        className="pr-8 pl-8"
                    />
                    {query && (
                        <button
                            type="button"
                            onClick={() => setQuery("")}
                            aria-label="Clear search"
                            className="text-muted-foreground hover:text-foreground absolute top-1/2 right-1 flex size-6 -translate-y-1/2 items-center justify-center rounded-sm"
                        >
                            <X className="size-3.5" />
                        </button>
                    )}
                </div>
            </div>

            {visibleTools.length > 0 && (
                <SidebarGroup>
                    <SidebarGroupLabel>Tools</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {visibleTools.map(({ href, label, icon, leftSlot }) => (
                                <SidebarMenuItem key={href}>
                                    <SidebarMenuButton
                                        asChild
                                        isActive={href === activeHref}
                                        tooltip={label}
                                    >
                                        <Link href={href}>
                                            {icon ?? leftSlot}
                                            <span className="group-data-[collapsible=icon]:sr-only">
                                                {label}
                                            </span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            )}

            {visibleSections.map((section) => {
                const display = section.display ?? "flat"
                const subFolders =
                    display === "group"
                        ? section.children.filter(({ type }) => type === "folder")
                        : []

                return (
                    <SidebarGroup key={section.url}>
                        <SidebarGroupLabel>
                            {display === "group"
                                ? `${section.title} (${padStartFormat(countFiles(subFolders))})`
                                : section.title}
                        </SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {(display === "group" ? subFolders : section.children).map(
                                    (child) => (
                                        <NavNode
                                            key={child.url}
                                            node={child}
                                            pathname={pathname}
                                            renderBadge={renderBadge}
                                            activeFolders={activeFolders}
                                            forceOpen={searching}
                                        />
                                    ),
                                )}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                )
            })}

            {searching && !hasResults && (
                <p className="text-muted-foreground px-4 py-8 text-sm">
                    No results for “{query.trim()}”.
                </p>
            )}
        </>
    )
}
