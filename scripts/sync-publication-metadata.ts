/**
 * Captures the public release state of the ecosystem:
 *
 *   - crates.io versions for every Cargo package in the metadata snapshot
 *   - GitHub repository visibility, default branch and releases
 *   - the remote HEAD revision of each default branch
 *
 *   bun run publications:sync        # fetch and write the committed snapshot
 *   bun run publications:check:live  # fetch, compare ignoring captured_at, fail on drift
 *
 * Network access is confined to this script: the website builds offline from
 * the committed snapshot (`src/lib/generated/publications.json`), and the
 * capture time is recorded so freshness is auditable instead of implied.
 * GitHub requests use `GITHUB_TOKEN` or an authenticated `gh` CLI when
 * available; the public API works without one until it rate-limits.
 */
import { existsSync } from "node:fs"
import path from "node:path"
import { z } from "zod"

const cratesSchema = z.object({
    versions: z.array(
        z.object({
            num: z.string().min(1),
            created_at: z.string().min(1),
            yanked: z.boolean(),
        }),
    ),
})

const releaseSchema = z.object({
    tag_name: z.string().min(1),
    published_at: z.string().nullable(),
    draft: z.boolean(),
    prerelease: z.boolean(),
})

const repositorySchema = z.object({
    default_branch: z.string().min(1),
    private: z.boolean(),
    pushed_at: z.string().nullable(),
})

const ecosystemSchema = z.object({
    framework: z.object({ package: z.string().min(1) }),
    provenance: z.object({ manifest: z.object({ target_org: z.string().min(1) }) }),
    repositories: z.array(
        z.object({
            name: z.string().min(1),
            url: z.url(),
            packages: z.array(z.object({ name: z.string().min(1) })),
        }),
    ),
})

type CratesIoEntry = {
    name: string
    found: boolean
    max_version: string | null
    versions: { version: string; created_at: string; yanked: boolean }[]
}

type ReleaseEntry = {
    tag: string
    published_at: string | null
    draft: boolean
    prerelease: boolean
}

type RepositoryEntry = {
    name: string
    url: string
    visibility: "public" | "private"
    default_branch: string
    remote_head: string | null
    pushed_at: string | null
    releases: ReleaseEntry[]
}

export type PublicationSnapshot = {
    format: 1
    generated_by: string
    captured_at: string
    sources: { crates_io: string; github: string }
    crates: CratesIoEntry[]
    repositories: RepositoryEntry[]
}

const GENERATED_BY = "scripts/sync-publication-metadata.ts"
const websiteRoot = path.resolve(import.meta.dir, "..")
const ecosystemPath = path.join(websiteRoot, "src", "lib", "generated", "ecosystem.json")
const outputPath = path.join(websiteRoot, "src", "lib", "generated", "publications.json")
const factsPath = path.join(websiteRoot, "src", "lib", "generated", "publication-facts.ts")
const check = process.argv.includes("--check")

const ecosystem = ecosystemSchema.parse((await Bun.file(ecosystemPath).json()) as unknown)

function githubToken(): string | null {
    if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN
    const gh = Bun.spawnSync(["gh", "auth", "token"], { stdout: "pipe", stderr: "ignore" })
    const token = gh.exitCode === 0 ? gh.stdout.toString().trim() : ""
    return token || null
}

const token = githubToken()

async function github<T>(pathname: string): Promise<T> {
    const response = await fetch(`https://api.github.com${pathname}`, {
        headers: {
            Accept: "application/vnd.github+json",
            "User-Agent": "axvora-website-metadata",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    })
    if (!response.ok) {
        throw new Error(`GitHub ${pathname} failed: ${response.status} ${await response.text()}`)
    }
    return (await response.json()) as T
}

async function cratesIo(name: string): Promise<CratesIoEntry> {
    const response = await fetch(
        `https://crates.io/api/v1/crates/${encodeURIComponent(name)}/versions`,
        { headers: { "User-Agent": "axvora-website-metadata (https://axvora-rs.github.io)" } },
    )
    if (response.status === 404) {
        return { name, found: false, max_version: null, versions: [] }
    }
    if (!response.ok) {
        throw new Error(`crates.io ${name} failed: ${response.status} ${await response.text()}`)
    }
    const parsed = cratesSchema.parse(await response.json())
    const versions = parsed.versions
        .map((version) => ({
            version: version.num,
            created_at: version.created_at,
            yanked: version.yanked,
        }))
        .sort((a, b) => a.created_at.localeCompare(b.created_at))
    const published = versions.filter((version) => !version.yanked)
    const maxVersion =
        published
            .map((version) => version.version)
            .sort(compareSemver)
            .at(-1) ?? null
    return { name, found: true, max_version: maxVersion, versions }
}

function compareSemver(a: string, b: string): number {
    const parse = (value: string) => value.split("-")[0]?.split(".").map(Number) ?? []
    const left = parse(a)
    const right = parse(b)
    for (let index = 0; index < 3; index += 1) {
        const difference = (left[index] ?? 0) - (right[index] ?? 0)
        if (difference !== 0) return difference
    }
    return a.localeCompare(b)
}

function remoteHead(url: string, branch: string): string | null {
    const httpsUrl = url.replace(/^git@github\.com:/, "https://github.com/").replace(/\.git$/, "")
    const result = Bun.spawnSync(["git", "ls-remote", `${httpsUrl}.git`, `refs/heads/${branch}`], {
        stdout: "pipe",
        stderr: "ignore",
        timeout: 30_000,
    })
    if (result.exitCode !== 0) return null
    return result.stdout.toString().trim().split(/\s+/)[0] || null
}

async function capture(): Promise<PublicationSnapshot> {
    const crateNames = [
        ...new Set(
            ecosystem.repositories.flatMap((repository) =>
                repository.packages.map((pkg) => pkg.name),
            ),
        ),
    ].sort()
    const crates: CratesIoEntry[] = []
    for (const name of crateNames) crates.push(await cratesIo(name))

    const repositories: RepositoryEntry[] = []
    for (const repository of ecosystem.repositories) {
        const identity = await github<z.infer<typeof repositorySchema>>(
            `/repos/${ecosystem.provenance.manifest.target_org}/${repository.name}`,
        )
        const releases = await github<z.infer<typeof releaseSchema>[]>(
            `/repos/${ecosystem.provenance.manifest.target_org}/${repository.name}/releases?per_page=20`,
        )
        repositories.push({
            name: repository.name,
            url: repository.url,
            visibility: identity.private ? "private" : "public",
            default_branch: identity.default_branch,
            remote_head: remoteHead(repository.url, identity.default_branch),
            pushed_at: identity.pushed_at,
            releases: releases
                .map((release) => ({
                    tag: release.tag_name,
                    published_at: release.published_at,
                    draft: release.draft,
                    prerelease: release.prerelease,
                }))
                .sort((a, b) => a.tag.localeCompare(b.tag)),
        })
    }

    return {
        format: 1,
        generated_by: GENERATED_BY,
        captured_at: new Date().toISOString(),
        sources: {
            crates_io: "https://crates.io/api/v1/crates/{crate}/versions",
            github: "https://api.github.com/repos/{org}/{repository}",
        },
        crates: crates.sort((a, b) => a.name.localeCompare(b.name)),
        repositories: repositories.sort((a, b) => a.name.localeCompare(b.name)),
    }
}

function payload(snapshot: PublicationSnapshot): string {
    return JSON.stringify({ ...snapshot, captured_at: undefined })
}

function factsSource(snapshot: PublicationSnapshot): string {
    const frameworkCrate = snapshot.crates.find(
        (crate) => crate.name === ecosystem.framework.package,
    )
    if (!frameworkCrate?.max_version) {
        throw new Error(`No crates.io publication recorded for ${ecosystem.framework.package}.`)
    }
    const releases = snapshot.repositories.flatMap((repository) =>
        repository.releases.filter((release) => !release.draft && !release.prerelease),
    )
    const workspaceRelease = releases
        .map((release) => release.tag)
        .sort()
        .at(-1)
    if (!workspaceRelease) throw new Error("No non-draft GitHub release recorded.")
    return `/* Generated by ${GENERATED_BY} from publications.json. Do not edit. */
// Scalar publication facts for client bundles; the full snapshot stays server-side.
export const PUBLISHED_FRAMEWORK_VERSION = ${JSON.stringify(frameworkCrate.max_version)}
export const WORKSPACE_RELEASE_TAG = ${JSON.stringify(workspaceRelease)}
`
}

const live = await capture()
if (check) {
    if (!existsSync(outputPath)) {
        console.error("No publication snapshot. Run `bun run publications:sync`.")
        process.exitCode = 1
    } else {
        const committed = (await Bun.file(outputPath).json()) as PublicationSnapshot
        if (payload(committed) !== payload(live)) {
            console.error(
                "Publication metadata changed upstream. Run `bun run publications:sync` and review the diff.",
            )
            process.exitCode = 1
        } else {
            console.log(
                `Publication metadata is current: ${live.crates.filter((crate) => crate.found).length} published crates, ${live.repositories.length} repositories.`,
            )
        }
    }
} else {
    await Bun.write(outputPath, `${JSON.stringify(live, null, 4)}\n`)
    await Bun.write(factsPath, factsSource(live))
    console.log(
        `Wrote ${path.relative(websiteRoot, outputPath)} and ${path.relative(websiteRoot, factsPath)}: ${live.crates.filter((crate) => crate.found).length} published crates, ${live.repositories.length} repositories.`,
    )
}
