import type { Metadata } from "next"
import { SITE } from "@/config/site"
import { assertSiteConfiguration } from "@/config/site-validation"

assertSiteConfiguration()

export const OG_IMAGE = {
    url: "/og.png",
    width: 1200,
    height: 630,
    alt: SITE.ogAlt,
} as const

type PageMetadataInput = {
    title?: string | undefined
    description?: string | undefined
    canonical: string
    keywords?: string[] | undefined
    type?: "website" | "article" | undefined
}

/**
 * Builds a complete Metadata object for a page. Child metadata replaces the
 * parent's openGraph/twitter objects wholesale in Next.js, so every page that
 * sets a title must also re-declare the social fields.
 */
export function pageMetadata({
    title,
    description,
    canonical,
    keywords,
    type = "article",
}: PageMetadataInput): Metadata {
    const socialTitle = title ? `${title} · ${SITE.brand}` : undefined

    return {
        title: title ? { absolute: `${title} · ${SITE.brand}` } : undefined,
        description,
        keywords,
        alternates: { canonical },
        openGraph: {
            title: socialTitle,
            description,
            siteName: SITE.brand,
            type,
            locale: SITE.locale,
            url: canonical,
            images: [OG_IMAGE],
        },
        twitter: {
            card: "summary_large_image",
            title: socialTitle,
            description,
            images: [OG_IMAGE.url],
        },
    }
}
