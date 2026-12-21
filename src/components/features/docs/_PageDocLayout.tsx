import SideRails from "@/components/common/SideRails"
import { cn } from "@/lib/utils"
import DocFooter from "./DocFooter"

type PageDocLayoutProps = {
    contentSlot: React.ReactNode
    TOCSlot?: React.ReactNode
    topBarSlot?: React.ReactNode
    navigationSlot?: React.ReactNode
    metadataSlot?: React.ReactNode
}

const maxWidth = "max-w-[80rem] mx-auto"
const spacerWidth = "w-[25%]"
const paddingX = "md:px-20 px-5"

const Spacer = () => <span aria-hidden="true" className={cn("max-xl:hidden", spacerWidth)} />

export default function PageDocLayout({
    contentSlot,
    TOCSlot,
    metadataSlot,
    navigationSlot,
    topBarSlot,
}: PageDocLayoutProps) {
    return (
        <SideRails className="flex flex-col min-w-0 w-full">
            <div className="flex top-sticky w-full border-b min-h-under-nav-h py-1 sticky bg-background z-3">
                <div
                    className={cn("w-full flex flex-wrap items-center gap-y-1", maxWidth, paddingX)}
                >
                    <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2">
                        {topBarSlot}

                        <nav
                            aria-label="Page actions"
                            className="flex min-w-0 flex-wrap items-center gap-x-1"
                        >
                            {navigationSlot}
                        </nav>
                    </div>
                    {TOCSlot && <Spacer />}
                </div>
            </div>

            <main id="main-content" className={cn("flex min-h-screen w-full", maxWidth, paddingX)}>
                {contentSlot && (
                    <article className="max-w-[76ch] min-w-0 flex-1 prose relative pb-50 pt-offset">
                        {metadataSlot}
                        {contentSlot}
                    </article>
                )}

                {TOCSlot && (
                    <aside
                        className={cn(
                            "sticky h-fit max-xl:hidden pl-10 pt-offset flex-col justify-between top-sticky-nested",
                            spacerWidth,
                        )}
                    >
                        {TOCSlot}
                    </aside>
                )}
            </main>

            <footer className="w-full border-t h-30 sm:h-nav-h bg-background z-2">
                <DocFooter className={cn("", maxWidth, paddingX)} />
                {TOCSlot && <Spacer />}
            </footer>
        </SideRails>
    )
}
