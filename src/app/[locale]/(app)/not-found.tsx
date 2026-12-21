"use client"

import { usePathname } from "next/navigation"
import Brand from "@/components/common/Brand"
import Button from "@/components/ui/Button"
import BackgroundPixelGrid from "@/components/ui/PixelGrid"
import { Link } from "@/i18n/navigation"
import { DEFAULT_PIXEL_SIZE } from "@/lib/constants"

export default function NotFound() {
    const pathname = usePathname()

    return (
        <div className="flex min-h-screen w-full items-center justify-center text-xl">
            <div className="relative z-5 flex flex-col items-center justify-center gap-y-4">
                <Brand />

                <span className="relative z-5">
                    Hmm, <span className="rounded-md border p-1 font-mono">{pathname}</span> does
                    not exist on our site.
                </span>
                <Button variant="default" className="relative z-5" asChild>
                    <Link href="/">Return home</Link>
                </Button>
            </div>

            <BackgroundPixelGrid
                pixelSize={DEFAULT_PIXEL_SIZE}
                style={{
                    maskImage: `linear-gradient(to bottom, transparent 0%, black 190%)`,
                }}
            />
        </div>
    )
}
