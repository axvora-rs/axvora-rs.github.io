/* ---------------------------------------------------------------------------
 * Build-time validation for the site identity configuration.
 * Kept out of `site.ts` so client components do not bundle Zod.
 * ------------------------------------------------------------------------- */
import { z } from "zod"
import { SITE } from "./site"

const siteSchema = z.strictObject({
    brand: z.string().min(1),
    description: z.string().min(1),
    locale: z.string().min(1),
    language: z.string().min(1),
    ogAlt: z.string().min(1),
    fallbackUrl: z.url(),
})

export function assertSiteConfiguration(): void {
    siteSchema.parse(SITE)
}
