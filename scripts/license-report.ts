import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"

/**
 * Licence inventory for everything installed. Fails on copyleft licences that
 * would constrain distribution of the site and on packages with no detectable
 * licence, which must be reviewed by a maintainer.
 */
const DISALLOWED = new Set([
    "AGPL-3.0",
    "AGPL-3.0-only",
    "AGPL-3.0-or-later",
    "GPL-2.0",
    "GPL-3.0",
    "GPL-3.0-only",
    "GPL-3.0-or-later",
    "SSPL-1.0",
])

const PERMITTED = new Set([
    "MIT",
    "ISC",
    "Apache-2.0",
    "BSD-2-Clause",
    "BSD-3-Clause",
    "0BSD",
    "BlueOak-1.0.0",
    "MPL-2.0",
    "CC0-1.0",
    "CC-BY-4.0",
    "Zlib",
    "Unlicense",
    "PSF-2.0",
    "Apache-2.0 AND MIT",
    "MIT AND ISC AND BSD-3-Clause",
])

function normalizeLicence(raw: string): string {
    return raw.trim().replace(/^\(+/, "").replace(/\)+$/, "").trim()
}

const packages = new Map<string, string>()

/** Identities actually resolved by the lockfile; the Bun store can retain stale packages. */
const locked = (() => {
    const identities = new Set<string>()
    for (const match of readFileSync("bun.lock", "utf8").matchAll(
        /^\s*"[^"]+": \["([^"]+@[^"]+)"/gm,
    )) {
        const identity = match[1]
        if (identity) identities.add(identity)
    }
    if (identities.size === 0) {
        console.error("Could not read any package identities from bun.lock.")
        process.exit(1)
    }
    return identities
})()

function readPackageAt(dir: string): void {
    readManifest(path.join(dir, "package.json"))
}

function collectScoped(scopeDir: string): void {
    for (const entry of readdirSync(scopeDir)) readPackageAt(path.join(scopeDir, entry))
}

/** The `.bun` store holds one directory per package; its node_modules holds the package itself and links. */
function collectStore(storeDir: string): void {
    for (const storeEntry of readdirSync(storeDir)) {
        const modulesDir = path.join(storeDir, storeEntry, "node_modules")
        if (!existsSync(modulesDir)) continue
        for (const entry of readdirSync(modulesDir)) {
            if (entry.startsWith("@")) collectScoped(path.join(modulesDir, entry))
            else readPackageAt(path.join(modulesDir, entry))
        }
    }
}

/** Counts installed packages only: top-level links, scoped packages, and the Bun store. */
function collectInstalled(): void {
    for (const entry of readdirSync("node_modules", { withFileTypes: true })) {
        const full = path.join("node_modules", entry.name)
        if (entry.name === ".bun") collectStore(full)
        else if (entry.name.startsWith("@")) collectScoped(full)
        else if (!entry.name.startsWith(".")) readPackageAt(full)
    }
}

function readManifest(file: string): void {
    if (!existsSync(file)) return
    try {
        const manifest = JSON.parse(readFileSync(file, "utf8")) as {
            name?: string
            version?: string
            license?: string | { type?: string }
            licenses?: { type?: string }[]
        }
        if (!manifest.name || !manifest.version) return
        const identity = `${manifest.name}@${manifest.version}`
        if (!locked.has(identity)) return
        const licence =
            typeof manifest.license === "string"
                ? manifest.license
                : (manifest.license?.type ??
                  manifest.licenses
                      ?.map((entry) => entry.type)
                      .filter(Boolean)
                      .join(" OR ") ??
                  "UNKNOWN")
        packages.set(identity, normalizeLicence(licence.split(" OR ")[0] ?? licence))
    } catch {
        // A malformed package manifest is itself worth surfacing, not ignoring.
        console.error(`Could not read ${path.normalize(file)}`)
    }
}

collectInstalled()

const byLicence = new Map<string, string[]>()
for (const [name, licence] of packages) {
    const list = byLicence.get(licence) ?? []
    list.push(name)
    byLicence.set(licence, list)
}

for (const [licence, names] of [...byLicence].sort((a, b) => b[1].length - a[1].length)) {
    console.log(`${String(names.length).padStart(4)}  ${licence}`)
}

const problems = [...packages].filter(
    ([, licence]) => DISALLOWED.has(licence) || licence === "UNKNOWN",
)
const review = [...packages].filter(
    ([, licence]) => !PERMITTED.has(licence) && !DISALLOWED.has(licence) && licence !== "UNKNOWN",
)

if (review.length > 0) {
    console.log("\nLicences requiring maintainer review:")
    for (const [name, licence] of review) console.log(`  - ${name}: ${licence}`)
}

if (problems.length > 0) {
    console.error("\nLicences requiring review:")
    for (const [name, licence] of problems) console.error(`  - ${name}: ${licence}`)
    process.exit(1)
}

console.log(`\n${packages.size} packages checked; no disallowed or unknown licences.`)
