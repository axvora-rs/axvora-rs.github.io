import { setRequestLocale } from "next-intl/server"
import MainNav from "@/components/common/MainNav"
import Footer from "@/components/common/Footer"
import CodeSample from "@/components/features/landing/CodeSample"
import CompositionField from "@/components/features/landing/CompositionField"
import FactsStrip from "@/components/features/landing/FactsStrip"
import FeatureBento from "@/components/features/landing/FeatureBento"
import GuideIndex from "@/components/features/landing/GuideIndex"
import InstallLine from "@/components/features/landing/InstallLine"
import { Link } from "@/i18n/navigation"

import { pageMetadata } from "@/lib/metadata"
type Props = { params: Promise<{ locale: string }> }
export async function generateMetadata({ params }: Props) {
    return pageMetadata({
        canonical: `/${(await params).locale}/foundation`,
        type: "website",
        title: "Foundation",
        description:
            "Inspect a service, choose Cargo features and trace startup, shutdown and deployment options.",
    })
}
export default async function Foundation({ params }: Props) {
    setRequestLocale((await params).locale)
    return (
        <>
            <MainNav />
            <main id="main-content">
                <div className="shell grid items-center gap-12 py-16 lg:grid-cols-2">
                    <div>
                        <p className="mono-label text-signal">Ambition above. Engineering below.</p>
                        <h1 className="mt-4 font-display text-display">Inside the foundation</h1>
                        <p className="mt-6 max-w-md text-lg">
                            Your service declares what it needs. The host checks dependencies,
                            starts services in order and shuts them down in reverse. The simplicity
                            of the application layer exists because of this engineering beneath.
                            Explore the optional pieces below.
                        </p>
                        <InstallLine />
                    </div>
                    <CompositionField />
                </div>
                <FactsStrip />
                <section className="shell overflow-x-clip py-16">
                    <h2 className="mb-8 font-display text-5xl">Choose your dependencies</h2>
                    <FeatureBento />
                </section>
                <section className="shell grid items-start gap-10 overflow-x-clip pb-16 lg:grid-cols-2">
                    <div>
                        <h2 className="font-display text-5xl">Follow one request</h2>
                        <p className="my-5 max-w-md">
                            This illustrative service answers GET /hello. Compare its router with
                            the catalog service in the runnable example.
                        </p>
                        <Link className="underline" href="/docs/getting-started/quickstart">
                            Run the catalog
                        </Link>
                    </div>
                    <div className="min-w-0">
                        <CodeSample />
                    </div>
                </section>
                <GuideIndex />
            </main>
            <Footer />
        </>
    )
}
