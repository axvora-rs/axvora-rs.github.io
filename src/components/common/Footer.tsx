import { ArrowUpRight } from "lucide-react"
import { getTranslations } from "next-intl/server"
import { GitHubIcon } from "@/components/ui/GitHubIcon"
import { BRAND, REPO_URL } from "@/config/site"
import { Link } from "@/i18n/navigation"
import { DOCS_VERSION, FRAMEWORK_VERSION, PUBLISHED_FRAMEWORK_VERSION } from "@/lib/versions"
import Brand from "./Brand"
import ThemeToggle from "./ThemeToggle"

const FOOTER_LINKS = [
    { key: "docs", href: "/docs" },
    { key: "getting-started", href: "/docs/getting-started/installation" },
    { key: "contribute", href: "/docs/contributing/contribution-guide" },
] as const

export default async function Footer() {
    const tFooter = await getTranslations("footer")
    const year = new Date().getFullYear()

    return (
        <footer className="border-t bg-muted/[0.12]">
            <div className="shell">
                <div className="grid gap-10 py-14 md:grid-cols-12 md:gap-8">
                    <div className="md:col-span-5">
                        <Brand version={DOCS_VERSION} />
                        <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
                            Build on an open-source Rust foundation. Choose your services, write
                            your business rules and keep control of deployment.
                        </p>
                        <p className="mt-5 font-mono text-meta leading-relaxed tracking-caption-token uppercase">
                            Unlimited ideas. Finite resources.{" "}
                            <span className="text-signal">Engineer accordingly.</span>
                        </p>
                        <div className="mt-6 flex flex-wrap gap-2 font-mono text-micro uppercase tracking-wider text-muted-foreground">
                            {["Rust", "Axum", "Tokio", "Apache-2.0"].map((item) => (
                                <span key={item} className="border bg-background/70 px-2 py-1">
                                    {item}
                                </span>
                            ))}
                        </div>
                    </div>

                    <nav
                        aria-label={tFooter("pages")}
                        className="flex flex-col gap-2.5 text-sm md:col-span-3 md:col-start-7"
                    >
                        <h2 className="mono-label">Pages</h2>
                        {FOOTER_LINKS.map(({ key, href }) => (
                            <Link
                                key={key}
                                href={href}
                                className="w-fit text-muted-foreground transition-colors hover:text-foreground"
                            >
                                {tFooter(key)}
                            </Link>
                        ))}
                    </nav>

                    <nav
                        aria-label={tFooter("social")}
                        className="flex flex-col gap-2.5 text-sm md:col-span-3"
                    >
                        <h2 className="mono-label">Elsewhere</h2>
                        <a
                            href={REPO_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex w-fit items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
                        >
                            GitHub
                            <ArrowUpRight
                                aria-hidden="true"
                                className="size-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                            />
                            <span className="sr-only">({tFooter("opens-in-new-tab")})</span>
                        </a>
                        <a
                            href={`${REPO_URL}#license`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex w-fit items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
                        >
                            Apache-2.0
                            <ArrowUpRight
                                aria-hidden="true"
                                className="size-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                            />
                        </a>
                        <p className="mt-4 max-w-64 font-mono text-micro leading-relaxed text-muted-foreground">
                            Pre-1.0. Capability maturity is documented per feature, not claimed
                            globally.
                        </p>
                    </nav>
                </div>

                <div className="flex flex-col gap-4 border-t py-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-micro text-muted-foreground">
                        <span>
                            {year} {BRAND}
                        </span>
                        <span aria-hidden="true" className="text-border">
                            /
                        </span>
                        <span>docs v{DOCS_VERSION}</span>
                        <span aria-hidden="true" className="text-border">
                            /
                        </span>
                        <span>workspace v{FRAMEWORK_VERSION}</span>
                        <span aria-hidden="true" className="text-border">
                            /
                        </span>
                        <span>crates.io v{PUBLISHED_FRAMEWORK_VERSION}</span>
                        <span aria-hidden="true" className="text-border">
                            /
                        </span>
                        <span>Apache-2.0</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <a
                            href={REPO_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="GitHub repository, opens in new tab"
                            className="flex size-8 items-center justify-center border text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
                        >
                            <GitHubIcon
                                aria-hidden="true"
                                role="presentation"
                                className="size-3.5"
                            />
                        </a>
                        <ThemeToggle side="top" />
                    </div>
                </div>
            </div>
        </footer>
    )
}
