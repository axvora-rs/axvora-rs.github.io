import type { Metadata } from "next"
import "@/styles/globals.css"
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google"
import { notFound } from "next/navigation"
import { hasLocale, NextIntlClientProvider } from "next-intl"
import { getTranslations, setRequestLocale } from "next-intl/server"
import StructuredData from "@/components/common/StructuredData"
import { ThemeProvider } from "@/components/common/ThemeProvider"
import { routing } from "@/i18n/routing"
import { BRAND } from "@/lib/constants"
import { OG_IMAGE } from "@/lib/metadata"
import { getCodeThemeColors } from "@/lib/shiki"
import { getSiteUrl } from "@/lib/site-url"

const fontSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin", "latin-ext"],
    display: "swap",
    weight: ["300", "400", "500", "600"],
    style: ["normal"],
})

const fontMono = Geist_Mono({
    variable: "--font-suse-mono",
    subsets: ["latin"],
    weight: ["300", "400"],
    style: ["normal"],
})

const serif = Instrument_Serif({
    variable: "--font-instrument-serif",
    subsets: ["latin"],
    weight: ["400"],
    style: ["normal", "italic"],
})

export function generateStaticParams() {
    return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ locale: string }>
}): Promise<Metadata> {
    const { locale } = await params
    const tMetadata = await getTranslations({ locale, namespace: "metadata" })

    return {
        title: {
            default: tMetadata("title"),
            template: `%s · ${BRAND}`,
        },
        description: tMetadata("description"),
        applicationName: BRAND,
        category: "technology",
        keywords: [
            "Rust",
            "application framework",
            "Axum",
            "Tokio",
            "backend framework",
            "modular monolith",
            "Axvora",
        ],
        authors: [{ name: BRAND }],
        creator: BRAND,
        publisher: BRAND,
        formatDetection: { telephone: false, address: false, email: false },
        metadataBase: new URL(getSiteUrl()),
        openGraph: {
            siteName: BRAND,
            type: "website",
            locale: "en_US",
            url: `/${locale}`,
            title: tMetadata("title"),
            description: tMetadata("description"),
            images: [OG_IMAGE],
        },
        alternates: {
            canonical: `/${locale}`,
            languages: { en: "/en", "x-default": "/en" },
        },
        twitter: {
            card: "summary_large_image",
            title: tMetadata("title"),
            description: tMetadata("description"),
            images: [OG_IMAGE.url],
        },
    }
}

type AppLayoutProps = {
    children: React.ReactNode
    params: Promise<{ locale: string }>
}

export default async function AppLayout({ children, params }: AppLayoutProps) {
    const { locale } = await params
    setRequestLocale(locale)

    const colors = await getCodeThemeColors()

    if (!hasLocale(routing.locales, locale)) {
        notFound()
    }

    return (
        <html
            lang={locale}
            data-theme="vercel"
            suppressHydrationWarning
            className={`${fontSans.variable} ${fontMono.variable} ${serif.variable} scrollbar-overlay`}
            style={
                {
                    "--code-bg-light": colors.light,
                    "--code-bg-dark": colors.dark,
                } as React.CSSProperties
            }
        >
            <body className="text-base font-sans antialiased bg-background text-foreground">
                <a
                    href="#main-content"
                    className="sr-only bg-background text-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:border focus:bg-background focus:px-4 focus:py-2"
                >
                    Skip to content
                </a>
                <script
                    // biome-ignore lint/security/noDangerouslySetInnerHtml: static theme bootstrap must run before hydration
                    dangerouslySetInnerHTML={{
                        __html: `document.documentElement.setAttribute("data-theme", localStorage.getItem("axvora-theme") || "vercel")`,
                    }}
                />
                <StructuredData />
                <ThemeProvider attribute="class" enableSystem>
                    <NextIntlClientProvider>{children}</NextIntlClientProvider>
                </ThemeProvider>
            </body>
        </html>
    )
}
