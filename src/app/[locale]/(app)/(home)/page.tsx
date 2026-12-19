import { setRequestLocale } from "next-intl/server"
import PageLanding from "@/components/features/landing/_PageLanding"

type PageProps = {
    params: Promise<{ locale: string }>
}

export default async function Page({ params }: PageProps) {
    const { locale } = await params
    setRequestLocale(locale)

    return <PageLanding />
}
