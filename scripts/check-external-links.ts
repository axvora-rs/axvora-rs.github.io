/**
 * Opt-in external link check for documentation URLs.
 *
 *   bun run links:check:external
 *
 * Deliberately not part of `bun run check`: it needs network access and a
 * remote site can fail transiently. Run it before a release or when the
 * documentation's external links change, and fix real 4xx/5xx results.
 */
import { readFileSync } from "node:fs"
import path from "node:path"
import matter from "gray-matter"

const ATTEMPTS = 3
const TIMEOUT_MS = 15_000
const RETRY_DELAY_MS = 500

const urls = new Map<string, Set<string>>()
for (const rawFile of new Bun.Glob("src/content/en/**/*.mdx").scanSync({ onlyFiles: true })) {
    const file = path.normalize(rawFile)
    const { content } = matter(readFileSync(file, "utf8"))
    for (const match of content.matchAll(/\[[^\]]*\]\((https?:\/\/[^)\s]+)(?:\s+"[^"]*")?\)/g)) {
        const url = match[1]
        if (!url) continue
        const files = urls.get(url) ?? new Set<string>()
        files.add(file)
        urls.set(url, files)
    }
}

async function status(url: string): Promise<number | null> {
    for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
        try {
            const response = await fetch(url, {
                redirect: "follow",
                headers: {
                    accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                    "user-agent": "axvora-docs-link-check",
                },
                signal: AbortSignal.timeout(TIMEOUT_MS),
            })
            if (response.status < 500) return response.status
            if (attempt === ATTEMPTS) return response.status
        } catch {
            if (attempt === ATTEMPTS) return null
        }
        await Bun.sleep(RETRY_DELAY_MS * attempt)
    }
    return null
}

const failures: string[] = []
for (const [url, files] of [...urls].sort(([a], [b]) => a.localeCompare(b))) {
    const code = await status(url)
    const ok = code !== null && code < 400
    console.log(`${ok ? "ok  " : "FAIL"} ${code ?? "network-error"} ${url}`)
    if (!ok) failures.push(`${url} (${code ?? "network error"}) in ${[...files].join(", ")}`)
}

if (failures.length > 0) {
    console.error(`External link check failed (${failures.length}):`)
    for (const failure of failures) console.error(`  - ${failure}`)
    process.exit(1)
}

console.log(`External links passed: ${urls.size} unique URLs.`)
