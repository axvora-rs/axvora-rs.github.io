import { Badge } from "@/components/ui/Badge"
import { getDocStatus } from "@/lib/utils"

type DocStatusBadgeProps = {
    createdAt?: string
}

/** Server-rendered so the relative "new" status cannot drift between server and client. */
export default function DocStatusBadge({ createdAt }: DocStatusBadgeProps) {
    const label = getDocStatus(createdAt)

    if (!label) return null

    return (
        <Badge variant="neutral" aria-label={`Document status: ${label}`}>
            {label}
        </Badge>
    )
}
