import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { cruise, type ICruiseResult } from "dependency-cruiser"

/**
 * Proves the architecture rules actually fail on violations. A rule that is
 * never exercised is documentation, not enforcement. Each fixture deliberately
 * breaks one rule through a different import form: alias, static, dynamic,
 * type-only, circular, and a vendored-component leak.
 */
const configModule = (await import("../.dependency-cruiser.cjs")) as {
    default: import("dependency-cruiser").IConfiguration
}

type Fixture = { file: string; source: string }

const FIXTURES: Fixture[] = [
    {
        file: "src/components/ui/bad-alias.ts",
        source: 'import { privateThing } from "@/components/features/alpha/private"\nexport const leak = privateThing\n',
    },
    {
        file: "src/components/features/alpha/private.ts",
        source: "export const privateThing = 2\n",
    },
    {
        file: "src/components/features/beta/static.ts",
        source: 'import { privateThing } from "../alpha/private"\nexport const value = privateThing\n',
    },
    {
        file: "src/components/features/beta/dynamic.ts",
        source: "export async function load() {\n    return import('../alpha/private')\n}\n",
    },
    {
        file: "src/components/features/beta/type-only.ts",
        source: 'import type { privateThing } from "../alpha/private"\nexport type Value = typeof privateThing\n',
    },
    {
        file: "src/lib/bad-ui.ts",
        source: 'import { Badge } from "@/components/ui/Badge"\nexport const badge = Badge\n',
    },
    {
        file: "src/app/page.ts",
        source: "export const page = () => null\n",
    },
    {
        file: "src/components/features/gamma/route-import.ts",
        source: 'import { page } from "@/app/page"\nexport const route = page\n',
    },
    {
        file: "src/lib/cycle-a.ts",
        source: 'import { b } from "./cycle-b"\nexport const a = b\n',
    },
    {
        file: "src/lib/cycle-b.ts",
        source: 'import { a } from "./cycle-a"\nexport const b = a\n',
    },
    {
        file: "src/components/arc/vendored-leak.ts",
        source: 'import { Badge } from "@/components/ui/Badge"\nexport const badge = Badge\n',
    },
    {
        file: "src/components/ui/Badge.ts",
        source: "export const Badge = 'badge'\n",
    },
]

const EXPECTED: { rule: string; from: string }[] = [
    { rule: "ui-primitives-stay-generic", from: "src/components/ui/bad-alias.ts" },
    { rule: "no-cross-feature-private-imports", from: "src/components/features/beta/static.ts" },
    { rule: "no-cross-feature-private-imports", from: "src/components/features/beta/dynamic.ts" },
    { rule: "no-cross-feature-private-imports", from: "src/components/features/beta/type-only.ts" },
    { rule: "lib-has-no-ui-dependencies", from: "src/lib/bad-ui.ts" },
    {
        rule: "features-do-not-import-routes",
        from: "src/components/features/gamma/route-import.ts",
    },
    { rule: "no-circular", from: "src/lib/cycle-a.ts" },
    { rule: "arc-components-stay-vendored", from: "src/components/arc/vendored-leak.ts" },
]

const root = realpathSync(mkdtempSync(path.join(tmpdir(), "axvora-arch-")))
const originalCwd = process.cwd()
let failureCount = 0

try {
    for (const fixture of FIXTURES) {
        const target = path.join(root, fixture.file)
        mkdirSync(path.dirname(target), { recursive: true })
        writeFileSync(target, fixture.source)
    }

    writeFileSync(
        path.join(root, "tsconfig.json"),
        JSON.stringify(
            {
                compilerOptions: {
                    baseUrl: ".",
                    paths: { "@/*": ["./src/*"] },
                    strict: true,
                    module: "esnext",
                    moduleResolution: "bundler",
                    target: "ES2022",
                    jsx: "react-jsx",
                },
                include: ["src/**/*"],
            },
            null,
            2,
        ),
    )

    const ruleSet = structuredClone(configModule.default)
    ruleSet.options = {
        ...ruleSet.options,
        baseDir: ".",
        tsConfig: { fileName: "tsconfig.json" },
    }

    process.chdir(root)

    const { output } = await cruise(["src"], {
        ruleSet,
        outputType: "json",
        validate: true,
    })
    const result = (typeof output === "string" ? JSON.parse(output) : output) as ICruiseResult

    const seen = new Set(
        result.summary.violations.flatMap((violation) =>
            violation.from
                ? [
                      `${violation.rule.name}|${path.normalize(
                          path.relative(root, path.resolve(violation.from)),
                      )}`,
                  ]
                : [],
        ),
    )

    const failures = EXPECTED.filter(({ rule, from }) => !seen.has(`${rule}|${from}`))

    if (failures.length > 0) {
        console.error("Architecture rules did not fire as expected:")
        for (const failure of failures) console.error(`  - ${failure.rule} from ${failure.from}`)
        failureCount = failures.length
    } else {
        const rules = new Set(EXPECTED.map(({ rule }) => rule))
        console.log(
            `Architecture negative tests passed: ${rules.size} rules fired across ${EXPECTED.length} fixtures.`,
        )
    }
} finally {
    process.chdir(originalCwd)
    rmSync(root, { recursive: true, force: true })
}
process.exit(failureCount > 0 ? 1 : 0)
