import { describe, expect, it } from "bun:test"
import { type CapabilityInput, PROVIDER_MAP, TOPOLOGIES } from "@/config/capabilities"
import { validateCapabilities } from "@/config/capability-validation"
import {
    CARGO_METADATA,
    CLI_COMMANDS,
    cargoPackage,
    ECOSYSTEM,
    FACADE_DEPENDENCIES,
    FACADE_FEATURES,
    PACKAGE_COUNT,
    REPOSITORIES,
    TARGET_ORG,
    UNRELEASED_CLI_COMMANDS,
} from "@/config/ecosystem"
import { ECOSYSTEM_REPOSITORIES, REPOSITORY_GROUPS } from "@/config/repositories"
import { DOCS_VERSION, FRAMEWORK_VERSION } from "@/lib/versions"
import pkg from "../../package.json"

const SEMVER = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/

describe("generated ecosystem metadata", () => {
    it("records traceable provenance", () => {
        expect(ECOSYSTEM.provenance.manifest.schema).toBe("axvora-migration-manifest/v1")
        expect(ECOSYSTEM.provenance.manifest.sha256).toMatch(/^[0-9a-f]{64}$/)
        expect(ECOSYSTEM.provenance.cargo_command).toContain("cargo metadata")
        expect(ECOSYSTEM.provenance.website_package.version).toBe(pkg.version)
        expect(ECOSYSTEM.provenance.revisions.length).toBeGreaterThan(0)
    })

    it("keeps repository identity under the manifest organization", () => {
        expect(TARGET_ORG).toBe("axvora-rs")
        for (const repository of REPOSITORIES) {
            expect(repository.url).toMatch(new RegExp(`^https://github\\.com/${TARGET_ORG}/`))
        }
    })

    it("matches the facade version and the documentation release", () => {
        const axvora = cargoPackage("axvora")
        expect(axvora).toBeDefined()
        expect(FRAMEWORK_VERSION).toBe(axvora?.version ?? "")
        expect(DOCS_VERSION).toBe(pkg.version)
        expect(FRAMEWORK_VERSION).toMatch(SEMVER)
        expect(DOCS_VERSION).toMatch(SEMVER)
    })

    it("counts every recorded package once", () => {
        const names = CARGO_METADATA.repositories.flatMap((repository) =>
            repository.packages.map((pkg) =>
                pkg.publishable ? pkg.name : `${repository.name}/${pkg.name}`,
            ),
        )
        expect(new Set(names).size).toBe(names.length)
        expect(PACKAGE_COUNT).toBe(names.length)
        expect(ECOSYSTEM.totals.packages).toBe(names.length)
    })

    it("does not resolve an ambiguous private name to an arbitrary workspace", () => {
        const packages = REPOSITORIES.flatMap((repo) => repo.packages)
        const repeated = packages.filter((pkg) =>
            packages.some((other) => other !== pkg && other.name === pkg.name),
        )
        for (const pkg of repeated) {
            expect(pkg.publishable).toBe(false)
            expect(cargoPackage(pkg.name)).toBeUndefined()
        }
    })

    it("records a CLI inventory with unique command paths", () => {
        expect(CLI_COMMANDS.length).toBeGreaterThan(0)
        const paths = CLI_COMMANDS.map((command) => command.path)
        expect(new Set(paths).size).toBe(paths.length)
        for (const command of CLI_COMMANDS) {
            expect(command.usage).toContain("axvora")
            expect(command.options).toEqual([...command.options].sort())
        }
    })

    it("keeps unreleased commands out of the released inventory", () => {
        if (!ECOSYSTEM.cli?.worktree_dirty) expect(UNRELEASED_CLI_COMMANDS).toEqual([])
        expect(CLI_COMMANDS.map((c) => c.path)).toEqual(
            expect.arrayContaining(["add", "crypto", "deploy"]),
        )
        const released = new Set(CLI_COMMANDS.map((command) => command.path))
        for (const command of UNRELEASED_CLI_COMMANDS) {
            expect(released.has(command), command).toBe(false)
        }
    })
})

describe("repository presentation", () => {
    it("categorises every ecosystem repository exactly once", () => {
        expect(ECOSYSTEM_REPOSITORIES.map((repository) => repository.name)).toEqual(
            REPOSITORIES.map((repository) => repository.name),
        )
        const groups = new Set(REPOSITORY_GROUPS.map((group) => group.id))
        for (const repository of ECOSYSTEM_REPOSITORIES) {
            expect(groups.has(repository.group), repository.name).toBe(true)
        }
    })
})

describe("capability catalog validation", () => {
    const context = {
        features: FACADE_FEATURES,
        hasCrate: (name: string) => cargoPackage(name) !== undefined,
        isFacadeDependency: (name: string) => FACADE_DEPENDENCIES.includes(name),
    }

    it("accepts the shipped catalog", () => {
        expect(
            validateCapabilities(
                [
                    {
                        id: "example",
                        name: "Example",
                        summary: "Example capability.",
                        maturity: "initial",
                        landing: true,
                        crates: ["axvora-core"],
                        features: ["api"],
                        providerRows: [{ id: "row", label: "row", providers: [{ label: "Axum" }] }],
                    },
                ],
                context,
            ),
        ).toEqual([])
    })

    it("reports unknown crates, unknown features and duplicate ownership", () => {
        const invalid: CapabilityInput[] = [
            {
                id: "first",
                name: "First",
                summary: "First.",
                maturity: "initial",
                landing: true,
                crates: ["axvora-core"],
                features: ["api"],
                providerRows: [
                    { id: "row", label: "row", providers: [{ label: "P", feature: "api" }] },
                ],
            },
            {
                id: "second",
                name: "Second",
                summary: "Second.",
                maturity: "initial",
                landing: true,
                crates: ["axvora-core", "axvora-not-a-crate"],
                features: ["not-a-feature"],
                providerRows: [
                    { id: "row", label: "row", providers: [{ label: "P", feature: "nope" }] },
                ],
            },
            {
                id: "third",
                name: "Third",
                summary: "Third.",
                maturity: "initial",
                landing: true,
                crates: [],
                features: [],
                providerRows: [],
            },
        ]
        const problems = validateCapabilities(invalid, context)
        expect(problems).toEqual(
            expect.arrayContaining([
                expect.stringContaining("crate axvora-core is in both first and second"),
                expect.stringContaining("unknown crate axvora-not-a-crate"),
                expect.stringContaining("unknown facade feature not-a-feature"),
                expect.stringContaining("unknown facade feature nope"),
                expect.stringContaining("landing capability third has no facade features"),
            ]),
        )
    })

    it("only references installed provider features", () => {
        const features = PROVIDER_MAP.flatMap((row) =>
            row.providers.flatMap((provider) => (provider.feature ? [provider.feature] : [])),
        )
        expect(features.length).toBeGreaterThan(0)
        for (const feature of features) expect(FACADE_FEATURES.has(feature), feature).toBe(true)
    })

    it("has unique topology ids", () => {
        const ids = TOPOLOGIES.map((topology) => topology.id)
        expect(new Set(ids).size).toBe(ids.length)
    })
})
