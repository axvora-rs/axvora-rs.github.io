import { X } from "lucide-react"
import Brand from "@/components/common/Brand"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarRail,
    SidebarTrigger,
} from "@/components/ui/Sidebar"
import { BRAND } from "@/lib/constants"
import { DOCS_VERSION } from "@/lib/versions"
import type { DocTree } from "@/types/docs"
import SideBarContent, { type SideBarTool } from "./SideBarContent"

type DocSidebarProps = {
    sections: DocTree[]
    year: number
    tools?: SideBarTool[]
    renderBadge?: (node: DocTree) => React.ReactNode
}

export default function SideBar({ sections, year, tools, renderBadge }: DocSidebarProps) {
    return (
        <Sidebar collapsible="icon" role="navigation" aria-label="Documentation">
            <SidebarHeader className="h-under-nav-h justify-center border-b px-3">
                <div className="flex items-center justify-between gap-2 group-data-[collapsible=icon]:justify-center">
                    <Brand className="md:hidden" />

                    <span className="flex min-w-0 items-center gap-2 max-md:hidden group-data-[collapsible=icon]:hidden">
                        <span className="truncate font-medium">Docs</span>
                        <span className="text-muted-foreground border px-1.5 py-0.5 font-mono text-[10px]">
                            {DOCS_VERSION}
                        </span>
                    </span>

                    <SidebarTrigger className="hidden md:inline-flex" title="Toggle sidebar (⌘B)" />

                    <SidebarTrigger className="md:hidden" aria-label="Close sidebar">
                        <X className="size-5" strokeWidth={1.5} />
                    </SidebarTrigger>
                </div>
            </SidebarHeader>

            <SidebarContent>
                <SideBarContent sections={sections} tools={tools} renderBadge={renderBadge} />
            </SidebarContent>

            <SidebarFooter className="border-t p-0">
                <div className="text-muted-foreground flex h-10 items-center justify-center gap-1.5 px-3 font-mono text-xs">
                    <span className="truncate group-data-[collapsible=icon]:hidden">
                        {BRAND} {DOCS_VERSION}
                    </span>
                    <span className="group-data-[collapsible=icon]:hidden">·</span>
                    <span className="group-data-[collapsible=icon]:hidden">&copy;{year}</span>
                    <span className="hidden size-1.5 rounded-full bg-current opacity-60 group-data-[collapsible=icon]:block" />
                </div>
            </SidebarFooter>

            <SidebarRail />
        </Sidebar>
    )
}
