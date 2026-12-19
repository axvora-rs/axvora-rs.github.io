import { cn } from "@/lib/utils"

export default function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
    return <div {...props} className={cn("animate-pulse rounded-md bg-muted/70", className)} />
}
