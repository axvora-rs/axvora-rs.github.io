import "server-only"

import { SITE } from "@/config/site"
import { env } from "@/env"

function normalizeUrl(url: string) {
    return url.replace(/\/+$/, "")
}

function getVercelUrl() {
    const vercelUrl = env.VERCEL_PROJECT_PRODUCTION_URL ?? env.VERCEL_URL

    if (!vercelUrl) {
        return null
    }

    const withProtocol = vercelUrl.startsWith("http") ? vercelUrl : `https://${vercelUrl}`

    return normalizeUrl(withProtocol)
}

export function getSiteUrl() {
    const envUrl = env.NEXT_PUBLIC_SITE_URL ?? env.SITE_URL

    if (envUrl) {
        return normalizeUrl(envUrl)
    }

    const vercelUrl = getVercelUrl()
    if (vercelUrl) {
        return vercelUrl
    }

    return SITE.fallbackUrl
}
