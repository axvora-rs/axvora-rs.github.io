import { describe, expect, it } from "bun:test"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

type Fixture = {
    root: string
    ecosystem: string
    output: string
    crate: string
    run: (args: string[]) => ReturnType<typeof Bun.spawnSync>
}

function createFixture(): Fixture {
    const root = mkdtempSync(path.join(tmpdir(), "axvora-metadata-"))
    const ecosystem = path.join(root, "ecosystem")
    const output = path.join(root, "out")
    const crate = path.join(ecosystem, "axvora", "crates", "axvora")
    mkdirSync(path.join(crate, "src"), { recursive: true })
    mkdirSync(output, { recursive: true })

    writeFileSync(
        path.join(ecosystem, "ecosystem.json"),
        JSON.stringify({
            schema: "axvora-migration-manifest/v1",
            target_org: "axvora-rs",
            source: { revision: "0123456789abcdef" },
            repositories: [
                {
                    name: "axvora",
                    responsibility: "Framework facade",
                    url: "https://github.com/axvora-rs/axvora",
                    default_branch: "master",
                },
            ],
        }),
    )
    writeFileSync(
        path.join(ecosystem, "axvora", "Cargo.toml"),
        '[workspace]\nmembers = ["crates/axvora"]\nresolver = "3"\n',
    )
    writeCrate(crate, "1.2.3")
    mkdirSync(path.join(ecosystem, "axvora", "apps", "cli", "tests", "fixtures"), {
        recursive: true,
    })
    writeFileSync(
        path.join(ecosystem, "axvora", "apps", "cli", "tests", "fixtures", "cli-help.txt"),
        [
            "=== axvora  ===",
            "Usage: axvora <COMMAND>",
            "",
            "Commands:",
            "  hello  Say hello",
            "",
            "=== axvora hello ===",
            "Say hello",
            "",
            "Usage: axvora hello [OPTIONS]",
            "",
            "Options:",
            "      --name <NAME>  Name",
            "  -h, --help         Print help",
            "",
        ].join("\n"),
    )

    const script = path.resolve("scripts/sync-ecosystem-metadata.ts")
    return {
        root,
        ecosystem,
        output,
        crate,
        run: (args) =>
            Bun.spawnSync(["bun", script, ...args], {
                cwd: process.cwd(),
                env: { ...process.env, AXVORA_ECOSYSTEM_ROOT: ecosystem },
                stderr: "pipe",
                stdout: "pipe",
            }),
    }
}

function writeCrate(crate: string, version: string): void {
    writeFileSync(
        path.join(crate, "Cargo.toml"),
        `[package]\nname = "axvora"\nversion = "${version}"\nedition = "2024"\n\n[features]\ndefault = []\napi = []\n`,
    )
    writeFileSync(path.join(crate, "src", "lib.rs"), "")
}

/**
 * End-to-end proof of the metadata pipeline against a synthetic ecosystem.
 * `--output` keeps the real snapshot untouched; Cargo runs offline.
 */
describe("metadata generation pipeline", () => {
    it("propagates a Cargo version change and detects staleness", () => {
        const fixture = createFixture()
        try {
            expect(fixture.run(["--output", fixture.output]).exitCode).toBe(0)
            const first = JSON.parse(
                readFileSync(path.join(fixture.output, "ecosystem.json"), "utf8"),
            )
            expect(first.framework.version).toBe("1.2.3")
            expect(first.totals).toMatchObject({ repositories: 1, workspaces: 1, packages: 1 })
            expect(first.cli.commands[0]).toMatchObject({
                path: "hello",
                options: ["--help", "--name"],
            })
            expect(readFileSync(path.join(fixture.output, "facts.ts"), "utf8")).toContain(
                'FRAMEWORK_VERSION = "1.2.3"',
            )

            writeCrate(fixture.crate, "1.3.0")
            const stale = fixture.run(["--check", "--output", fixture.output])
            expect(stale.exitCode).not.toBe(0)
            expect(stale.stderr?.toString() ?? "").toContain("Stale generated metadata")

            expect(fixture.run(["--output", fixture.output]).exitCode).toBe(0)
            expect(readFileSync(path.join(fixture.output, "facts.ts"), "utf8")).toContain(
                'FRAMEWORK_VERSION = "1.3.0"',
            )
            expect(fixture.run(["--check", "--output", fixture.output]).exitCode).toBe(0)
        } finally {
            rmSync(fixture.root, { recursive: true, force: true })
        }
    }, 120_000)

    it("is deterministic across repeated offline runs", () => {
        const fixture = createFixture()
        try {
            expect(fixture.run(["--output", fixture.output]).exitCode).toBe(0)
            const first = readFileSync(path.join(fixture.output, "ecosystem.json"), "utf8")
            expect(fixture.run(["--output", fixture.output]).exitCode).toBe(0)
            const second = readFileSync(path.join(fixture.output, "ecosystem.json"), "utf8")
            expect(second).toBe(first)
        } finally {
            rmSync(fixture.root, { recursive: true, force: true })
        }
    }, 120_000)

    it("reports a missing Cargo workspace and fails strict mode", () => {
        const fixture = createFixture()
        try {
            expect(fixture.run(["--output", fixture.output]).exitCode).toBe(0)
            rmSync(path.join(fixture.ecosystem, "axvora", "Cargo.toml"))

            const local = fixture.run(["--check", "--output", fixture.output])
            expect(local.exitCode).toBe(2)
            expect(local.stdout?.toString() ?? "").toContain("SKIPPED")

            const strict = fixture.run(["--check", "--strict", "--output", fixture.output])
            expect(strict.exitCode).toBe(1)
            expect(strict.stderr?.toString() ?? "").toContain("Missing Cargo workspaces")
        } finally {
            rmSync(fixture.root, { recursive: true, force: true })
        }
    }, 120_000)

    it("refuses to generate without a manifest or a prior snapshot", () => {
        const fixture = createFixture()
        try {
            rmSync(path.join(fixture.ecosystem, "ecosystem.json"))
            const result = fixture.run(["--output", path.join(fixture.root, "fresh")])
            expect(result.exitCode).not.toBe(0)
            expect(result.stderr?.toString() ?? "").toContain("No repository identities")
        } finally {
            rmSync(fixture.root, { recursive: true, force: true })
        }
    }, 120_000)

    it("rejects an invalid manifest schema", () => {
        const fixture = createFixture()
        try {
            writeFileSync(
                path.join(fixture.ecosystem, "ecosystem.json"),
                JSON.stringify({ schema: "not-the-manifest", repositories: [] }),
            )
            const result = fixture.run(["--output", fixture.output])
            expect(result.exitCode).not.toBe(0)
        } finally {
            rmSync(fixture.root, { recursive: true, force: true })
        }
    }, 120_000)
})
