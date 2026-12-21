import type { MetadataRoute } from "next"
import { getSiteUrl } from "@/lib/site-url"

export const dynamic = "force-static"

const BASE_URL = getSiteUrl()

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: "*",
            allow: "/",
        },
        sitemap: `${BASE_URL}/sitemap.xml`,
        host: BASE_URL,
    }
}
