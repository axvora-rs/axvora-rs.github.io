/* ---------------------------------------------------------------------------
 * Build-time validation for the capability catalog.
 *
 * Kept out of `capabilities.ts` so client components never bundle Zod or the
 * full ecosystem snapshot. Imported by the server diagram data layer and by
 * tests; an invalid catalog throws instead of rendering a wrong claim.
 * ------------------------------------------------------------------------- */
import { z } from "zod"
import {
    CAPABILITY_INPUT,
    type CapabilityInput,
    COMPOSITION_TRACKS,
    TOPOLOGIES,
} from "./capabilities"
import { cargoPackage, FACADE_DEPENDENCIES, FACADE_FEATURES } from "./ecosystem"

const providerSchema = z.strictObject({
    label: z.string().min(1),
    feature: z.string().min(1).optional(),
})

const providerRowSchema = z.strictObject({
    id: z.string().min(1),
    label: z.string().min(1),
    providers: z.array(providerSchema).min(1),
})

const capabilitySchema = z.strictObject({
    id: z.string().min(1),
    name: z.string().min(1),
    summary: z.string().min(1),
    maturity: z.enum(["implemented", "initial", "partial", "roadmap"]),
    landing: z.boolean(),
    crates: z.array(z.string().min(1)),
    features: z.array(z.string().min(1)),
    providerRows: z.array(providerRowSchema),
})

const topologySchema = z.strictObject({
    id: z.enum(["embedded", "standalone", "hybrid"]),
    label: z.string().min(1),
    summary: z.string().min(1),
    status: z.enum(["available", "in development"]),
    points: z.array(z.string().min(1)).min(1),
    processes: z
        .array(
            z.strictObject({
                label: z.string().min(1),
                services: z.array(z.string().min(1)).min(1),
                remote: z.boolean().optional(),
            }),
        )
        .min(1),
})

export type CapabilityValidationContext = {
    features: ReadonlySet<string>
    hasCrate: (name: string) => boolean
    isFacadeDependency: (name: string) => boolean
}

/** Returns every inconsistency instead of stopping at the first one. */
export function validateCapabilities(
    capabilities: CapabilityInput[],
    context: CapabilityValidationContext,
): string[] {
    const problems: string[] = []
    const ids = new Set<string>()
    const crates = new Map<string, string>()
    for (const capability of capabilities) {
        if (ids.has(capability.id)) problems.push(`duplicate capability id: ${capability.id}`)
        ids.add(capability.id)
        validateFeatures(capability, context, problems)
        validateCrates(capability, crates, context, problems)
        validateProviderRows(capability, context, problems)
    }
    return problems
}

function validateFeatures(
    capability: CapabilityInput,
    context: CapabilityValidationContext,
    problems: string[],
): void {
    if (capability.landing && capability.features.length === 0) {
        problems.push(`landing capability ${capability.id} has no facade features`)
    }
    for (const feature of capability.features) {
        if (!context.features.has(feature)) {
            problems.push(`unknown facade feature ${feature} in ${capability.id}`)
        }
    }
}

function validateCrates(
    capability: CapabilityInput,
    crates: Map<string, string>,
    context: CapabilityValidationContext,
    problems: string[],
): void {
    for (const crate of capability.crates) {
        const owner = crates.get(crate)
        if (owner) problems.push(`crate ${crate} is in both ${owner} and ${capability.id}`)
        crates.set(crate, capability.id)
        if (!context.hasCrate(crate)) {
            problems.push(`unknown crate ${crate} in ${capability.id}`)
        } else if (!context.isFacadeDependency(crate)) {
            problems.push(`crate ${crate} is not a facade dependency (${capability.id})`)
        }
    }
}

function validateProviderRows(
    capability: CapabilityInput,
    context: CapabilityValidationContext,
    problems: string[],
): void {
    const rowIds = new Set<string>()
    for (const row of capability.providerRows) {
        if (rowIds.has(row.id)) problems.push(`duplicate provider row ${row.id}`)
        rowIds.add(row.id)
        for (const provider of row.providers) {
            if (provider.feature && !context.features.has(provider.feature)) {
                problems.push(
                    `unknown facade feature ${provider.feature} for provider ${provider.label} (${row.id})`,
                )
            }
        }
    }
}

/** Throws if the shipped catalog disagrees with the ecosystem snapshot. */
export function assertCapabilityCatalog(): void {
    const capabilities = z.array(capabilitySchema).parse(CAPABILITY_INPUT)
    z.array(topologySchema).parse(TOPOLOGIES)

    const problems = validateCapabilities(capabilities, {
        features: FACADE_FEATURES,
        hasCrate: (name) => cargoPackage(name) !== undefined,
        isFacadeDependency: (name) => FACADE_DEPENDENCIES.includes(name),
    })
    for (const track of COMPOSITION_TRACKS) {
        for (const crate of track.contracts) {
            if (!cargoPackage(crate))
                problems.push(`composition track ${track.id}: unknown crate ${crate}`)
        }
        for (const feature of [track.feature, ...track.providerFeatures]) {
            if (!FACADE_FEATURES.has(feature)) {
                problems.push(`composition track ${track.id}: unknown facade feature ${feature}`)
            }
        }
    }
    if (problems.length > 0) {
        throw new Error(`Invalid capability catalog:\n  - ${problems.join("\n  - ")}`)
    }
}
