import { describe, expect, it } from "bun:test"
import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { renderToStaticMarkup } from "react-dom/server"
import {
    ArchitectureDiagram,
    CapabilityLayersDiagram,
    CrateDependencyDiagram,
    ProviderMapDiagram,
} from "@/components/features/docs/diagrams/architecture"
import { ServiceCallDiagram } from "@/components/features/docs/diagrams/communication"
import {
    CAPABILITY_GROUPS,
    CARGO_METADATA,
    COMPOSITION_TRACKS,
    cargoPackage,
    FACADE_DEPENDENCIES,
    FACADE_FEATURES,
    HOST_DEPENDENCIES,
    PACKAGE_COUNT,
    PROVIDER_MAP,
    REPOSITORIES,
    repositoryOf,
    TOPOLOGIES,
} from "@/components/features/docs/diagrams/data"
import {
    RequestLifecycleDiagram,
    ServiceGraphDiagram,
    StartupSequenceDiagram,
    TopologyDiagram,
} from "@/components/features/docs/diagrams/lifecycle"
import { RepositoryMapDiagram } from "@/components/features/docs/diagrams/repositories"
import { SecurityBoundaryDiagram } from "@/components/features/docs/diagrams/security"
import { ECOSYSTEM_REPOSITORIES, EXTERNAL_AXVORA_PACKAGES } from "@/config/repositories"

const DIAGRAMS = [
    ["architecture", ArchitectureDiagram],
    ["capability layers", CapabilityLayersDiagram],
    ["crate dependencies", CrateDependencyDiagram],
    ["provider relationships", ProviderMapDiagram],
    ["typed service call", ServiceCallDiagram],
    ["request lifecycle", RequestLifecycleDiagram],
    ["service graph", ServiceGraphDiagram],
    ["startup and shutdown", StartupSequenceDiagram],
    ["deployment topologies", TopologyDiagram],
    ["repository map", RepositoryMapDiagram],
    ["security boundaries", SecurityBoundaryDiagram],
] as const

const SEMVER = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/

describe("diagram markup", () => {
    it.each(DIAGRAMS)("%s is a labelled, static figure", (_name, Diagram) => {
        const html = renderToStaticMarkup(<Diagram />)

        expect(html).toContain("<figure")
        expect(html).toContain("aria-label=")
        expect(html).toContain("<figcaption")
        expect(html).toContain("sr-only")
        // Static server-rendered output: nothing to tab to, no client handlers.
        expect(html).not.toMatch(/<button|<a\s|tabindex|onclick/i)
        // Connector SVG is decorative; it must never reach the accessibility tree.
        expect(html).not.toMatch(/<svg(?![^>]*aria-hidden)/)
        // Static diagrams do not animate, so reduced-motion preference needs no handling.
        expect(html).not.toMatch(/animate-|a-slide|a-pop|a-float/)
    })

    it("keeps connector labels readable while hiding connector geometry", () => {
        const container = document.createElement("div")
        container.innerHTML = renderToStaticMarkup(<CrateDependencyDiagram />)

        const label = [...container.querySelectorAll("span")].find(
            (element) => element.textContent === "depends on",
        )
        expect(label).toBeDefined()
        expect(label?.closest('[aria-hidden="true"]')).toBeNull()

        for (const svg of container.querySelectorAll("svg")) {
            expect(svg.getAttribute("aria-hidden")).toBe("true")
        }
    })
})

describe("server rendering", () => {
    it("keeps every diagram component static and free of client hooks", () => {
        const directory = path.resolve("src/components/features/docs/diagrams")
        const files = readdirSync(directory).filter((file) => file.endsWith(".tsx"))
        expect(files.length).toBeGreaterThan(0)

        for (const file of files) {
            const source = readFileSync(path.join(directory, file), "utf8")
            expect(source, file).not.toContain('"use client"')
            expect(source, file).not.toMatch(/use(State|Effect|Ref|Reducer|LayoutEffect)\(/)
            expect(source, file).not.toContain("dangerouslySetInnerHTML")
        }
    })
})

describe("cargo metadata integrity", () => {
    it("is deterministic and sorted", () => {
        expect(CARGO_METADATA.format).toBe(2)
        expect(CARGO_METADATA.command).toContain("cargo metadata")
        expect(CARGO_METADATA.repositories.map((repository) => repository.name)).toEqual(
            ECOSYSTEM_REPOSITORIES.map((repository) => repository.name),
        )

        for (const repository of CARGO_METADATA.repositories) {
            const names = repository.packages.map((cargoPackage) => cargoPackage.name)
            expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)))
            for (const cargoPackage of repository.packages) {
                expect(cargoPackage.version).toMatch(SEMVER)
                expect(cargoPackage.features).toEqual([...cargoPackage.features].sort())
                expect(cargoPackage.dependencies).toEqual([...cargoPackage.dependencies].sort())
            }
        }
    })

    it("keeps publishable names unique globally and private names unique per workspace", () => {
        const names = CARGO_METADATA.repositories.flatMap((repository) =>
            repository.packages.map((pkg) =>
                pkg.publishable ? pkg.name : `${repository.name}/${pkg.name}`,
            ),
        )
        expect(new Set(names).size).toBe(names.length)
        expect(PACKAGE_COUNT).toBe(names.length)
    })

    it("gives every declared repository a metadata entry", () => {
        for (const repository of ECOSYSTEM_REPOSITORIES) {
            expect(
                CARGO_METADATA.repositories.some((entry) => entry.name === repository.name),
                repository.name,
            ).toBe(true)
        }
    })

    it("resolves documented crates to their actual repository", () => {
        for (const group of CAPABILITY_GROUPS) {
            for (const crate of group.crates) {
                expect(cargoPackage(crate), crate).toBeDefined()
                expect(repositoryOf(crate), crate).toBeDefined()
            }
        }
        for (const track of COMPOSITION_TRACKS) {
            for (const crate of track.contracts) {
                expect(cargoPackage(crate), crate).toBeDefined()
            }
        }
        expect(repositoryOf("axvora-host")).toBe("runtime")
        expect(repositoryOf("axvora-core")).toBe("foundation")
    })

    it("resolves every documented feature on the facade", () => {
        const features = [
            ...COMPOSITION_TRACKS.flatMap((track) => [track.feature, ...track.providerFeatures]),
            ...PROVIDER_MAP.flatMap((row) =>
                row.providers.flatMap((provider) => (provider.feature ? [provider.feature] : [])),
            ),
        ]
        expect(features.length).toBeGreaterThan(0)
        for (const feature of features) {
            expect(FACADE_FEATURES.has(feature), feature).toBe(true)
        }
    })

    it("only leaves documented external Axvora crates unresolved", () => {
        const known = new Set(
            CARGO_METADATA.repositories.flatMap((repository) =>
                repository.packages.map((cargoPackage) => cargoPackage.name),
            ),
        )
        const unresolved = new Set(
            CARGO_METADATA.repositories
                .flatMap((repository) =>
                    repository.packages.flatMap((cargoPackage) => cargoPackage.dependencies),
                )
                .filter((dependency) => !known.has(dependency)),
        )
        expect([...unresolved].sort()).toEqual([...EXTERNAL_AXVORA_PACKAGES].sort())
    })

    it("keeps the documented dependency direction", () => {
        expect(HOST_DEPENDENCIES).toContain("axvora-core")
        expect(FACADE_DEPENDENCIES).toContain("axvora-host")
        for (const group of CAPABILITY_GROUPS) {
            for (const crate of group.crates) {
                expect(FACADE_DEPENDENCIES, crate).toContain(crate)
            }
        }
    })

    it("never lets framework crates depend on the facade", () => {
        const dependents = CARGO_METADATA.repositories.flatMap((repository) =>
            repository.packages
                .filter((cargoPackage) => cargoPackage.dependencies.includes("axvora"))
                .map((cargoPackage) => ({ repository: repository.name, name: cargoPackage.name })),
        )
        expect(dependents.length).toBeGreaterThan(0)
        for (const dependent of dependents) {
            expect(dependent.repository, dependent.name).toBe("integration")
        }
        expect(FACADE_DEPENDENCIES).not.toContain("axvora-service-catalog")
    })
})

describe("diagram data", () => {
    it("has unique repository identities", () => {
        const names = REPOSITORIES.map((repository) => repository.name)
        expect(new Set(names).size).toBe(names.length)
    })

    it("gives every capability group a unique id and at least one crate", () => {
        const ids = CAPABILITY_GROUPS.map((group) => group.id)
        expect(new Set(ids).size).toBe(ids.length)
        for (const group of CAPABILITY_GROUPS) {
            expect(group.crates.length).toBeGreaterThan(0)
        }
    })

    it("has unique crates across capability groups", () => {
        const crates = CAPABILITY_GROUPS.flatMap((group) => group.crates)
        expect(new Set(crates).size).toBe(crates.length)
    })

    it("lists at least one provider per capability", () => {
        for (const row of PROVIDER_MAP) {
            expect(row.providers.length).toBeGreaterThan(0)
        }
    })

    it("has unique topology ids", () => {
        const ids = TOPOLOGIES.map((topology) => topology.id)
        expect(new Set(ids).size).toBe(ids.length)
    })
})
