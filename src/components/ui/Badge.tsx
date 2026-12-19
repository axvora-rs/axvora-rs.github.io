import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
    "inline-flex w-fit shrink-0 items-center justify-center gap-1 border px-2 py-0.5 font-mono text-[10px] whitespace-nowrap transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 [&>svg]:pointer-events-none [&>svg]:size-3",
    {
        variants: {
            variant: {
                default: "border-foreground bg-foreground text-background",
                secondary: "border-border bg-secondary text-secondary-foreground",
                destructive: "border-destructive/30 bg-destructive/10 text-destructive",
                neutral: "border-border bg-muted/50 text-muted-foreground",
                outline: "border-border text-foreground",
                ghost: "border-transparent text-muted-foreground hover:bg-muted",
                link: "border-transparent text-foreground underline underline-offset-4",
            },
        },
        defaultVariants: {
            variant: "outline",
        },
    },
)

type BadgeProps = ComponentProps<"span"> & VariantProps<typeof badgeVariants>

export function Badge({ className, variant, ...props }: BadgeProps) {
    return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}

export default Badge
