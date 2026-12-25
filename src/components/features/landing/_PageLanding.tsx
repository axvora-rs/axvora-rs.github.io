import { ArrowRight } from "lucide-react"
import Footer from "@/components/common/Footer"
import MainNav from "@/components/common/MainNav"
import Button from "@/components/ui/Button"
import {
    FUNCTIONAL_CATEGORY,
    PRIMARY_HERO,
    PRIMARY_HERO_SUPPORT,
    PRIMARY_STATEMENTS,
    RAW_ENERGY_HERO,
} from "@/config/brand-messaging"
import { CAPABILITY_INPUT } from "@/config/capabilities"
import { cargoPackage } from "@/config/ecosystem"
import { EXPLORER_HTTP } from "@/config/explorer"
import { Link } from "@/i18n/navigation"
import { PUBLISHED_FRAMEWORK_VERSION } from "@/lib/versions"
import BookingLens from "./BookingLens"
import FailureLab from "./FailureLab"
import { Boundary, Journey } from "./Experiments"
import HeroStage, { KineticLines } from "./HeroMotion"
import Ideas from "./Ideas"
import Manifesto from "./Manifesto"
import Reuse from "./Reuse"
import { Growth } from "./TopologyStory"

const wiring = Object.fromEntries(
    CAPABILITY_INPUT.map((m) => [
        m.id,
        (m.id === "http" ? EXPLORER_HTTP : m.crates).map((name) => ({
            name,
            dependencies: cargoPackage(name)?.dependencies ?? [],
        })),
    ]),
)

export default function PageLanding() {
    return (
        <>
            <MainNav />
            <main id="main-content">
                {/* Experience A — Birth of an Idea / Act I */}
                <HeroStage>
                    <div>
                        <p className="scene-kicker mono-label text-signal">{FUNCTIONAL_CATEGORY}</p>
                        <h1
                            id="hero-heading"
                            className="mt-5 font-display text-[clamp(2rem,3.8vw,4.6rem)] leading-[1.04] tracking-[-0.045em] font-bold"
                        >
                            <KineticLines lines={[...PRIMARY_HERO]} />
                        </h1>
                        <p className="mt-7 max-w-lg text-lg leading-relaxed text-muted-foreground">
                            {PRIMARY_HERO_SUPPORT}
                        </p>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <Button size="lg" asChild>
                                <Link href="/docs/getting-started/quickstart">
                                    Start building <ArrowRight />
                                </Link>
                            </Button>
                            <Button size="lg" variant="outline" asChild>
                                <a href="#foundation-reveal">Explore the architecture</a>
                            </Button>
                        </div>
                        <p className="mt-7 max-w-md text-sm leading-relaxed text-muted-foreground">
                            Open source · Pre-1.0 · Opt-in Cargo features
                        </p>
                        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                            <Link
                                className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.08em] text-muted-foreground uppercase transition-colors hover:text-signal"
                                href="/docs/guides/ai-builders"
                            >
                                AI Builders guide <ArrowRight size={14} aria-hidden="true" />
                            </Link>
                            <a
                                href="#playground"
                                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest hover:text-signal"
                            >
                                Try a booking ↓
                            </a>
                        </div>
                    </div>
                </HeroStage>

                <BookingLens />

                {/* Experience I lead-in / Act II — Hidden Cost */}
                <section
                    id="act-hidden-cost"
                    className="scene scroll-mt-nav-h border-y bg-muted/20"
                    aria-labelledby="hidden-cost-heading"
                    data-experience="engineering-economics"
                >
                    <div className="shell scene-rise py-16 sm:py-24">
                        <p className="mono-label text-signal">The hidden cost</p>
                        <h2 id="hidden-cost-heading" className="mt-4 font-display text-display">
                            {PRIMARY_STATEMENTS.campaign.line1}
                            <br />
                            <em>{PRIMARY_STATEMENTS.campaign.line2}</em>
                        </h2>
                        <p className="mt-8 max-w-2xl text-lg leading-relaxed text-muted-foreground">
                            Every application needs identity, authorization, persistence, messaging,
                            storage and operational foundations. Rebuilding that work for each idea
                            consumes time, attention, maintenance effort and AI context that could
                            go toward the product itself.
                        </p>
                        <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
                            Generating infrastructure faster is still generating infrastructure.
                            Reuse is how imagination gets more room.
                        </p>
                    </div>
                </section>

                {/* Experience C + F / Act III — Reveal + many applications */}
                <section
                    id="inside"
                    data-act="reveal"
                    data-experience="infrastructure-difference"
                    className="scene scroll-mt-nav-h border-b"
                >
                    <div className="shell py-16 sm:py-24">
                        <h2 className="difference-title font-display">
                            {PRIMARY_STATEMENTS.value.line1}
                            <br />
                            <em className="text-signal">{PRIMARY_STATEMENTS.value.line2}</em>
                        </h2>
                        <Reuse />
                        <div
                            id="act-engineering"
                            data-experience="living-architecture"
                            className="mt-20 scroll-mt-nav-h border-t pt-12"
                        >
                            <h3 className="max-w-3xl font-display text-4xl leading-tight tracking-tight md:text-6xl">
                                One idea. One foundation. Many possibilities.
                            </h3>
                            <p className="mt-5 mb-9 max-w-xl leading-relaxed text-muted-foreground">
                                Pick a product. Inspect the rule you write and the capabilities you
                                can reuse. Only the catalog has a runnable HTTP example here.
                            </p>
                            <Ideas wiring={wiring} />
                            <Link
                                className="mt-8 inline-flex items-center gap-2 font-medium hover:underline"
                                href="/foundation"
                            >
                                Explore the foundation labs <ArrowRight size={17} />
                            </Link>
                        </div>
                    </div>
                </section>

                <div id="architecture" className="shell scroll-mt-nav-h divide-y">
                    {/* Experience D / Act IV — AI Engineering Journey */}
                    <section
                        id="act-ai-era"
                        className="scene grid gap-6 py-14 lg:grid-cols-2 lg:py-20"
                        aria-labelledby="ai-era-heading"
                        data-experience="ai-engineering-journey"
                    >
                        <div className="scene-rise">
                            <h2
                                id="ai-era-heading"
                                className="max-w-md font-display text-5xl leading-[1.05] sm:text-6xl"
                            >
                                {PRIMARY_STATEMENTS.ai.line1}
                                <br />
                                <em>{PRIMARY_STATEMENTS.ai.line2}</em>
                            </h2>
                            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
                                How do you keep one company from seeing another’s contracts? Follow
                                one requirement through Contract Hub with the Harness and a Codex or
                                OpenCode adapter. You review the changes and decide whether the
                                evidence is enough to ship.
                            </p>
                        </div>
                        <div className="min-w-0 max-w-xl self-center">
                            <Journey />
                            <Link
                                className="mt-6 inline-flex items-center gap-2 font-medium hover:underline"
                                href="/docs/guides/ai-builders"
                            >
                                Try the Contract Hub workflow
                                <ArrowRight size={17} />
                            </Link>
                        </div>
                    </section>

                    <section className="grid items-end gap-8 py-section lg:grid-cols-2">
                        <h2 className="font-display text-4xl leading-tight tracking-tight sm:text-5xl">
                            Your time is finite.
                            <br />
                            Your tokens have a cost.
                            <br />
                            <em className="text-signal">
                                Your imagination shouldn’t pay for repetition.
                            </em>
                        </h2>
                        <p className="max-w-md leading-relaxed text-muted-foreground">
                            For a change to the waitlist, give your agent the offer rule, the
                            transaction contract and the race test. You still review the diff,
                            configure the database and maintain the service. Context needs vary with
                            the task.
                        </p>
                    </section>

                    {/* Experience H / Act VI — Security Made Visible */}
                    <section
                        id="act-security"
                        className="scene grid gap-6 py-14 lg:grid-cols-2 lg:py-20"
                        aria-labelledby="security-heading"
                        data-experience="security-made-visible"
                    >
                        <div className="scene-rise min-w-0">
                            <h2
                                id="security-heading"
                                className="max-w-md font-display text-5xl leading-[1.05] sm:text-6xl"
                            >
                                {PRIMARY_STATEMENTS.security.line1}
                                <br />
                                <em>{PRIMARY_STATEMENTS.security.line2}</em>
                            </h2>
                            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
                                Who can see the studio waitlist? Change the caller and follow the
                                request. You define the policy and enforce it on every read and
                                write.
                            </p>
                        </div>
                        <div className="min-w-0 max-w-xl self-center">
                            <Boundary />
                            <Link
                                className="mt-6 inline-flex items-center gap-2 font-medium hover:underline"
                                href="/docs/concepts/security-and-tenancy"
                            >
                                Trace a security boundary
                                <ArrowRight size={17} />
                            </Link>
                        </div>
                    </section>

                    {/* Experience G / Act VII — Architectural Evolution */}
                    <section
                        id="act-evolution"
                        className="scene grid gap-6 py-14 lg:grid-cols-2 lg:py-20"
                        aria-labelledby="evolution-heading"
                        data-experience="architectural-evolution"
                    >
                        <div className="scene-rise min-w-0">
                            <h2
                                id="evolution-heading"
                                className="max-w-md font-display text-5xl leading-[1.05] sm:text-6xl"
                            >
                                {PRIMARY_STATEMENTS.evolution.line1}
                                <br />
                                <em>{PRIMARY_STATEMENTS.evolution.line2}</em>
                            </h2>
                            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
                                A booking succeeds, but its confirmation never arrives. Choose where
                                delivery runs, then lose the reply. Each split is a design decision
                                and a migration your team makes.
                            </p>
                        </div>
                        <div className="min-w-0 max-w-xl self-center">
                            <Growth />
                            <Link
                                className="mt-6 inline-flex items-center gap-2 font-medium hover:underline"
                                href="/foundation"
                            >
                                Explore progressive composition
                                <ArrowRight size={17} />
                            </Link>
                        </div>
                    </section>

                    <FailureLab />

                    {/* Act VIII — Ownership */}
                    <section
                        id="act-ownership"
                        className="grid gap-6 py-14 lg:grid-cols-2 lg:py-20"
                        aria-labelledby="ownership-heading"
                    >
                        <div className="min-w-0">
                            <h2
                                id="ownership-heading"
                                className="max-w-md break-words font-display text-5xl leading-[1.05] sm:text-6xl"
                            >
                                {PRIMARY_STATEMENTS.ownership}
                            </h2>
                            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
                                Choose providers with Cargo features. Check configuration with the
                                CLI or open Studio as a local workbench. Your team owns migrations,
                                releases and recovery.
                            </p>
                        </div>
                        <div className="min-w-0 max-w-xl self-center">
                            <p className="font-mono text-xs uppercase text-muted-foreground">
                                {RAW_ENERGY_HERO.join(" ")}
                            </p>
                            <dl className="ownership-ledger mt-5">
                                <div>
                                    <dt>Source</dt>
                                    <dd>Your Rust repository</dd>
                                </div>
                                <div>
                                    <dt>Architecture</dt>
                                    <dd>Your module boundaries</dd>
                                </div>
                                <div>
                                    <dt>Deployment</dt>
                                    <dd>Your infrastructure</dd>
                                </div>
                                <div>
                                    <dt>Operations</dt>
                                    <dd>Your upgrade and recovery plan</dd>
                                </div>
                            </dl>
                            <Link
                                className="mt-6 inline-flex items-center gap-2 font-medium hover:underline"
                                href="/docs/guides/deployment"
                            >
                                See deployment options
                                <ArrowRight size={17} />
                            </Link>
                        </div>
                    </section>
                </div>

                {/* Act IX — Proof */}
                <section
                    id="act-proof"
                    className="bg-foreground text-background"
                    aria-labelledby="proof-heading"
                >
                    <div className="shell grid gap-10 py-20 lg:grid-cols-2 lg:gap-20">
                        <div>
                            <h2 id="proof-heading" className="font-display text-5xl">
                                {PRIMARY_STATEMENTS.proof}
                            </h2>
                            <p className="my-5 max-w-md leading-relaxed">
                                The published framework is {PUBLISHED_FRAMEWORK_VERSION}. Check
                                which providers were exercised against live services, which used
                                mocks and which still need verification in your environment.
                            </p>
                            <Link
                                className="underline underline-offset-4"
                                href="/docs/reference/trust"
                            >
                                Inspect releases and verification
                            </Link>
                        </div>
                        <div className="border-t border-current/30 pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12">
                            <h2 className="font-display text-5xl">Make the first change</h2>
                            <p className="my-5 max-w-md leading-relaxed">
                                Run the catalog service locally. Change the response to describe
                                your first class. No database or cloud account required.
                            </p>
                            <Link
                                className="inline-flex items-center gap-2 underline underline-offset-4"
                                href="/docs/getting-started/quickstart"
                            >
                                Start with the quickstart <ArrowRight size={18} />
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Act X — The Invitation + Manifesto */}
                <section
                    id="act-invitation"
                    className="shell border-b py-section"
                    aria-labelledby="invitation-heading"
                >
                    <h2
                        id="invitation-heading"
                        className="font-display text-[clamp(2.6rem,7.5vw,8rem)] leading-none tracking-tight"
                    >
                        {PRIMARY_STATEMENTS.invitation}
                    </h2>
                    <p className="mt-6 max-w-2xl text-xl leading-relaxed text-muted-foreground">
                        {PRIMARY_STATEMENTS.closing}
                    </p>
                    <div className="mt-8 flex flex-wrap gap-3">
                        <Button size="lg" asChild>
                            <Link href="/docs/getting-started/quickstart">
                                Install and run <ArrowRight />
                            </Link>
                        </Button>
                        <Button size="lg" variant="outline" asChild>
                            <Link href="/docs">Read the documentation</Link>
                        </Button>
                        <Link
                            className="self-center px-3 py-3 underline underline-offset-4"
                            href="/docs/guides/ai-builders"
                        >
                            AI-assisted onboarding
                        </Link>
                        <a
                            className="self-center py-3 underline underline-offset-4 sm:ml-auto"
                            href="#manifesto"
                        >
                            Read the manifesto ↓
                        </a>
                    </div>
                </section>

                <Manifesto />
            </main>
            <Footer />
        </>
    )
}
