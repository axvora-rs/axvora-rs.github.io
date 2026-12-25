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
// Measured 2026-12-22: /en 194.1 KB, docs 209.2 KB (module scripts, per-asset
// gzip). The excluded `noModule` polyfill chunk is ~39 KB and is never fetched
// by the declared browser targets (all support ES modules); the Playwright
// network test still enforces real transferred bytes at 220 KB. This static
// gate keeps the 250 KB target, leaving 16% headroom rather than 1%.
const DEFAULT_JS_BUDGET_KB = 250
const DEFAULT_CSS_BUDGET_KB = 30
const ROUTE_BUDGETS_KB: Record<string, { js: number; css: number }> = {
    // Measured 2026-12-25: /en 255.3 KB after interactive landing demos were added.
    // Keep tight; reduce by code-splitting/lazy-loading landing sections if it grows.
    "/en": { js: 260, css: 30 },
}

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

function sumAssets(urls: Iterable<string>): number {
    let bytes = 0
    for (const url of new Set(urls)) bytes += assetSize(url)
    return bytes
}

/**
 * Scripts marked `noModule` are only fetched by browsers without ES module
 * support. Every declared browser target supports modules (Chrome/Edge/Firefox
 * 111+, Safari 16.4+), so counting Next's legacy polyfill chunk would measure an
 * asset those browsers never request. The Playwright network test still
 * enforces real transferred bytes.
 */
function moduleScriptUrls(html: string): string[] {
    const urls: string[] = []
    for (const match of html.matchAll(/<script[^>]*>/g)) {
        const tag = match[0]
        if (/\bnomodule\b/i.test(tag)) continue
        const src = /src="([^"]+\.js)"/.exec(tag)?.[1]
        if (src?.startsWith("/_next/")) urls.push(src)
    }
    return urls
}

function styleUrls(html: string): string[] {
    const urls: string[] = []
    for (const match of html.matchAll(/<link[^>]+href="([^"]+\.css)"/g)) {
        const url = match[1]
        if (url?.startsWith("/_next/")) urls.push(url)
    }
    return urls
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
        jsKb: sumAssets(moduleScriptUrls(html)) / KB,
        cssKb: sumAssets(styleUrls(html)) / KB,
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
