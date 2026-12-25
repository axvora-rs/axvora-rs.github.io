import { PRIMARY_HERO, PRIMARY_STATEMENTS, RAW_ENERGY_MANIFESTO } from "@/config/brand-messaging"

const beats = [
    "Everything extraordinary begins with an idea.",
    "An idea for a better business. A better experience. A solution nobody has built before.",
    "But somewhere between imagination and reality, creation becomes engineering.",
    "Databases. Authentication. Authorization. Security. Infrastructure. Integration. Deployment.",
    "Necessary work. But rarely the reason you started building.",
    "Then came AI. Suddenly, more people could turn their imagination into software.",
    "But generating infrastructure faster is still generating infrastructure.",
    "So we asked a different question.",
    "What if you didn’t have to start from zero?",
    "What if the engineering behind your application could already be there?",
    "What if your AI could build on existing capabilities instead of reinventing them?",
    "What if every new application could begin with the experience of the ones that came before?",
    "We believe your creativity deserves more. More time to explore. More freedom to experiment. More resources to innovate.",
    "That’s why we invest in the foundations. In the engineering that happens beneath the surface. In the reusable capabilities that humans and AI can build upon.",
    "Not to replace your creativity. To give it a stronger foundation.",
    "That’s why we built AXVORA.",
] as const

export default function Manifesto() {
    return (
        <section
            id="manifesto"
            className="scene shell scroll-mt-nav-h overflow-hidden py-section"
            aria-labelledby="manifesto-heading"
            data-experience="manifesto"
        >
            <p className="mono-label text-signal">AXVORA / Manifesto</p>
            <h2
                id="manifesto-heading"
                className="editorial-reveal mt-4 max-w-3xl font-display text-display"
            >
                {PRIMARY_STATEMENTS.tagline}
            </h2>
            <div className="manifesto-lines mt-16">
                {[0, 5, 8, 12].map((start, i, starts) => (
                    <div className="manifesto-passage" key={start}>
                        {beats.slice(start, starts[i + 1]).map((line) => (
                            <p key={line} className="overflow-clip">
                                <span className="manifesto-beat block">{line}</span>
                            </p>
                        ))}
                    </div>
                ))}
            </div>
            <div className="editorial-reveal mt-16 border-t pt-12 font-display text-display">
                {PRIMARY_HERO.map((line, i) => (
                    <p key={line} className={i === 1 ? "imprint italic text-signal" : "imprint"}>
                        {line}
                    </p>
                ))}
            </div>
            <p className="mt-12 max-w-xl text-lg leading-relaxed text-muted-foreground">
                The engineering is shared. The possibilities are yours. The future is what you
                build.
            </p>
            <p className="mt-10 font-display text-title">
                AXVORA.
                <br />
                {PRIMARY_STATEMENTS.tagline}
            </p>
            <div className="mt-20 border-t pt-12">
                <p className="mono-label text-signal">Raw Energy</p>
                {RAW_ENERGY_MANIFESTO.map((line, i) => (
                    <p
                        key={line}
                        className={`font-display text-display font-bold uppercase ${
                            i === 1 ? "text-muted-foreground" : ""
                        }`}
                    >
                        {line}
                    </p>
                ))}
                <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted-foreground">
                    The future belongs to those who build better, not simply more. Build for the
                    future — not at its expense.
                </p>
            </div>
            <h3 className="manifesto-signature font-display leading-none tracking-tight">
                <span className="block overflow-clip">
                    <span className="editorial-reveal block">
                        {PRIMARY_STATEMENTS.campaign.line1}
                    </span>
                </span>
                <span className="block overflow-clip">
                    <em className="editorial-reveal block text-signal">
                        {PRIMARY_STATEMENTS.campaign.line2}
                    </em>
                </span>
            </h3>
        </section>
    )
}
