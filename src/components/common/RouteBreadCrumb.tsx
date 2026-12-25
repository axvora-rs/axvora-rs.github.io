"use client"

import React from "react"
import { Link, usePathname } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

function formatSegment(seg: string): string {
    return seg.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
}

type RouteBreadCrumbProps = {
    className?: string
    skip?: string[]
    hrefOverrides?: Record<string, string>
}

export default function RouteBreadCrumb({
    className,
    skip = [],
    hrefOverrides = {},
}: RouteBreadCrumbProps) {
    const pathname = usePathname()
    const segments = pathname
        .split("/")
        .filter(Boolean)
        .filter((segment) => !skip.includes(segment))

    const breadcrumbs = segments.map((seg, i) => {
        const href = `/${segments.slice(0, i + 1).join("/")}`
        return {
            // Section folders have no index page in the static export.
            href: hrefOverrides[href] ?? (i === 0 ? href : undefined),
            label: formatSegment(seg),
            isLast: i === segments.length - 1,
            isFirst: i === 0,
        }
    })

    return (
        <nav aria-label="breadcrumb" className={cn("max-xs:hidden max-w-full", className)}>
            <ol className="text-muted-foreground text-sm py-2 flex flex-wrap items-center gap-1.5">
                {breadcrumbs.map((item, index) => (
                    <React.Fragment key={index}>
                        {item.isFirst ? null : (
                            <li role="presentation" aria-hidden="true">
                                /
                            </li>
                        )}

                        <li className="inline-flex items-center gap-1.5 list-none">
                            {item.isLast ? (
                                <span aria-current="page" className="text-foreground font-medium">
                                    {item.label}
                                </span>
                            ) : item.href ? (
                                <Link href={item.href}>{item.label}</Link>
                            ) : (
                                <span>{item.label}</span>
                            )}
                        </li>
                    </React.Fragment>
                ))}
            </ol>
        </nav>
    )
}
