import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { gzipSync } from "node:zlib"

/**
 * Route-level budget for first-load JavaScript and CSS. It reads the
 * prerendered production HTML and measures exactly the assets the browser is
 * told to request, so the check tracks the shipped artifact rather than a
 * framework-internal manifest. The Playwright network test cross-checks these
 * numbers against real browser requests.
 *
 * Update a budget only with a measured reason.
 */

const KB = 1024
// Measured 2026-12 after the server-first pass: /en 232.0 KB, docs 247.7 KB
// (per-asset gzip sum). The browser reports 197.4 KB and 213.5 KB transferred
// with Brotli, which the Playwright network test enforces at 220 KB. This
// static gate stays at the 250 KB target: 247.7 leaves only 2.3 KB, so a lower
// ceiling would be brittle rather than meaningful.
const DEFAULT_JS_BUDGET_KB = 250
const DEFAULT_CSS_BUDGET_KB = 30
const ROUTE_BUDGETS_KB: Record<string, { js: number; css: number }> = {}

type RouteMeasurement = {
    route: string
    jsKb: number
    cssKb: number
    jsBudgetKb: number
    cssBudgetKb: number
}

const appHtml = path.join(".next", "server", "app")

if (!existsSync(appHtml)) {
    console.error(`Missing ${appHtml}. Run "bun run build" before the budget check.`)
    process.exit(1)
}

function assetSize(url: string): number {
    const relative = url.replace(/^\/_next\//, "")
    const file = path.join(".next", relative)
    if (!existsSync(file)) {
        console.error(`Referenced asset is missing from the build: ${url}`)
        process.exit(1)
    }
    return gzipSync(readFileSync(file)).byteLength
}

function sumAssets(html: string, pattern: RegExp): number {
    const urls = new Set<string>()
    for (const match of html.matchAll(pattern)) {
        const url = match[1]
        if (url?.startsWith("/_next/")) urls.add(url)
    }
    let bytes = 0
    for (const url of urls) bytes += assetSize(url)
    return bytes
}

const measurements: RouteMeasurement[] = []

for (const file of new Bun.Glob(".next/server/app/**/*.html").scanSync({ onlyFiles: true })) {
    const relative = path.relative(appHtml, file).replace(/\.html$/, "")
    const route = `/${relative.split(path.sep).join("/")}`.replace(/\/index$/, "") || "/"
    const html = readFileSync(file, "utf8")
    const budget = ROUTE_BUDGETS_KB[route] ?? {
        js: DEFAULT_JS_BUDGET_KB,
        css: DEFAULT_CSS_BUDGET_KB,
    }

    measurements.push({
        route,
        jsKb: sumAssets(html, /<script[^>]+src="([^"]+\.js)"/g) / KB,
        cssKb: sumAssets(html, /<link[^>]+href="([^"]+\.css)"/g) / KB,
        jsBudgetKb: budget.js,
        cssBudgetKb: budget.css,
    })
}

if (measurements.length === 0) {
    console.error("No prerendered HTML found to measure.")
    process.exit(1)
}

measurements.sort((a, b) => b.jsKb - a.jsKb)

for (const row of measurements) {
    const jsFailed = row.jsKb > row.jsBudgetKb
    const cssFailed = row.cssKb > row.cssBudgetKb
    const marker = jsFailed || cssFailed ? "FAIL" : "ok"
    console.log(
        `${marker.padEnd(4)} js ${row.jsKb.toFixed(1).padStart(6)}/${row.jsBudgetKb} KB  css ${row.cssKb.toFixed(1).padStart(5)}/${row.cssBudgetKb} KB  ${row.route}`,
    )
}

const failures = measurements.filter(
    (row) => row.jsKb > row.jsBudgetKb || row.cssKb > row.cssBudgetKb,
)

if (failures.length > 0) {
    console.error(`\n${failures.length} route(s) exceed their asset budget.`)
    process.exit(1)
}

console.log(`\nAll ${measurements.length} route(s) within JavaScript and CSS budgets.`)
