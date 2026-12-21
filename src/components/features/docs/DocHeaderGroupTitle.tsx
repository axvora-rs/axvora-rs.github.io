import { Badge } from "@/components/ui/Badge"
import { cn } from "@/lib/utils"
import type { DocMeta } from "@/types/docs"
import DocStatusBadge from "./DocStatusBadge"

type DocHeaderGroupTitleProps = {
    meta: DocMeta
    className?: string
    showMetaTags?: boolean
}

export default function DocHeaderGroupTitle({
    meta,
    showMetaTags = false,
    className,
}: DocHeaderGroupTitleProps) {
    return (
        <div className={cn("not-prose items-start flex flex-col w-full mb-10", className)}>
            <div className="mb-1 flex min-w-0 flex-wrap items-center gap-3">
                <h1 className="min-w-0 font-semibold text-4xl tracking-tight [overflow-wrap:anywhere]">
                    {meta.title}
                </h1>
                {meta.createdAt ? <DocStatusBadge createdAt={meta.createdAt} /> : null}
            </div>
            <p className="text-lg text-muted-foreground">{meta.description}</p>

            {showMetaTags && (
                <div className="flex flex-wrap gap-1 mt-3">
                    {meta.tags?.map((tag) => (
                        <Badge key={tag} title={tag} variant="neutral" />
                    ))}
                </div>
            )}
        </div>
    )
}
