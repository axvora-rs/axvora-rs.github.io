/* ---------------------------------------------------------------------------
 * Generated ecosystem metadata adapter.
 *
 * `src/lib/generated/ecosystem.json` is written by
 * `scripts/sync-ecosystem-metadata.ts` from Cargo workspaces, the coordinator
 * manifest and this website's package.json. This module validates that
 * snapshot with Zod at import time and exposes the typed view every component
 * consumes. A malformed or inconsistent snapshot fails the build instead of
 * rendering an invented value.
 * ------------------------------------------------------------------------- */
import { z } from "zod"
import artifact from "@/lib/generated/ecosystem.json"

const SEMVER = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/

const packageSchema = z.strictObject({
    name: z.string().min(1),
    version: z.string().regex(SEMVER),
    publishable: z.boolean(),
    features: z.array(z.string()),
    dependencies: z.array(z.string()),
})

const repositorySchema = z.strictObject({
    name: z.string().min(1),
    responsibility: z.string().min(1),
    url: z.url(),
    default_branch: z.string().min(1).nullable(),
    packages: z.array(packageSchema),
})

const cliCommandSchema = z.strictObject({
    path: z.string().min(1),
    summary: z.string(),
    usage: z.string().min(1),
    options: z.array(z.string()),
    subcommands: z.array(z.string()),
})

const cliSchema = z.strictObject({
    source: z.string().min(1),
    released_revision: z.string().min(1).nullable(),
    worktree_revision: z.string().min(1).nullable(),
    worktree_dirty: z.boolean(),
    commands: z.array(cliCommandSchema).min(1),
    unreleased_commands: z.array(z.string().min(1)),
})

const artifactSchema = z.strictObject({
    format: z.literal(2),
    generated_by: z.literal("scripts/sync-ecosystem-metadata.ts"),
    provenance: z.strictObject({
        cargo_command: z.string().min(1),
        source_mode: z.enum(["worktree", "committed"]),
        manifest: z.strictObject({
            schema: z.literal("axvora-migration-manifest/v1"),
            path: z.string().min(1),
            sha256: z.string().regex(/^[0-9a-f]{64}$/),
            source_revision: z.string().min(1).nullable(),
            target_org: z.string().min(1),
        }),
        website_package: z.strictObject({
            name: z.string().min(1),
            version: z.string().regex(SEMVER),
        }),
        revisions: z.array(
            z.strictObject({ name: z.string().min(1), revision: z.string().min(1) }),
        ),
    }),
    framework: z.strictObject({
        package: z.literal("axvora"),
        version: z.string().regex(SEMVER),
    }),
    docs: z.strictObject({ version: z.string().regex(SEMVER) }),
    repositories: z.array(repositorySchema).min(1),
    cli: cliSchema.nullable(),
    totals: z.strictObject({
        repositories: z.number().int().positive(),
        workspaces: z.number().int().nonnegative(),
        packages: z.number().int().positive(),
    }),
})

export type CargoPackage = z.infer<typeof packageSchema>
export const ECOSYSTEM = artifactSchema.parse(artifact)

const problems: string[] = []
const repositoryNames = new Set<string>()
const scopedPackages = new Set<string>()
const privateNames = new Set<string>()
const ambiguous = new Set<string>()
const packageOwners = new Map<string, string>()

for (const repository of ECOSYSTEM.repositories) {
    if (repositoryNames.has(repository.name)) {
        problems.push(`duplicate repository: ${repository.name}`)
    }
    repositoryNames.add(repository.name)
    for (const cargoPackage of repository.packages) {
        const key = repository.name + "/" + cargoPackage.name
        if (scopedPackages.has(key)) problems.push("duplicate Cargo package " + key)
        scopedPackages.add(key)
        const owner = packageOwners.get(cargoPackage.name)
        if (!cargoPackage.publishable && privateNames.has(cargoPackage.name)) {
            ambiguous.add(cargoPackage.name)
            continue
        }
        if (!cargoPackage.publishable) privateNames.add(cargoPackage.name)
        if (owner) {
            problems.push(
                `duplicate Cargo package ${cargoPackage.name} in ${owner} and ${repository.name}`,
            )
        }
        packageOwners.set(cargoPackage.name, repository.name)
    }
}

for (const name of ambiguous) packageOwners.delete(name)

const computedTotals = {
    repositories: ECOSYSTEM.repositories.length,
    workspaces: ECOSYSTEM.repositories.filter((repository) => repository.packages.length > 0)
        .length,
    packages: scopedPackages.size,
}
for (const key of ["repositories", "workspaces", "packages"] as const) {
    if (ECOSYSTEM.totals[key] !== computedTotals[key]) {
        problems.push(
            `totals.${key} is ${ECOSYSTEM.totals[key]}, metadata has ${computedTotals[key]}`,
        )
    }
}

if (!packageOwners.has(ECOSYSTEM.framework.package)) {
    problems.push(`framework package ${ECOSYSTEM.framework.package} is not in Cargo metadata`)
}

for (const revision of ECOSYSTEM.provenance.revisions) {
    if (!repositoryNames.has(revision.name)) {
        problems.push(`revision recorded for unknown repository: ${revision.name}`)
    }
}

const cliPaths = new Set<string>()
for (const command of ECOSYSTEM.cli?.commands ?? []) {
    if (cliPaths.has(command.path)) problems.push(`duplicate CLI command: axvora ${command.path}`)
    cliPaths.add(command.path)
}

if (problems.length > 0) {
    throw new Error(`Invalid ecosystem metadata snapshot:\n  - ${problems.join("\n  - ")}`)
}

export const REPOSITORIES = ECOSYSTEM.repositories
export const TARGET_ORG = ECOSYSTEM.provenance.manifest.target_org
export const PACKAGE_COUNT = scopedPackages.size
export const WORKSPACE_COUNT = computedTotals.workspaces

export function cargoPackage(name: string): CargoPackage | undefined {
    const owner = packageOwners.get(name)
    if (!owner) return undefined
    return ECOSYSTEM.repositories
        .find((repository) => repository.name === owner)
        ?.packages.find((cargoPackage) => cargoPackage.name === name)
}

export function repositoryOf(name: string): string | undefined {
    return packageOwners.get(name)
}

/** Cargo-only projection kept for the diagram data layer and its tests. */
export const CARGO_METADATA = {
    format: ECOSYSTEM.format,
    command: ECOSYSTEM.provenance.cargo_command,
    repositories: ECOSYSTEM.repositories.map((repository) => ({
        name: repository.name,
        packages: repository.packages,
    })),
}

export const FACADE_FEATURES: ReadonlySet<string> = new Set(cargoPackage("axvora")?.features ?? [])
export const FACADE_DEPENDENCIES = cargoPackage("axvora")?.dependencies ?? []
export const HOST_DEPENDENCIES = cargoPackage("axvora-host")?.dependencies ?? []
export const CLI_COMMANDS = ECOSYSTEM.cli?.commands ?? []
export const UNRELEASED_CLI_COMMANDS = ECOSYSTEM.cli?.unreleased_commands ?? []
