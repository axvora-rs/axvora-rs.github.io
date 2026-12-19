"use client"

import { ArrowUpRight, Check, Copy } from "lucide-react"
import { motion, type Variants } from "motion/react"
import { useTranslations } from "next-intl"
import Footer from "@/components/common/Footer"
import MainNav from "@/components/common/MainNav"
import AnimatedArrow from "@/components/ui/AnimatedArrow"
import Badge from "@/components/ui/Badge"
import Button from "@/components/ui/Button"
import { BorderBeam } from "@/components/ui/border-beam"
import { DotPattern } from "@/components/ui/dot-pattern"
import { useCopy } from "@/hooks/use-copy"
import { Link } from "@/i18n/navigation"
import { REPO_URL } from "@/lib/constants"
import CodeSample from "./CodeSample"
import CompositionField from "./CompositionField"
import FactsStrip from "./FactsStrip"
import FeatureBento from "./FeatureBento"
import GuideIndex from "./GuideIndex"
import SignalMarquee from "./SignalMarquee"

const PILLARS = [
    {
        label: "composition",
        title: "Compose, don't inherit.",
        text: "Assemble independent services and optional capabilities through explicit Rust interfaces instead of a monolithic base class.",
        proof: "ServiceDescriptor + AxvoraBuilder",
    },
    {
        label: "deployment",
        title: "Deploy on your terms.",
        text: "Start embedded, move services into their own processes, or run hybrid. The same domain logic, without a rewrite.",
        proof: "embedded now · standalone/hybrid in development",
    },
    {
        label: "infrastructure",
        title: "Bring your own stack.",
        text: "Choose database engines, identity providers, storage backends, brokers and AI models that fit your application.",
        proof: "provider contracts, not vendor lock-in",
    },
    {
        label: "footprint",
        title: "Pay for what you use.",
        text: "Opt in to capabilities through Cargo features and provider configuration. No mandatory infrastructure for simple apps.",
        proof: "feature-gated facade",
    },
] as const

const heroStagger: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
}

const lineReveal: Variants = {
    hidden: { y: "105%" },
    show: { y: "0%", transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] } },
}

const fadeUp: Variants = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } },
}

function InstallLine() {
    const { copied, copy } = useCopy({ resetAfterMs: 1800 })
    const command = 'axvora = "0.0.1"'

    return (
        <div className="group mt-8 inline-flex max-w-full items-stretch border bg-card/80 font-mono text-xs backdrop-blur-sm">
            <span className="hidden items-center border-r px-2.5 text-muted-foreground sm:flex">
                Cargo.toml
            </span>
            <code className="min-w-0 truncate px-3 py-2.5 text-foreground/90">{command}</code>
            <button
                type="button"
                onClick={() => copy(command)}
                aria-label="Copy dependency line"
                className="flex w-10 cursor-pointer items-center justify-center border-l text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
            >
                {copied ? (
                    <Check aria-hidden="true" className="size-3.5 text-signal" />
                ) : (
                    <Copy aria-hidden="true" className="size-3.5" />
                )}
            </button>
        </div>
    )
}

export default function PageLanding() {
    const tMetadata = useTranslations("metadata")

    return (
        <>
            <MainNav
                anchors={[
                    { href: "#inside", label: "Inside" },
                    { href: "#architecture", label: "Architecture" },
                ]}
            />

            <main id="main-content">
                <section className="relative overflow-hidden border-b">
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                        <div className="absolute inset-0 grid-field opacity-45 [mask-image:radial-gradient(ellipse_70%_80%_at_30%_20%,#000_35%,transparent_100%)]" />
                        <DotPattern
                            aria-hidden="true"
                            width={22}
                            height={22}
                            cr={0.9}
                            className="absolute inset-0 size-full text-foreground/[0.07] [mask-image:linear-gradient(to_right,#000,transparent_72%)]"
                        />
                        <div className="absolute -top-24 right-[-8%] h-[28rem] w-[28rem] rounded-full bg-signal/8 blur-3xl" />
                        <div className="absolute bottom-0 left-[12%] h-48 w-48 rounded-full bg-foreground/[0.03] blur-2xl" />
                    </div>

                    <div className="shell relative grid gap-12 pb-10 pt-14 sm:pt-16 lg:grid-cols-12 lg:items-end lg:gap-10 lg:pb-16 lg:pt-20">
                        <motion.div
                            variants={heroStagger}
                            initial="hidden"
                            animate="show"
                            className="min-w-0 lg:col-span-7"
                        >
                            <motion.div variants={fadeUp} className="mb-7 flex items-center gap-3">
                                <Badge
                                    variant="outline"
                                    className="mono-label h-auto gap-2 rounded-none border-border bg-background/70 px-2.5 py-1.5 backdrop-blur-sm"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="a-node-pulse size-1.5 bg-signal"
                                    />
                                    composable Rust application framework
                                </Badge>
                                <span className="hidden h-px flex-1 bg-border sm:block" />
                            </motion.div>

                            <h1 className="font-display text-display">
                                <span className="block overflow-hidden pb-1">
                                    <motion.span variants={lineReveal} className="block">
                                        Build backends.
                                    </motion.span>
                                </span>
                                <span className="block overflow-hidden pb-1">
                                    <motion.span
                                        variants={lineReveal}
                                        className="block text-foreground/85"
                                    >
                                        <span className="italic text-signal">Compose</span> the
                                        rest.
                                    </motion.span>
                                </span>
                            </h1>

                            <motion.p
                                variants={fadeUp}
                                className="mt-7 max-w-xl text-[15px] leading-relaxed text-muted-foreground sm:text-lg"
                            >
                                {tMetadata("description")}
                            </motion.p>

                            <motion.div
                                variants={fadeUp}
                                className="mt-8 flex flex-col gap-2 sm:flex-row sm:items-center"
                            >
                                <Button size="lg" className="w-full sm:w-auto" asChild>
                                    <Link href="/docs/getting-started/installation">
                                        Read the docs
                                        <AnimatedArrow />
                                    </Link>
                                </Button>

                                <Button
                                    size="lg"
                                    className="w-full sm:w-auto"
                                    asChild
                                    variant="outline"
                                >
                                    <a target="_blank" rel="noopener noreferrer" href={REPO_URL}>
                                        View source
                                        <ArrowUpRight aria-hidden="true" className="size-4" />
                                    </a>
                                </Button>
                            </motion.div>

                            <motion.div variants={fadeUp}>
                                <InstallLine />
                            </motion.div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
                            className="relative min-w-0 lg:col-span-5"
                        >
                            <BorderBeam
                                size={70}
                                duration={9}
                                colorFrom="#ff8a3d"
                                colorTo="#ffd6a5"
                                borderWidth={1}
                                className="motion-reduce:hidden"
                            />
                            <CompositionField />
                        </motion.div>
                    </div>

                    <FactsStrip />
                </section>

                <SignalMarquee />

                <section id="inside" className="scroll-mt-nav-h border-b">
                    <div className="shell py-section">
                        <div className="grid gap-6 md:grid-cols-12 md:items-end">
                            <div className="md:col-span-7">
                                <p className="mono-label">Inside the framework</p>
                                <h2 className="mt-3 max-w-2xl font-display text-title">
                                    An application model,{" "}
                                    <span className="italic text-muted-foreground">
                                        not a pile of crates.
                                    </span>
                                </h2>
                            </div>
                            <p className="max-w-md text-[15px] leading-relaxed text-muted-foreground md:col-span-5">
                                A thin host composes services, capabilities and providers. You keep
                                the domain logic; Axvora owns the wiring, lifecycle and boundaries.
                            </p>
                        </div>

                        <div className="mt-10">
                            <FeatureBento />
                        </div>
                    </div>
                </section>

                <section className="border-b">
                    <div className="shell grid gap-10 py-section md:grid-cols-12">
                        <div className="md:col-span-4">
                            <p className="mono-label">Principles</p>
                            <h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">
                                Small surface.
                                <span className="block text-muted-foreground">Real control.</span>
                            </h2>
                            <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">
                                The framework stays out of your domain model. You opt into
                                capabilities, not a platform religion.
                            </p>
                        </div>

                        <div className="grid gap-0 md:col-span-8">
                            {PILLARS.map((pillar, index) => (
                                <div
                                    key={pillar.label}
                                    className="group grid gap-3 border-t py-6 first:border-t-0 sm:grid-cols-[7.5rem_1fr] sm:gap-6"
                                >
                                    <div className="flex items-start gap-3 sm:block">
                                        <span className="mono-label pt-1">0{index + 1}</span>
                                        <span className="mono-label pt-1 text-muted-foreground/60 sm:mt-2 sm:block sm:pt-0">
                                            {pillar.label}
                                        </span>
                                    </div>
                                    <div>
                                        <h3 className="flex items-center gap-2 text-xl tracking-tight sm:text-2xl">
                                            {pillar.title}
                                            <ArrowUpRight
                                                aria-hidden="true"
                                                className="size-4 -translate-x-1 text-signal opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                                            />
                                        </h3>
                                        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
                                            {pillar.text}
                                        </p>
                                        <p className="mt-3 font-mono text-[10px] uppercase tracking-wider text-muted-foreground/70">
                                            {pillar.proof}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <GuideIndex />

                <section
                    id="architecture"
                    className="scroll-mt-nav-h border-b bg-foreground text-background"
                >
                    <div className="shell grid gap-10 py-section lg:grid-cols-12 lg:items-start">
                        <div className="min-w-0 lg:col-span-5">
                            <p className="mono-label !text-background/45">Architecture</p>
                            <h2 className="mt-3 max-w-md font-display text-title">
                                The composition root <span className="italic text-signal">is</span>{" "}
                                the application.
                            </h2>
                            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-background/62">
                                Services declare identity, version and dependencies. The host
                                validates the graph, assembles HTTP routes and owns the lifecycle.
                            </p>

                            <ul className="mt-8 space-y-3 border-t border-background/15 pt-6 text-sm">
                                {[
                                    "Build validates the service graph before serving.",
                                    "Routes compose into one Axum router.",
                                    "Shutdown is ordered; a failed start rolls back.",
                                ].map((item) => (
                                    <li key={item} className="flex gap-3">
                                        <span
                                            aria-hidden="true"
                                            className="mt-1.5 size-1 shrink-0 bg-signal"
                                        />
                                        <span className="text-background/75">{item}</span>
                                    </li>
                                ))}
                            </ul>

                            <div className="mt-8 grid grid-cols-2 gap-px border border-background/10 bg-background/10">
                                {[
                                    { k: "host", v: "axvora-host" },
                                    { k: "http", v: "Axum" },
                                    { k: "async", v: "Tokio" },
                                    { k: "contracts", v: "axvora-core" },
                                ].map((item) => (
                                    <div key={item.k} className="bg-foreground px-3 py-3">
                                        <div className="mono-label !text-background/40">
                                            {item.k}
                                        </div>
                                        <div className="mt-1 font-mono text-xs text-background/85">
                                            {item.v}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <Link
                                href="/docs/concepts/application-host"
                                className="mt-8 inline-flex items-center gap-1.5 font-mono text-xs text-background underline decoration-signal underline-offset-4 transition-colors hover:decoration-2"
                            >
                                read the application host guide
                                <span aria-hidden="true">→</span>
                            </Link>
                        </div>

                        <div className="min-w-0 lg:col-span-7">
                            <CodeSample />
                        </div>
                    </div>
                </section>

                <section className="border-b">
                    <div className="shell grid gap-10 py-section lg:grid-cols-12">
                        <div className="min-w-0 lg:col-span-7">
                            <p className="mono-label">Status</p>
                            <h2 className="mt-3 max-w-lg font-display text-title">
                                Pre-1.0,{" "}
                                <span className="italic text-muted-foreground">
                                    stated honestly.
                                </span>
                            </h2>
                            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
                                The application host and several capability foundations are
                                implemented. Distributed deployment, production integrations and
                                security verification are ongoing. The public API may change between
                                minor releases.
                            </p>

                            <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:items-center">
                                <Button size="lg" className="w-full sm:w-auto" asChild>
                                    <Link href="/docs/getting-started/installation">
                                        Install Axvora
                                        <AnimatedArrow />
                                    </Link>
                                </Button>
                                <Button
                                    size="lg"
                                    className="w-full sm:w-auto"
                                    asChild
                                    variant="outline"
                                >
                                    <Link href="/docs/reference/status-and-maturity">
                                        Status and maturity
                                    </Link>
                                </Button>
                            </div>
                        </div>

                        <dl className="self-start border border-border/80 bg-card/40 lg:col-span-5">
                            {[
                                ["version", "0.2.0"],
                                ["license", "Apache-2.0"],
                                ["msrv", "Rust 1.94 · edition 2024"],
                                [
                                    "topology",
                                    "embedded today · standalone and hybrid in development",
                                ],
                                ["evidence", "per-capability maturity, not blanket claims"],
                            ].map(([term, value]) => (
                                <div
                                    key={term}
                                    className="grid grid-cols-[7.5rem_1fr] gap-4 border-b px-4 py-3 last:border-b-0"
                                >
                                    <dt className="mono-label pt-0.5">{term}</dt>
                                    <dd className="font-mono text-xs leading-relaxed text-foreground/85">
                                        {value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </section>
            </main>

            <Footer />
        </>
    )
}
