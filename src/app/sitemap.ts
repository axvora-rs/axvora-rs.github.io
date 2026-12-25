import type { MetadataRoute } from "next"
import { routing } from "@/i18n/routing"
import { getAllDocs } from "@/lib/docs"
import { getSiteUrl } from "@/lib/site-url"

export const dynamic = "force-static"

const BASE_URL = getSiteUrl()

const STATIC_PATHS = ["", "/docs", "/foundation"] as const

export default function sitemap(): MetadataRoute.Sitemap {
    const staticEntries = routing.locales.flatMap((locale) =>
        STATIC_PATHS.map((path) => ({
            url: `${BASE_URL}/${locale}${path}`,
            lastModified: new Date(),
        })),
    )

    const docEntries = getAllDocs().map(({ locale, slug }) => ({
        url: `${BASE_URL}/${locale}/docs/${slug.join("/")}`,
        lastModified: new Date(),
    }))

    return [...staticEntries, ...docEntries]
}
