import { CAPABILITY_GROUPS, type Maturity } from "@/config/capabilities"
import { cn } from "@/lib/utils"

const LEVEL: Record<Maturity, number> = {
    implemented: 3,
    partial: 2,
    initial: 1,
    roadmap: 0,
}

const SHORT: Record<Maturity, string> = {
    implemented: "foundation",
    partial: "partial",
    initial: "initial",
    roadmap: "roadmap",
}

function Meter({ maturity }: { maturity: Maturity }) {
    const level = LEVEL[maturity]
    return (
        <span aria-hidden="true" className="flex shrink-0 gap-0.5">
            {[0, 1, 2].map((index) => (
                <span
                    key={index}
                    className={cn(
                        "h-2.5 w-1",
                        index < level
                            ? maturity === "roadmap"
                                ? "bg-border"
                                : "bg-foreground"
                            : "border border-border",
                    )}
                />
            ))}
        </span>
    )
}

export default function MaturityLedger() {
    return (
        <div className="flex h-full flex-col">
            <ul className="divide-y">
                {CAPABILITY_GROUPS.map((group) => (
                    <li key={group.id} className="flex items-center gap-3 py-2 first:pt-0">
                        <span className="min-w-0 flex-1 truncate text-xs">{group.name}</span>
                        <span className="font-mono text-[10px] text-muted-foreground">
                            {SHORT[group.maturity]}
                        </span>
                        <Meter maturity={group.maturity} />
                    </li>
                ))}
            </ul>

            <p className="mt-auto border-t border-dashed pt-3 text-[11px] leading-snug text-muted-foreground">
                Maturity as stated per capability. This is not a score, and it is not a production
                support matrix.
            </p>
        </div>
    )
}
