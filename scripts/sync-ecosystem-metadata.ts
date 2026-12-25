/**
 * Regenerates the committed ecosystem metadata snapshot
 * (`src/lib/generated/ecosystem.json`) from authoritative sources:
 *
 *   - Cargo workspaces under the ecosystem root (package names, versions,
 *     features and internal dependency edges).
 *   - The coordinator manifest (`ecosystem.json`, schema
 *     `axvora-migration-manifest/v1`) for repository identity, URLs and the
 *     target organization.
 *   - This website's `package.json` for the documentation release version.
 *
 *   bun run metadata:sync              # write the snapshot from the working tree
 *   bun run metadata:sync:committed    # write it from committed HEAD trees
 *   bun run metadata:check:local       # compare against the working tree
 *   bun run metadata:check:strict      # CI: a missing checkout is an error
 *
 * `AXVORA_ECOSYSTEM_ROOT` points at an alternative directory containing the
 * checkouts (CI checks them out under `.ecosystem/` at pinned revisions).
 *
 * When the coordinator manifest is not available (the website is a standalone
 * checkout in CI), repository identity is read back from the committed
 * snapshot and only Cargo-derived data is re-verified. The snapshot is never
 * silently replaced with fabricated values: every field records its source in
 * `provenance`.
 */
import { createHash } from "node:crypto"
import {
    existsSync,
    mkdtempSync,
    readdirSync,
    readFileSync,
    rmSync,
    unlinkSync,
    writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { z } from "zod"

const manifestSchema = z.object({
    schema: z.literal("axvora-migration-manifest/v1"),
    target_org: z.string().min(1),
    source: z
        .object({
            revision: z.string().min(1).nullable().optional(),
        })
        .optional(),
    repositories: z
        .array(
            z.object({
                name: z.string().min(1),
                responsibility: z.string().min(1),
                url: z.url(),
                default_branch: z.string().min(1).nullable().optional(),
            }),
        )
        .min(1),
})

const rawCargoMetadataSchema = z.object({
    packages: z.array(
        z.object({
            name: z.string().min(1),
            version: z.string().min(1),
            publish: z.array(z.string()).nullable(),
            features: z.record(z.string(), z.array(z.string())),
            dependencies: z.array(z.object({ name: z.string().min(1) })),
        }),
    ),
})

type Manifest = z.infer<typeof manifestSchema>

type PackageRecord = {
    name: string
    version: string
    publishable: boolean
    features: string[]
    dependencies: string[]
}

type RepositoryIdentity = {
    name: string
    responsibility: string
    url: string
    default_branch: string | null
}

type RepositoryRecord = RepositoryIdentity & { packages: PackageRecord[] }

type CliCommand = {
    path: string
    summary: string
    usage: string
    options: string[]
    subcommands: string[]
}

type CliArtifact = {
    source: string
    released_revision: string | null
    worktree_revision: string | null
    worktree_dirty: boolean
    commands: CliCommand[]
    unreleased_commands: string[]
}

type Artifact = {
    format: 2
    generated_by: string
    provenance: {
        cargo_command: string
        source_mode: "worktree" | "committed"
        manifest: {
            schema: string
            path: string
            sha256: string
            source_revision: string | null
            target_org: string
        }
        website_package: { name: string; version: string }
        revisions: { name: string; revision: string }[]
    }
    framework: { package: string; version: string }
    docs: { version: string }
    repositories: RepositoryRecord[]
    cli: CliArtifact | null
    totals: { repositories: number; workspaces: number; packages: number }
}

const GENERATED_BY = "scripts/sync-ecosystem-metadata.ts"
const CARGO_COMMAND = "cargo metadata --no-deps --format-version 1"

const args = new Set(process.argv.slice(2))
const strict = args.has("--strict")
const check = args.has("--check")
const committed = args.has("--committed")

const websiteRoot = path.resolve(import.meta.dir, "..")
const outputIndex = process.argv.indexOf("--output")
const defaultOutputDirectory = path.join(websiteRoot, "src", "lib", "generated")
const outputDirectory =
    outputIndex === -1 ? defaultOutputDirectory : path.resolve(process.argv[outputIndex + 1] ?? "")
if (outputIndex !== -1 && !process.argv[outputIndex + 1]) {
    throw new Error("--output needs a directory")
}
const ecosystemRoot = process.env.AXVORA_ECOSYSTEM_ROOT
    ? path.resolve(process.env.AXVORA_ECOSYSTEM_ROOT)
    : path.resolve(import.meta.dir, "../..")
const outputPath = path.join(outputDirectory, "ecosystem.json")
const factsPath = path.join(outputDirectory, "facts.ts")

function sha256(bytes: ArrayBuffer | Uint8Array): string {
    return createHash("sha256")
        .update(new Uint8Array(bytes as ArrayBuffer))
        .digest("hex")
}

async function readJson<T>(file: string): Promise<T> {
    return JSON.parse(await Bun.file(file).text()) as T
}

function hasWorkspace(name: string): boolean {
    return existsSync(path.join(ecosystemRoot, name, "Cargo.toml"))
}

function headRevision(name: string): string | null {
    const result = Bun.spawnSync(
        ["git", "-C", path.join(ecosystemRoot, name), "rev-parse", "HEAD"],
        {
            stdout: "pipe",
            stderr: "ignore",
        },
    )
    return result.exitCode === 0 ? result.stdout.toString().trim() : null
}

function worktreeDirty(name: string): boolean {
    const result = Bun.spawnSync(
        ["git", "-C", path.join(ecosystemRoot, name), "status", "--porcelain"],
        { stdout: "pipe", stderr: "ignore" },
    )
    return result.exitCode === 0 && result.stdout.toString().trim().length > 0
}

const temporaryRoots: string[] = []

/** Extracts the committed HEAD tree of a checkout so generation ignores uncommitted edits. */
function snapshotAtHead(name: string): string {
    const directory = path.join(ecosystemRoot, name)
    const target = mkdtempSync(path.join(tmpdir(), `axvora-cargo-${name}-`))
    temporaryRoots.push(target)

    const archive = Bun.spawnSync(["git", "-C", directory, "archive", "--format=tar", "HEAD"], {
        stdout: "pipe",
        stderr: "pipe",
    })
    if (archive.exitCode !== 0) {
        throw new Error(`git archive failed in ${name}:\n${archive.stderr.toString().trim()}`)
    }

    const tarPath = path.join(target, ".snapshot.tar")
    writeFileSync(tarPath, archive.stdout)
    const extract = Bun.spawnSync(["tar", "-xf", tarPath, "-C", target], { stderr: "pipe" })
    if (extract.exitCode !== 0) {
        throw new Error(`tar extraction failed in ${name}:\n${extract.stderr.toString().trim()}`)
    }
    unlinkSync(tarPath)
    return target
}

function readPackages(name: string, directory: string): PackageRecord[] {
    const result = Bun.spawnSync(["cargo", "metadata", "--no-deps", "--format-version", "1"], {
        cwd: directory,
        stderr: "pipe",
    })
    if (result.exitCode !== 0) {
        throw new Error(`cargo metadata failed in ${name}:\n${result.stderr.toString().trim()}`)
    }

    const metadata = rawCargoMetadataSchema.parse(JSON.parse(result.stdout.toString()))
    return metadata.packages
        .map((pkg) => ({
            name: pkg.name,
            version: pkg.version,
            publishable: pkg.publish?.length !== 0,
            features: Object.keys(pkg.features).sort(),
            dependencies: [
                ...new Set(
                    pkg.dependencies
                        .map((dependency) => dependency.name)
                        .filter((dependency) => dependency.startsWith("axvora")),
                ),
            ].sort(),
        }))
        .sort((a, b) => a.name.localeCompare(b.name))
}

/** Parses the committed `axvora --help` transcript into a command inventory. */
function parseCliHelp(text: string): CliCommand[] {
    const commands: CliCommand[] = []
    for (const section of text.split(/^=== /m).slice(1)) {
        const lines = section.split(/\r?\n/)
        const commandPath = (lines[0] ?? "")
            .replace(/\s*===\s*$/, "")
            .trim()
            .replace(/^axvora\s*/, "")
            .trim()
        if (!commandPath) continue
        commands.push({
            path: commandPath,
            summary:
                lines
                    .slice(1)
                    .find((line) => line.trim() && !line.startsWith("Usage:"))
                    ?.trim() ?? "",
            usage:
                lines
                    .find((line) => line.startsWith("Usage:"))
                    ?.replace(/^Usage:\s*/, "")
                    .trim() ?? `axvora ${commandPath}`,
            options: sectionOptions(section),
            subcommands: sectionSubcommands(lines),
        })
    }
    return commands.sort((a, b) => a.path.localeCompare(b.path))
}

function sectionOptions(section: string): string[] {
    return [
        ...new Set(
            [...section.matchAll(/(?:^|[\s,])--([a-z0-9][a-z0-9-]*)/gm)].map(
                (match) => `--${match[1]}`,
            ),
        ),
    ].sort()
}

function sectionSubcommands(lines: string[]): string[] {
    const start = lines.findIndex((line) => line.trim() === "Commands:")
    if (start === -1) return []
    const subcommands: string[] = []
    for (const line of lines.slice(start + 1)) {
        if (!line.trim()) break
        const name = line.trim().split(/\s+/)[0]
        if (name) subcommands.push(name)
    }
    return subcommands
}

function revisionList(identities: RepositoryIdentity[]): { name: string; revision: string }[] {
    const revisions: { name: string; revision: string }[] = []
    for (const identity of identities) {
        const revision = headRevision(identity.name)
        if (revision) revisions.push({ name: identity.name, revision })
    }
    return revisions
}

function readCliArtifact(
    axvoraDirectory: string | undefined,
    previous: CliArtifact | null,
): CliArtifact | null {
    if (!axvoraDirectory || !existsSync(axvoraDirectory)) return previous
    const relative = "apps/cli/tests/fixtures/cli-help.txt"
    const fixture = path.join(axvoraDirectory, relative)
    if (!existsSync(fixture)) {
        if (strict) throw new Error(`CLI help fixture is missing: ${fixture}`)
        console.warn(`CLI help fixture not found at ${fixture}; keeping the previous inventory.`)
        return previous
    }

    const worktreeCommands = parseCliHelp(readFileSync(fixture, "utf8"))
    const revision = headRevision("axvora")
    const released = Bun.spawnSync(["git", "-C", axvoraDirectory, "show", `HEAD:${relative}`], {
        stdout: "pipe",
        stderr: "ignore",
    })
    if (released.exitCode !== 0 && revision) {
        throw new Error(`Cannot read the released CLI help from HEAD in ${axvoraDirectory}.`)
    }
    const releasedCommands =
        released.exitCode === 0 ? parseCliHelp(released.stdout.toString()) : worktreeCommands
    if (releasedCommands.length === 0) throw new Error("CLI help fixture produced no commands.")

    const releasedPaths = new Set(releasedCommands.map((command) => command.path))
    return {
        source: `axvora/${relative}`,
        released_revision: revision,
        worktree_revision: revision,
        worktree_dirty: worktreeDirty("axvora"),
        commands: releasedCommands,
        unreleased_commands: worktreeCommands
            .map((command) => command.path)
            .filter((commandPath) => !releasedPaths.has(commandPath)),
    }
}

function comparable(artifact: Artifact, includeCli = true): string {
    return JSON.stringify({
        framework: artifact.framework,
        docs: artifact.docs,
        repositories: artifact.repositories,
        ...(includeCli ? { cli: artifact.cli } : {}),
        manifest: artifact.provenance.manifest,
        revisions: artifact.provenance.revisions,
    })
}

/**
 * Compact projection for client bundles. Importing the full snapshot into a
 * client component would ship every package and feature; these scalars are the
 * only ecosystem facts the browser needs.
 */
function factsSource(artifact: Artifact): string {
    const frameworkRepository = artifact.repositories.find((repository) =>
        repository.packages.some((pkg) => pkg.name === artifact.framework.package),
    )
    if (!frameworkRepository) {
        throw new Error(`No repository owns ${artifact.framework.package}.`)
    }
    const frameworkUrl = new URL(frameworkRepository.url)
    const orgUrl = `${frameworkUrl.origin}/${artifact.provenance.manifest.target_org}`
    const frameworkRevision =
        artifact.provenance.revisions.find((revision) => revision.name === frameworkRepository.name)
            ?.revision ?? null
    return `/* Generated by ${GENERATED_BY} from ecosystem.json. Do not edit. */
// Scalar ecosystem facts for client bundles; the full snapshot stays server-side.
export const FRAMEWORK_VERSION = ${JSON.stringify(artifact.framework.version)}
export const FRAMEWORK_REVISION = ${JSON.stringify(frameworkRevision)}
export const DOCS_VERSION = ${JSON.stringify(artifact.docs.version)}
export const REPO_URL = ${JSON.stringify(frameworkRepository.url)}
export const ORG_URL = ${JSON.stringify(orgUrl)}
export const REPOSITORY_COUNT = ${artifact.totals.repositories}
`
}

let exitCode = 0
try {
    const existing: Artifact | null = existsSync(outputPath)
        ? await readJson<Artifact>(outputPath)
        : null

    const manifestPath = path.join(ecosystemRoot, "ecosystem.json")
    const manifest: Manifest | null = existsSync(manifestPath)
        ? manifestSchema.parse(await readJson<unknown>(manifestPath))
        : null

    const identities: RepositoryIdentity[] = manifest
        ? manifest.repositories.map((repository) => ({
              name: repository.name,
              responsibility: repository.responsibility,
              url: repository.url,
              default_branch: repository.default_branch ?? null,
          }))
        : (existing?.repositories.map((repository) => ({
              name: repository.name,
              responsibility: repository.responsibility,
              url: repository.url,
              default_branch: repository.default_branch,
          })) ?? [])

    if (identities.length === 0) {
        throw new Error(
            "No repository identities: run where ecosystem.json exists, or restore the committed snapshot.",
        )
    }

    const priorRepositories =
        existing?.repositories.map((repository) => ({
            name: repository.name,
            packages: repository.packages,
        })) ?? []

    const manifestSha = manifest
        ? sha256(await Bun.file(manifestPath).arrayBuffer())
        : existing?.provenance.manifest.sha256
    const targetOrg = manifest?.target_org ?? existing?.provenance.manifest.target_org
    const sourceRevision =
        manifest?.source?.revision ?? existing?.provenance.manifest.source_revision ?? null

    if (!manifestSha || !targetOrg) {
        throw new Error(
            "Missing manifest provenance (sha256/target organization). Run once where ecosystem.json exists.",
        )
    }

    const packageJson = await readJson<{ name: string; version: string }>(
        path.join(websiteRoot, "package.json"),
    )

    const repositories: RepositoryRecord[] = []
    const missing: string[] = []

    for (const identity of identities) {
        if (!hasWorkspace(identity.name)) {
            const prior = priorRepositories.find((repository) => repository.name === identity.name)
            if ((prior?.packages.length ?? 0) > 0) missing.push(identity.name)
            repositories.push({ ...identity, packages: [] })
            continue
        }
        const directory = committed
            ? snapshotAtHead(identity.name)
            : path.join(ecosystemRoot, identity.name)
        repositories.push({ ...identity, packages: readPackages(identity.name, directory) })
    }

    const known = new Set(identities.map((identity) => identity.name))
    const unlisted = readdirSync(ecosystemRoot).filter(
        (entry) => existsSync(path.join(ecosystemRoot, entry, "Cargo.toml")) && !known.has(entry),
    )
    if (unlisted.length > 0) {
        throw new Error(
            `Cargo workspaces are not listed in the ecosystem manifest: ${unlisted.join(", ")}. Update ecosystem.json and regenerate.`,
        )
    }

    if (missing.length > 0) {
        const names = missing.join(", ")
        if (strict) {
            console.error(`Missing Cargo workspaces under ${ecosystemRoot}: ${names}`)
            exitCode = 1
        } else {
            console.log(
                `SKIPPED: no Cargo workspaces for ${names} under ${ecosystemRoot}. This is not a verification; run metadata:check:strict where the ecosystem is checked out.`,
            )
            exitCode = 2
        }
    } else {
        const packages = repositories.flatMap((repository) => repository.packages)
        const facade = packages.find((pkg) => pkg.name === "axvora")
        if (!facade) throw new Error("Cargo metadata has no `axvora` facade package.")

        const artifact: Artifact = {
            format: 2,
            generated_by: GENERATED_BY,
            provenance: {
                cargo_command: CARGO_COMMAND,
                source_mode: committed ? "committed" : "worktree",
                manifest: {
                    schema: manifest?.schema ?? "axvora-migration-manifest/v1",
                    path: "ecosystem.json",
                    sha256: manifestSha,
                    source_revision: sourceRevision,
                    target_org: targetOrg,
                },
                website_package: { name: packageJson.name, version: packageJson.version },
                revisions: revisionList(identities),
            },
            framework: { package: "axvora", version: facade.version },
            docs: { version: packageJson.version },
            repositories,
            cli: readCliArtifact(path.join(ecosystemRoot, "axvora"), existing?.cli ?? null),
            totals: {
                repositories: repositories.length,
                workspaces: repositories.filter((repository) => repository.packages.length > 0)
                    .length,
                packages: packages.length,
            },
        }

        if (check) {
            if (!existing) {
                console.error("No current metadata snapshot. Run `bun run metadata:sync`.")
                exitCode = 1
            } else {
                const expected = existing
                const differences: string[] = []
                const includeCli = !strict
                if (comparable(expected, includeCli) !== comparable(artifact, includeCli)) {
                    if (
                        JSON.stringify([expected.framework, expected.docs]) !==
                        JSON.stringify([artifact.framework, artifact.docs])
                    ) {
                        differences.push("versions")
                    }
                    if (
                        JSON.stringify(expected.repositories) !==
                        JSON.stringify(artifact.repositories)
                    ) {
                        differences.push("Cargo packages/features")
                    }
                    if (
                        JSON.stringify(expected.provenance.manifest) !==
                        JSON.stringify(artifact.provenance.manifest)
                    ) {
                        differences.push("manifest provenance")
                    }
                    if (
                        JSON.stringify(expected.provenance.revisions) !==
                        JSON.stringify(artifact.provenance.revisions)
                    ) {
                        differences.push("repository revisions")
                    }
                    if (
                        includeCli &&
                        JSON.stringify(expected.cli) !== JSON.stringify(artifact.cli)
                    ) {
                        differences.push("CLI inventory")
                    }
                }
                const currentFacts = existsSync(factsPath) ? await Bun.file(factsPath).text() : ""
                if (currentFacts !== factsSource(artifact))
                    differences.push("client facts projection")
                if (differences.length > 0) {
                    console.error(
                        `Stale generated metadata (${differences.join(", ")}). Run \`bun run metadata:sync\` and review the diff.`,
                    )
                    exitCode = 1
                } else {
                    console.log(
                        `Metadata is current: ${artifact.totals.repositories} repositories, ${artifact.totals.workspaces} workspaces, ${artifact.totals.packages} packages, framework ${artifact.framework.version}, docs ${artifact.docs.version}.`,
                    )
                }
            }
        } else {
            await Bun.write(outputPath, `${JSON.stringify(artifact, null, 4)}\n`)
            await Bun.write(factsPath, factsSource(artifact))
            console.log(
                `Wrote ${path.relative(websiteRoot, outputPath)} and ${path.relative(websiteRoot, factsPath)} (${artifact.provenance.source_mode}): ${artifact.totals.repositories} repositories, ${artifact.totals.packages} packages.`,
            )
        }
    }
} finally {
    for (const root of temporaryRoots) rmSync(root, { recursive: true, force: true })
}

process.exitCode = exitCode
