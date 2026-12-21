import { describe, expect, it } from "vitest"
import { cargoPackage } from "@/components/features/docs/diagrams/data"
import { DOCS_VERSION, FRAMEWORK_VERSION } from "@/lib/versions"
import pkg from "../../package.json"

const SEMVER = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/

describe("version identity", () => {
    it("takes the framework version from Cargo metadata", () => {
        expect(FRAMEWORK_VERSION).toBe(cargoPackage("axvora")?.version)
    })

    it("takes the documentation version from package.json", () => {
        expect(DOCS_VERSION).toBe(pkg.version)
    })

    it("exposes semver strings", () => {
        expect(FRAMEWORK_VERSION).toMatch(SEMVER)
        expect(DOCS_VERSION).toMatch(SEMVER)
    })
})
