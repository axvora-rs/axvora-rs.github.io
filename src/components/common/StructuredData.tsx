import { BRAND, ORG_URL, REPO_URL } from "@/lib/constants"
import { getSiteUrl } from "@/lib/site-url"
import { FRAMEWORK_VERSION } from "@/lib/versions"

/**
 * schema.org structured data for the product and its organization. Claims
 * mirror the visible page: pre-1.0, Apache-2.0, free and open source.
 */
export default function StructuredData() {
    const url = getSiteUrl()

    const data = [
        {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: BRAND,
            applicationCategory: "DeveloperApplication",
            operatingSystem: "Any",
            description:
                "A modular, async-first application framework for Rust built on Axum and Tokio.",
            url,
            softwareVersion: FRAMEWORK_VERSION,
            license: "https://www.apache.org/licenses/LICENSE-2.0",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            sameAs: [REPO_URL, ORG_URL],
        },
        {
            "@context": "https://schema.org",
            "@type": "Organization",
            name: BRAND,
            url,
            sameAs: [ORG_URL],
        },
    ]

    return (
        <script
            type="application/ld+json"
            // biome-ignore lint/security/noDangerouslySetInnerHtml: static JSON-LD
            dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
        />
    )
}
