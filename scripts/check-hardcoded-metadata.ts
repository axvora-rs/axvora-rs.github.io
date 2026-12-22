/**
 * Regression guard: ecosystem facts must come from configuration or generated
 * metadata, never from a literal inside a component.
 *
 *   bun run hardcoded:check   # scan src/
 *   bun run hardcoded:test    # prove every rule fires on a deliberate violation
 *
 * Approved sources are `src/config/**` (typed configuration and editorial
 * taxonomy), `src/lib/generated/**` (the committed metadata snapshot) and
 * `src/tests/**` (fixtures that intentionally pin values). Everything else is
 * scanned. Additions to the allowlist need a reason and should be exceptional.
 */
import { readFileSync } from "node:fs"
import path from "node:path"
import { ORG_URL } from "../src/config/site"

export type GuardRule = {
    id: string
    pattern: RegExp
    description: string
}

export type GuardFile = {
    path: string
    content: string
}

export type AllowlistEntry = {
    path: string
    rule: string
    match?: string
    reason: string
}

export type Violation = {
    path: string
    line: number
    rule: string
    match: string
}

export const RULES: GuardRule[] = [
    {
        id: "semver-literal",
        pattern: /(["'`])\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?\1/g,
        description: "hardcoded semantic version",
    },
    {
        id: "github-url",
        pattern: new RegExp(
            `${ORG_URL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:/[^\\s"'\`)]*)?`,
            "g",
        ),
        description: "hardcoded Axvora GitHub URL",
    },
    {
        id: "ecosystem-count",
        pattern: /\b\d+\s+(?:repositories|crates|packages|workspaces|services)\b/gi,
        description: "hardcoded ecosystem count",
    },
    {
        id: "version-assignment",
        pattern: /\b(?:FRAMEWORK_VERSION|DOCS_VERSION)\s*[:=]\s*["'`]/g,
        description: "version constant assigned outside generated metadata",
    },
    {
        id: "install-version",
        pattern: /\baxvora\s*=\s*["']\d[^"']*["']/g,
        description: "install snippet with a literal version",
    },
]

export const ALLOWLIST: AllowlistEntry[] = []

const APPROVED_PREFIXES = ["src/config/", "src/lib/generated/", "src/tests/"]

function isApproved(file: string): boolean {
    return APPROVED_PREFIXES.some((prefix) => file.startsWith(prefix))
}

function isAllowed(violation: Violation, allowlist: AllowlistEntry[]): boolean {
    return allowlist.some(
        (entry) =>
            entry.path === violation.path &&
            entry.rule === violation.rule &&
            (entry.match === undefined || violation.match.includes(entry.match)),
    )
}

function violationsInLine(
    filePath: string,
    line: string,
    lineIndex: number,
    allowlist: AllowlistEntry[],
): Violation[] {
    const violations: Violation[] = []
    for (const rule of RULES) {
        for (const match of line.matchAll(rule.pattern)) {
            const violation: Violation = {
                path: filePath,
                line: lineIndex + 1,
                rule: rule.id,
                match: match[0],
            }
            if (!isAllowed(violation, allowlist)) violations.push(violation)
        }
    }
    return violations
}

/** Pure so the negative test can prove each rule fires without touching the tree. */
export function findViolations(
    files: GuardFile[],
    allowlist: AllowlistEntry[] = ALLOWLIST,
): Violation[] {
    return files
        .filter((file) => !isApproved(file.path))
        .flatMap((file) =>
            file.content
                .split(/\r?\n/)
                .flatMap((line, index) => violationsInLine(file.path, line, index, allowlist)),
        )
}

function scanTree(): GuardFile[] {
    const files: GuardFile[] = []
    for (const file of new Bun.Glob("src/**/*.{ts,tsx}").scanSync({ onlyFiles: true })) {
        const normalized = path.normalize(file)
        files.push({ path: normalized, content: readFileSync(normalized, "utf8") })
    }
    return files.sort((a, b) => a.path.localeCompare(b.path))
}

function selfTest(): number {
    const violating: { rule: string; file: GuardFile }[] = [
        {
            rule: "semver-literal",
            file: { path: "src/components/example.tsx", content: 'export const v = "0.4.2"\n' },
        },
        {
            rule: "github-url",
            file: {
                path: "src/components/example.tsx",
                content: `export const u = "${ORG_URL}/axvora"\n`,
            },
        },
        {
            rule: "ecosystem-count",
            file: {
                path: "src/components/example.tsx",
                content: 'const label = "13 repositories"\n',
            },
        },
        {
            rule: "version-assignment",
            file: {
                path: "src/lib/example.ts",
                content: 'export const FRAMEWORK_VERSION = "1.2.3"\n',
            },
        },
        {
            rule: "install-version",
            file: {
                path: "src/components/example.tsx",
                content: 'const snippet = `axvora = "0.4.2"`\n',
            },
        },
    ]

    const failures: string[] = []
    for (const fixture of violating) {
        const detected = new Set(findViolations([fixture.file], []).map((v) => v.rule))
        if (!detected.has(fixture.rule)) failures.push(`rule did not fire: ${fixture.rule}`)
    }

    const clean: GuardFile[] = [
        {
            path: "src/config/site.ts",
            content:
                'export const BRAND = "Axvora"\nexport const REPO = "https://github.com/axvora-rs/axvora"\n',
        },
        {
            path: "src/lib/generated/ecosystem.json",
            content: '{ "version": "0.4.2", "repositories": 13 }\n',
        },
        {
            path: "src/components/clean.tsx",
            content:
                'import { FRAMEWORK_VERSION } from "@/lib/versions"\nconst label = count + " repositories"\n',
        },
    ]
    for (const file of clean) {
        const detected = findViolations([file], [])
        if (detected.length > 0) {
            failures.push(`false positive in ${file.path}: ${detected[0]?.rule}`)
        }
    }

    const allowlisted: GuardFile = {
        path: "src/components/legacy.tsx",
        content: 'export const pinned = "1.2.3"\n',
    }
    const allowed = findViolations(
        [allowlisted],
        [{ path: allowlisted.path, rule: "semver-literal", reason: "test fixture" }],
    )
    if (allowed.length > 0) failures.push("allowlist did not suppress a violation")

    if (failures.length > 0) {
        console.error("Hardcoded metadata guard self-test failed:")
        for (const failure of failures) console.error(`  - ${failure}`)
        return 1
    }
    console.log(
        `Hardcoded metadata guard self-test passed: ${violating.length} rules fired, ${clean.length} clean fixtures, allowlist honoured.`,
    )
    return 0
}

if (process.argv.includes("--self-test")) {
    process.exitCode = selfTest()
} else {
    const violations = findViolations(scanTree())
    if (violations.length > 0) {
        console.error(`Hardcoded ecosystem metadata found (${violations.length}):`)
        for (const violation of violations) {
            console.error(
                `  - ${violation.path}:${violation.line} [${violation.rule}] ${violation.match}`,
            )
        }
        console.error("Move the value into src/config/ or generate it from the ecosystem metadata.")
        process.exitCode = 1
    } else {
        console.log("Hardcoded metadata guard passed: no ecosystem facts outside approved sources.")
    }
}
