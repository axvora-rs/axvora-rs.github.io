import "server-only"
import { createEnv } from "@t3-oss/env-nextjs"
import { z } from "zod"

/**
 * Validated environment contract. Values are optional because the site falls
 * back to a local URL when none is configured, but any provided value must be
 * a valid URL instead of silently reaching metadata or sitemap generation.
 */
export const env = createEnv({
    client: {
        NEXT_PUBLIC_SITE_URL: z.url().optional(),
    },
    server: {
        SITE_URL: z.url().optional(),
        VERCEL_PROJECT_PRODUCTION_URL: z.string().min(1).optional(),
        VERCEL_URL: z.string().min(1).optional(),
    },
    runtimeEnv: {
        NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
        SITE_URL: process.env.SITE_URL,
        VERCEL_PROJECT_PRODUCTION_URL: process.env.VERCEL_PROJECT_PRODUCTION_URL,
        VERCEL_URL: process.env.VERCEL_URL,
    },
    emptyStringAsUndefined: true,
})
