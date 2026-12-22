/* ---------------------------------------------------------------------------
 * Publication metadata adapter.
 *
 * `src/lib/generated/publications.json` is captured from crates.io and the
 * GitHub API by `scripts/sync-publication-metadata.ts`. It records what is
 * actually published (crate versions) separately from what is tagged in the
 * repositories (workspace releases), so the site can label both without
 * pretending one is the other.
 * ------------------------------------------------------------------------- */
import { z } from "zod"
import snapshot from "@/lib/generated/publications.json"
import { ECOSYSTEM } from "./ecosystem"

const SEMVER = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/
const REVISION = /^[0-9a-f]{40}$/

const crateSchema = z.strictObject({
    name: z.string().min(1),
    found: z.boolean(),
    max_version: z.string().regex(SEMVER).nullable(),
    versions: z.array(
        z.strictObject({
            version: z.string().regex(SEMVER),
            created_at: z.string().min(1),
            yanked: z.boolean(),
        }),
    ),
})

const releaseSchema = z.strictObject({
    tag: z.string().min(1),
    published_at: z.string().nullable(),
    draft: z.boolean(),
    prerelease: z.boolean(),
})

const repositorySchema = z.strictObject({
    name: z.string().min(1),
    url: z.url(),
    visibility: z.enum(["public", "private"]),
    default_branch: z.string().min(1),
    remote_head: z.string().regex(REVISION).nullable(),
    pushed_at: z.string().nullable(),
    releases: z.array(releaseSchema),
})

const snapshotSchema = z.strictObject({
    format: z.literal(1),
    generated_by: z.literal("scripts/sync-publication-metadata.ts"),
    captured_at: z.string().min(1),
    sources: z.strictObject({
        crates_io: z.string().min(1),
        github: z.string().min(1),
    }),
    crates: z.array(crateSchema),
    repositories: z.array(repositorySchema).min(1),
})

export type PublicationSnapshot = z.infer<typeof snapshotSchema>

/** Returns every inconsistency instead of stopping at the first one. */
export function validatePublicationSnapshot(
    value: PublicationSnapshot,
    expectedRepositories: string[],
): string[] {
    const problems: string[] = []
    if (Number.isNaN(Date.parse(value.captured_at))) {
        problems.push(`captured_at is not a timestamp: ${value.captured_at}`)
    }
    validateCrates(value.crates, problems)
    validateRepositories(value.repositories, expectedRepositories, problems)
    return problems
}

function validateCrates(crates: PublicationSnapshot["crates"], problems: string[]): void {
    const crateNames = new Set<string>()
    for (const crate of crates) {
        if (crateNames.has(crate.name)) problems.push(`duplicate crate entry: ${crate.name}`)
        crateNames.add(crate.name)
        if (!crate.found && (crate.max_version || crate.versions.length > 0)) {
            problems.push(`crate ${crate.name} is marked missing but has versions`)
        }
        if (crate.max_version) {
            const published = crate.versions.some(
                (version) => version.version === crate.max_version && !version.yanked,
            )
            if (!published) {
                problems.push(`crate ${crate.name} max_version is not a published version`)
            }
        }
    }
}

function validateRepositories(
    repositories: PublicationSnapshot["repositories"],
    expectedRepositories: string[],
    problems: string[],
): void {
    const repositoryNames = new Set<string>()
    for (const repository of repositories) {
        if (repositoryNames.has(repository.name)) {
            problems.push(`duplicate repository entry: ${repository.name}`)
        }
        repositoryNames.add(repository.name)
        const tags = repository.releases.map((release) => release.tag)
        if (new Set(tags).size !== tags.length) {
            problems.push(`duplicate release tags in ${repository.name}`)
        }
    }
    for (const name of expectedRepositories) {
        if (!repositoryNames.has(name))
            problems.push(`no publication entry for repository: ${name}`)
    }
    for (const name of repositoryNames) {
        if (!expectedRepositories.includes(name)) {
            problems.push(`publication entry for unknown repository: ${name}`)
        }
    }
}

export const PUBLICATIONS = snapshotSchema.parse(snapshot)

const problems = validatePublicationSnapshot(
    PUBLICATIONS,
    ECOSYSTEM.repositories.map((repository) => repository.name),
)
if (problems.length > 0) {
    throw new Error(`Invalid publication snapshot:\n  - ${problems.join("\n  - ")}`)
}

export const PUBLICATION_CAPTURED_AT = PUBLICATIONS.captured_at
export const CRATE_PUBLICATIONS = PUBLICATIONS.crates
export const REPOSITORY_PUBLICATIONS = PUBLICATIONS.repositories

const frameworkCrate = PUBLICATIONS.crates.find(
    (crate) => crate.name === ECOSYSTEM.framework.package,
)
if (!frameworkCrate?.max_version) {
    throw new Error(`No crates.io publication recorded for ${ECOSYSTEM.framework.package}.`)
}
export const PUBLISHED_FRAMEWORK_VERSION = frameworkCrate.max_version

const frameworkRepository = ECOSYSTEM.repositories.find((repository) =>
    repository.packages.some((cargoPackage) => cargoPackage.name === ECOSYSTEM.framework.package),
)
const frameworkRelease = frameworkRepository
    ? PUBLICATIONS.repositories
          .find((repository) => repository.name === frameworkRepository.name)
          ?.releases.filter((release) => !release.draft && !release.prerelease)
          .at(-1)
    : undefined
if (!frameworkRelease) throw new Error("No published workspace release recorded.")
export const WORKSPACE_RELEASE_TAG = frameworkRelease.tag

/**
 * Three independent version lines. They are not interchangeable and the site
 * must label each one explicitly.
 */
export const VERSION_LINES = {
    workspace: ECOSYSTEM.framework.version,
    published: PUBLISHED_FRAMEWORK_VERSION,
    docs: ECOSYSTEM.docs.version,
    workspaceRelease: WORKSPACE_RELEASE_TAG,
} as const
