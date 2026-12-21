/**
 * Renders the social preview card with the locally installed Chrome and the
 * site's real typography. Run `bun run og:generate` after a brand change; the
 * resulting /og.png is committed so the build never depends on Chrome.
 */
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { DOCS_VERSION } from "../src/lib/versions"

const OUT = resolve(import.meta.dir, "../public/og.png")
const CHROME =
    process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

const LOGO_PATH =
    "M14.1874 45.4802H1.11719V31.2061L20.7379 2.51562H33.8037V20.0335H46.8819V45.4802H27.2784V24.0106L14.1874 45.4802Z"

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet" />
<style>
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1200px; height: 630px; }
  body {
    position: relative;
    overflow: hidden;
    background: #f8f5ef;
    color: #1c1a17;
    font-family: "Instrument Serif", Georgia, serif;
  }
  .grid {
    position: absolute; inset: 0;
    background-image:
      linear-gradient(to right, #e6e1d6 1px, transparent 1px),
      linear-gradient(to bottom, #e6e1d6 1px, transparent 1px);
    background-size: 32px 32px;
    mask-image: radial-gradient(ellipse 80% 90% at 20% 10%, #000 30%, transparent 100%);
  }
  .glow {
    position: absolute; width: 520px; height: 520px; right: -120px; top: -180px;
    border-radius: 999px; background: #c24a1e; opacity: .12; filter: blur(90px);
  }
  .frame {
    position: relative; display: flex; flex-direction: column; justify-content: space-between;
    width: 100%; height: 100%; padding: 56px 64px 48px; border: 0;
  }
  header { display: flex; align-items: center; justify-content: space-between; }
  .brand { display: flex; align-items: center; gap: 14px; }
  .brand svg { width: 34px; height: 34px; }
  .brand b { font-weight: 400; font-size: 34px; letter-spacing: -.02em; }
  .brand sup { font-size: 14px; vertical-align: super; }
  .meta {
    font-family: "Geist Mono", ui-monospace, monospace; font-size: 15px;
    letter-spacing: .14em; text-transform: uppercase; color: #6b665e;
    display: flex; align-items: center; gap: 12px;
  }
  .meta i { width: 8px; height: 8px; background: #c24a1e; display: inline-block; }
  h1 { font-weight: 400; font-size: 132px; line-height: .94; letter-spacing: -.035em; }
  h1 em { font-style: italic; color: #c24a1e; }
  h1 span { display: block; }
  h1 .second { color: #3c3833; }
  footer {
    display: flex; align-items: flex-end; justify-content: space-between;
    border-top: 1px solid #ddd7ca; padding-top: 22px;
    font-family: "Geist Mono", ui-monospace, monospace; font-size: 15px;
    letter-spacing: .12em; text-transform: uppercase; color: #6b665e;
  }
  footer b { color: #1c1a17; font-weight: 500; }
</style>
</head>
<body>
  <div class="grid"></div>
  <div class="glow"></div>
  <div class="frame">
    <header>
      <div class="brand">
        <svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><path fill="#1c1a17" d="${LOGO_PATH}" /></svg>
        <b>Axvora<sup>&reg;</sup></b>
      </div>
      <div class="meta"><i></i> pre-1.0 &middot; v${DOCS_VERSION}</div>
    </header>
    <h1>
      <span>Build backends.</span>
      <span class="second"><em>Compose</em> the rest.</span>
    </h1>
    <footer>
      <span><b>Composable Rust application framework</b></span>
      <span>github.com/axvora-rs</span>
    </footer>
  </div>
</body>
</html>`

const dir = await mkdtemp(join(tmpdir(), "axvora-og-"))
const file = join(dir, "og.html")
await writeFile(file, html, "utf8")
await mkdir(resolve(import.meta.dir, "../public"), { recursive: true })

const result = Bun.spawnSync([
    CHROME,
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--window-size=1200,630",
    "--force-device-scale-factor=1",
    "--virtual-time-budget=8000",
    `--screenshot=${OUT}`,
    `file://${file}`,
])

if (result.exitCode !== 0) {
    console.error(result.stderr.toString())
    await rm(dir, { recursive: true, force: true })
    process.exit(1)
}

await rm(dir, { recursive: true, force: true })
console.log(`wrote ${OUT}`)
