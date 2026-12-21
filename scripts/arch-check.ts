import path from "node:path"
import { cruise, format, type ICruiseResult, type IReporterOutput } from "dependency-cruiser"

/**
 * dependency-cruiser's CLI sets `process.exitCode` and relies on the event loop
 * draining. Under Bun a handle stays alive after the report is written, so the
 * command never exits. Driving the public API and exiting explicitly keeps the
 * same rules and report while making the gate deterministic in CI.
 *
 * The installed TypeScript 7.1.2 is the classic compiler, but dependency-cruiser
 * assumes TypeScript >= 7 is the native compiler and falls back when
 * `typescript/sync` is unavailable. That fallback must never silently stop it
 * from cruising our files, so this script also asserts full source coverage.
 */
const configModule = (await import("../.dependency-cruiser.cjs")) as {
    default: import("dependency-cruiser").IConfiguration
}

function collectedSources(): string[] {
    const files = new Bun.Glob("src/**/*.{ts,tsx,mts}").scanSync({ onlyFiles: true })
    const sources = [...files]
        .filter((file) => !file.endsWith(".d.ts"))
        .map((file) => path.normalize(file))
        .sort()
    if (sources.length === 0) {
        console.error("Architecture check found no source files to cruise.")
        process.exit(1)
    }
    return sources
}

function normalizeSource(source: string): string {
    return path.normalize(path.relative(process.cwd(), path.resolve(source)))
}

const { output } = await cruise(["src"], {
    ruleSet: configModule.default,
    outputType: "json",
    validate: true,
})

const result = (typeof output === "string" ? JSON.parse(output) : output) as ICruiseResult
const cruised = new Set(result.modules.map((module) => normalizeSource(module.source)))
const missing = collectedSources().filter((file) => !cruised.has(file))

const report: IReporterOutput = await format(result, { outputType: "err" })
process.stdout.write(String(report.output))

if (missing.length > 0) {
    console.error("\nArchitecture check did not cruise these source files:")
    for (const file of missing) console.error(`  - ${file}`)
    console.error("Refusing to report success on partial coverage.")
    process.exit(1)
}

console.log(`\nCoverage: ${cruised.size} modules cruised, all source files represented.`)
process.exit(missing.length > 0 ? 1 : report.exitCode)
