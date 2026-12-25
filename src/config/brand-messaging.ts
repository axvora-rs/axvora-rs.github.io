/**
 * Canonical brand anchors for the website experience.
 * Editorial source of truth also lives in docs/product-strategy.md.
 * Factual product claims must stay aligned with docs/product-evidence.md.
 */

export const PRIMARY_HERO = [
    "You have the idea.",
    "AI helps you build it.",
    "AXVORA gives it a foundation.",
] as const

export const PRIMARY_HERO_SUPPORT =
    "An open-source Rust application foundation designed to help developers and AI-assisted creators turn ideas into software without repeatedly reinventing the infrastructure behind them."

/**
 * RAW ENERGY hero (above the fold). The PRIMARY_HERO lines above remain the
 * signature statement, carried in the hero signature line and the manifesto
 * imprint — one voice, clear hierarchy, no repetition.
 */
export const RAW_ENERGY_HERO = ["BUILD MORE.", "WASTE LESS.", "OWN EVERYTHING."] as const

export const RAW_ENERGY_SUPPORT = "The world needs more ideas. Not more infrastructure."

export const RAW_ENERGY_MANIFESTO = [
    "UNLIMITED IDEAS.",
    "FINITE RESOURCES.",
    "ENGINEER ACCORDINGLY.",
] as const

const SUSTAINABILITY_STATEMENTS = {
    future: "Build for the future. Not at its expense.",
    lessInfrastructure: "Less infrastructure. More imagination.",
    innovation: "More innovation. Less waste.",
    purpose: "Engineering with purpose. Building with responsibility.",
    foundations: "The future deserves better foundations.",
} as const
void SUSTAINABILITY_STATEMENTS

/** Primary brand statements outside the hero — each needs its own context. */
export const PRIMARY_STATEMENTS = {
    campaign: {
        line1: "The world needs more ideas.",
        line2: "Not more infrastructure.",
    },
    value: {
        line1: "We build what applications have in common.",
        line2: "So you can build what makes yours different.",
    },
    ai: {
        line1: "AI made writing code easier.",
        line2: "We’re making less of it necessary.",
    },
    architecture: "Ambition above. Engineering below.",
    evolution: {
        line1: "Build for the idea you have today.",
        line2: "On a foundation designed for the ideas you haven’t had yet.",
    },
    ownership: "Your code. Your architecture. Your infrastructure. Your future.",
    closing: "Build forward. Not from scratch.",
    security: {
        line1: "Security shouldn’t be an afterthought.",
        line2: "It should be where you begin.",
    },
    proof: "Trust what you can verify.",
    invitation: "What will you build?",
    tagline: "A foundation for human ambition.",
} as const

export const FUNCTIONAL_CATEGORY = "Rust application foundation"
export const EMOTIONAL_CATEGORY = "Creative Infrastructure"

/** Phrases that must not appear as factual guarantees in shipped product copy. */
export const FORBIDDEN_FACTUAL_CLAIM_PATTERNS = [
    /guaranteed?\s+token\s+savings?/i,
    /\d+\s*%\s*(token|time|cost)\s+sav/i,
    /universal\s+security/i,
    /automatic\s+compliance/i,
    /effortless\s+distributed/i,
    /production[- ]ready(?!\s+evidence)/i,
    /enterprise[- ]grade\s+security/i,
] as const

export type HomepageActId =
    | "imagination"
    | "hidden-cost"
    | "reveal"
    | "ai-era"
    | "engineering"
    | "security"
    | "evolution"
    | "ownership"
    | "proof"
    | "invitation"

export const HOMEPAGE_ACT_ORDER: readonly HomepageActId[] = [
    "imagination",
    "hidden-cost",
    "reveal",
    "ai-era",
    "engineering",
    "security",
    "evolution",
    "ownership",
    "proof",
    "invitation",
] as const
