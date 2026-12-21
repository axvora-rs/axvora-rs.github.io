import { notFound } from "next/navigation"
import { routing } from "@/i18n/routing"

// Required for static export: enumerate one catch-all param set per locale;
// the page always renders the not-found boundary.
export function generateStaticParams() {
    return routing.locales.map((locale) => ({ locale, rest: ["404"] }))
}

export default function CatchAll() {
    notFound()
}
