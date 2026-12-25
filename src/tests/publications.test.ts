import { describe, expect, it } from "bun:test"
import { ECOSYSTEM } from "@/config/ecosystem"
import {
    CRATE_PUBLICATIONS,
    PUBLICATION_CAPTURED_AT,
    PUBLICATIONS,
    PUBLISHED_FRAMEWORK_VERSION,
    type PublicationSnapshot,
    REPOSITORY_PUBLICATIONS,
    VERSION_LINES,
    validatePublicationSnapshot,
    WORKSPACE_RELEASE_TAG,
} from "@/config/publications"

function problemsFor(mutate: (snapshot: PublicationSnapshot) => void): string[] {
    const snapshot = structuredClone(PUBLICATIONS)
    mutate(snapshot)
    return validatePublicationSnapshot(
        snapshot,
        ECOSYSTEM.repositories.map((repository) => repository.name),
    )
}

describe("publication snapshot", () => {
    it("records a valid capture timestamp", () => {
        expect(Number.isNaN(Date.parse(PUBLICATION_CAPTURED_AT))).toBe(false)
    })

    it("matches every pinned repository to its remote HEAD", () => {
        const pins = new Map(
            ECOSYSTEM.provenance.revisions.map((revision) => [revision.name, revision.revision]),
        )
        for (const repository of REPOSITORY_PUBLICATIONS) {
            expect(repository.visibility, repository.name).toBe("public")
            expect(repository.default_branch, repository.name).toBe("master")
            expect(repository.remote_head, repository.name).toBe(pins.get(repository.name) ?? "")
        }
    })

    it("keeps the published crates.io line distinct from the workspace line", () => {
        const axvora = CRATE_PUBLICATIONS.find((crate) => crate.name === "axvora")
        expect(axvora?.max_version).toBe(PUBLISHED_FRAMEWORK_VERSION)
        expect(
            axvora?.versions.some(
                (version) => version.version === PUBLISHED_FRAMEWORK_VERSION && !version.yanked,
            ),
        ).toBe(true)
        expect(WORKSPACE_RELEASE_TAG).toMatch(/^v\d+\.\d+\.\d+/)
        expect(VERSION_LINES.workspace).toBe(ECOSYSTEM.framework.version)
        expect(VERSION_LINES.published).toBe(PUBLISHED_FRAMEWORK_VERSION)
    })

    it("accepts the committed snapshot", () => {
        expect(
            validatePublicationSnapshot(
                PUBLICATIONS,
                ECOSYSTEM.repositories.map((repository) => repository.name),
            ),
        ).toEqual([])
    })
})

describe("publication snapshot validation", () => {
    it("detects a missing repository entry", () => {
        expect(
            problemsFor((snapshot) => {
                snapshot.repositories.pop()
            }),
        ).toEqual(expect.arrayContaining([expect.stringContaining("no publication entry")]))
    })

    it("detects a duplicate crate entry", () => {
        const first = PUBLICATIONS.crates[0]
        expect(first).toBeDefined()
        expect(
            problemsFor((snapshot) => {
                if (first) snapshot.crates.push(structuredClone(first))
            }),
        ).toEqual(expect.arrayContaining([expect.stringContaining("duplicate crate entry")]))
    })

    it("detects a max_version that was never published", () => {
        expect(
            problemsFor((snapshot) => {
                const crate = snapshot.crates[0]
                if (crate) crate.max_version = "9.9.9"
            }),
        ).toEqual(expect.arrayContaining([expect.stringContaining("not a published version")]))
    })

    it("detects an invalid capture timestamp", () => {
        expect(
            problemsFor((snapshot) => {
                snapshot.captured_at = "not-a-date"
            }),
        ).toEqual(expect.arrayContaining([expect.stringContaining("not a timestamp")]))
    })

    it("detects a missing crate marked as published", () => {
        expect(
            problemsFor((snapshot) => {
                const crate = snapshot.crates[0]
                if (crate) {
                    crate.found = false
                    crate.max_version = "1.0.0"
                }
            }),
        ).toEqual(expect.arrayContaining([expect.stringContaining("marked missing")]))
    })
})
