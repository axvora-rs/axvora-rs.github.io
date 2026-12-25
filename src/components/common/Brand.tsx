import { BRAND } from "@/config/site"
import { cn } from "@/lib/utils"
import Logo from "./Logo"

type BrandProps = {
    slot?: React.ReactNode
    className?: string
    version?: string
}

export default function Brand({ className, version }: BrandProps) {
    return (
        <span className={cn("flex w-fit items-center gap-x-2", className)}>
            <Logo className="text-signal" />

            <p className="font-display text-lg font-bold whitespace-nowrap uppercase tracking-brand-token">
                {BRAND}
                <sup className="text-[0.5em]">&reg;</sup>
            </p>

            {version ? (
                <span className="text-muted-foreground font-mono text-xs">({version})</span>
            ) : null}
        </span>
    )
}
