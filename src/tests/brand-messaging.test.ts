import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import {
    EMOTIONAL_CATEGORY,
    FORBIDDEN_FACTUAL_CLAIM_PATTERNS,
    FUNCTIONAL_CATEGORY,
    HOMEPAGE_ACT_ORDER,
    PRIMARY_HERO,
    PRIMARY_HERO_SUPPORT,
    PRIMARY_STATEMENTS,
    RAW_ENERGY_HERO,
    RAW_ENERGY_MANIFESTO,
    RAW_ENERGY_SUPPORT,
} from "@/config/brand-messaging"

const root = join(import.meta.dirname, "../..")

function read(path: string): string {
    return readFileSync(join(root, path), "utf8")
}

describe("brand messaging anchors", () => {
    it("preserves the primary homepage hero verbatim", () => {
        expect(PRIMARY_HERO).toEqual([
            "You have the idea.",
            "AI helps you build it.",
            "AXVORA gives it a foundation.",
        ])
        expect(PRIMARY_HERO_SUPPORT).toMatch(/Rust application foundation/)
        expect(FUNCTIONAL_CATEGORY).toBe("Rust application foundation")
        expect(EMOTIONAL_CATEGORY).toBe("Creative Infrastructure")
    })

    it("carries the RAW ENERGY hero above the signature statement", () => {
        expect(RAW_ENERGY_HERO).toEqual(["BUILD MORE.", "WASTE LESS.", "OWN EVERYTHING."])
        expect(RAW_ENERGY_SUPPORT).toBe("The world needs more ideas. Not more infrastructure.")
        expect(RAW_ENERGY_MANIFESTO).toEqual([
            "UNLIMITED IDEAS.",
            "FINITE RESOURCES.",
            "ENGINEER ACCORDINGLY.",
        ])
        const landing = read("src/components/features/landing/_PageLanding.tsx")
        expect(landing).toContain("RAW_ENERGY_HERO")
        // Hero visual may be ComputationalEnergy or the concurrent HeroVisual WIP.
        expect(/ComputationalEnergy|HeroVisual/.test(landing)).toBe(true)
    })

    it("keeps each primary statement available for distinct contexts", () => {
        expect(PRIMARY_STATEMENTS.campaign.line1).toBe("The world needs more ideas.")
        expect(PRIMARY_STATEMENTS.value.line1).toMatch(/applications have in common/)
        expect(PRIMARY_STATEMENTS.ai.line1).toMatch(/writing code easier/)
        expect(PRIMARY_STATEMENTS.architecture).toBe("Ambition above. Engineering below.")
        expect(PRIMARY_STATEMENTS.ownership).toMatch(/Your future/)
        expect(PRIMARY_STATEMENTS.closing).toBe("Build forward. Not from scratch.")
        expect(PRIMARY_STATEMENTS.proof).toBe("Trust what you can verify.")
        expect(HOMEPAGE_ACT_ORDER).toHaveLength(10)
    })

    it("ships the hero and non-hero primaries through the landing page module", () => {
        const landing = read("src/components/features/landing/_PageLanding.tsx")
        expect(landing).toContain("PRIMARY_HERO")
        expect(landing).toContain("PRIMARY_STATEMENTS")
        expect(landing).toContain("act-imagination")
        expect(landing).toContain("act-hidden-cost")
        expect(landing).toContain('id="inside"')
        expect(landing).toContain('data-act="reveal"')
        expect(landing).toContain("act-ai-era")
        expect(landing).toContain("act-engineering")
        expect(landing).toContain("act-security")
        expect(landing).toContain("act-evolution")
        expect(landing).toContain("act-ownership")
        expect(landing).toContain("act-proof")
        expect(landing).toContain("act-invitation")
        expect(landing).toContain("<Manifesto")
    })

    it("keeps manifesto content on the dedicated component", () => {
        const manifesto = read("src/components/features/landing/Manifesto.tsx")
        expect(manifesto).toContain("Everything extraordinary begins with an idea.")
        expect(manifesto).toContain("generating infrastructure faster is still generating")
        expect(manifesto).toContain("PRIMARY_STATEMENTS.tagline")
        expect(PRIMARY_STATEMENTS.tagline).toBe("A foundation for human ambition.")
    })

    it("rejects forbidden factual guarantee patterns in shipped landing and AI Builders copy", () => {
        const surfaces = [
            read("src/components/features/landing/_PageLanding.tsx"),
            read("src/components/features/landing/Manifesto.tsx"),
            read("src/components/features/landing/Ideas.tsx"),
            read("src/components/features/landing/TopologyStory.tsx"),
            read("src/content/en/guides/ai-builders.mdx"),
            read("src/content/en/reference/trust.mdx"),
        ].join("\n")
        for (const pattern of FORBIDDEN_FACTUAL_CLAIM_PATTERNS) {
            expect(surfaces.match(pattern), String(pattern)).toBeNull()
        }
    })

    it("ships scroll-driven scene classes and experience markers without scroll hijacking", () => {
        const story = read("src/styles/story.css")
        const landing = read("src/components/features/landing/_PageLanding.tsx")
        expect(story).toContain("animation-timeline: view()")
        expect(story).toContain("prefers-reduced-motion")
        // No scroll hijacking (page/body locks). Line-mask overflow is allowed.
        expect(story).not.toMatch(/body\s*\{[^}]*overflow:\s*hidden/)
        expect(story).not.toContain("overflow: clip scroll")
        expect(landing).toContain('data-experience="birth-of-an-idea"')
        expect(landing).toContain('data-experience="ai-engineering-journey"')
        expect(landing).toContain('data-experience="security-made-visible"')
        expect(landing).toContain("scene-rise")
        expect(landing).toContain("scene-kinetic")
    })
})
