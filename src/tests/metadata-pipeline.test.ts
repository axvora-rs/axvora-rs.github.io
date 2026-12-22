import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { describe, expect, it } from "vitest"

/**
 * End-to-end proof of the metadata pipeline against a synthetic ecosystem:
 * changing the authoritative Cargo version propagates to the snapshot and the
 * client facts projection, and the check mode rejects the stale artifact.
 * Uses `--output` so the real snapshot is never touched.
 */
describe("metadata generation pipeline", () => {
    it("propagates a Cargo version change and detects staleness", () => {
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
        const crateManifest = (version: string) =>
            `[package]\nname = "axvora"\nversion = "${version}"\nedition = "2024"\n\n[features]\ndefault = []\napi = []\n`
        writeFileSync(path.join(crate, "Cargo.toml"), crateManifest("1.2.3"))
        writeFileSync(path.join(crate, "src", "lib.rs"), "")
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
        const run = (args: string[]) =>
            Bun.spawnSync(["bun", script, ...args], {
                cwd: process.cwd(),
                env: { ...process.env, AXVORA_ECOSYSTEM_ROOT: ecosystem },
                stderr: "pipe",
                stdout: "pipe",
            })

        try {
            expect(run(["--output", output]).exitCode).toBe(0)
            const first = JSON.parse(readFileSync(path.join(output, "ecosystem.json"), "utf8"))
            expect(first.framework.version).toBe("1.2.3")
            expect(first.totals).toMatchObject({ repositories: 1, workspaces: 1, packages: 1 })
            expect(first.cli.commands[0]).toMatchObject({
                path: "hello",
                options: ["--help", "--name"],
            })
            expect(readFileSync(path.join(output, "facts.ts"), "utf8")).toContain(
                'FRAMEWORK_VERSION = "1.2.3"',
            )

            writeFileSync(path.join(crate, "Cargo.toml"), crateManifest("1.3.0"))
            const stale = run(["--check", "--output", output])
            expect(stale.exitCode).not.toBe(0)
            expect(stale.stderr.toString()).toContain("Stale generated metadata")

            expect(run(["--output", output]).exitCode).toBe(0)
            expect(readFileSync(path.join(output, "facts.ts"), "utf8")).toContain(
                'FRAMEWORK_VERSION = "1.3.0"',
            )
            expect(run(["--check", "--output", output]).exitCode).toBe(0)
        } finally {
            rmSync(root, { recursive: true, force: true })
        }
    }, 120_000)
})
