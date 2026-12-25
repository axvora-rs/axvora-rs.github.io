/* ---------------------------------------------------------------------------
 * Site identity configuration (client-safe).
 *
 * Brand copy is editorial. Organization and repository URLs are generated
 * scalar facts (`src/lib/generated/facts.ts`) so a repository move cannot leave
 * a stale link behind, and importing this module never pulls the full
 * ecosystem snapshot into a browser bundle.
 * ------------------------------------------------------------------------- */
import { ORG_URL as GENERATED_ORG_URL, REPO_URL as GENERATED_REPO_URL } from "@/lib/generated/facts"

export const SITE = {
    brand: "Axvora",
    description:
        "An open-source Rust application foundation for developers and AI-assisted creators.",
    locale: "en_US",
    language: "en",
    ogAlt: "AXVORA — You have the idea. AI helps you build it. AXVORA gives it a foundation.",
    fallbackUrl: "http://localhost:3000",
} as const

export const BRAND = SITE.brand
export const REPO_URL = GENERATED_REPO_URL
export const ORG_URL = GENERATED_ORG_URL
