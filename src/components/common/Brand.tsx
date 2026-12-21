import { BRAND } from "@/lib/constants"
import { cn } from "@/lib/utils"
import Logo from "./Logo"

type BrandProps = {
    slot?: React.ReactNode
    className?: string
    version?: string
}

export default function Brand({ className, version }: BrandProps) {
    return (
        <span className={cn("flex w-fit items-center gap-x-1.5", className)}>
            <Logo />

            <p className="font-display text-xl whitespace-nowrap">
                {BRAND}
                <sup>&reg;</sup>
            </p>

            {version ? (
                <span className="text-muted-foreground font-display text-xl">({version})</span>
            ) : null}
        </span>
    )
}
