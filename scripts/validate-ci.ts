import { readFileSync } from "node:fs"

/**
 * Validates the CI workflow as configuration: immutable action pins, fail-closed
 * steps, frozen installs without lifecycle scripts, and the presence of every
 * mandatory gate. Catches silent weakening without needing a CI run.
 */
type Step = {
    name?: string
    uses?: string
    run?: string
    "continue-on-error"?: boolean
}

type Job = {
    if?: string
    steps?: Step[]
    env?: Record<string, string>
}

type Workflow = {
    permissions?: Record<string, string>
    jobs?: Record<string, Job>
}

const workflow = Bun.YAML.parse(readFileSync(".github/workflows/test.yml", "utf8")) as Workflow
const deployWorkflow = Bun.YAML.parse(
    readFileSync(".github/workflows/deploy-pages.yml", "utf8"),
) as Workflow
const jobs = workflow.jobs ?? {}
const problems: string[] = []
const pinned = /@[0-9a-f]{40}$/

for (const required of ["quality", "build", "metadata", "e2e", "security", "performance"]) {
    if (!jobs[required]) problems.push(`missing mandatory job: ${required}`)
}

if (workflow.permissions?.contents !== "read") {
    problems.push("workflow permissions must default to contents: read")
}

function validateStep(name: string, jobName: string, step: Step): void {
    if (step.uses && !pinned.test(step.uses)) {
        problems.push(`${name}/${jobName}: action is not pinned to a commit SHA: ${step.uses}`)
    }
    if (step["continue-on-error"]) {
        problems.push(`${name}/${jobName}: continue-on-error is forbidden on mandatory checks`)
    }
    if (!step.run?.includes("bun install")) return
    if (!step.run.includes("--frozen-lockfile")) {
        problems.push(`${name}/${jobName}: install must use --frozen-lockfile`)
    }
    if (!step.run.includes("--ignore-scripts")) {
        problems.push(`${name}/${jobName}: install must use --ignore-scripts`)
    }
}

function validateSteps(name: string, target: Workflow): void {
    for (const [jobName, job] of Object.entries(target.jobs ?? {})) {
        for (const step of job.steps ?? []) validateStep(name, jobName, step)
    }
}

validateSteps("test", workflow)
validateSteps("deploy-pages", deployWorkflow)

const deploy = deployWorkflow as Workflow & { env?: Record<string, string> }
if (deploy.permissions?.contents !== "read") {
    problems.push("deploy workflow permissions must include contents: read")
}
if (deploy.permissions?.pages !== "write" || deploy.permissions?.["id-token"] !== "write") {
    problems.push("deploy workflow needs pages: write and id-token: write")
}
if (deploy.env?.AXVORA_STATIC_EXPORT !== "1") {
    problems.push("deploy workflow must build the static export")
}
if (!deploy.env?.NEXT_PUBLIC_SITE_URL) {
    problems.push("deploy workflow must set the public site URL")
}

const quality = JSON.stringify(jobs.quality ?? {})
for (const command of [
    "lint:check",
    "format:check",
    "typecheck",
    "arch:check",
    "arch:test",
    "hardcoded:check",
    "hardcoded:test",
    "deadcode:check",
    "docs:check",
    "ci:validate",
    "test:all",
]) {
    if (!quality.includes(command)) problems.push(`quality job is missing: ${command}`)
}

if (!JSON.stringify(jobs.build ?? {}).includes("budget:check")) {
    problems.push("build job is missing the bundle budget")
}
const metadataJob = jobs.metadata
const metadata = JSON.stringify(metadataJob ?? {})
if (!metadata.includes("metadata:check:strict")) {
    problems.push("metadata job is missing the strict metadata check")
}
if (!metadata.includes("AXVORA_ECOSYSTEM_ROOT")) {
    problems.push("metadata job must point at checked-out ecosystem repositories")
}
if (!metadata.includes("git -C")) {
    problems.push("metadata job must check out the ecosystem at pinned revisions")
}
const metadataIf = metadataJob?.if ?? ""
if (!(metadataIf.includes("schedule") && metadataIf.includes("workflow_dispatch"))) {
    problems.push("metadata job must run only on schedule or workflow_dispatch")
}
if (!JSON.stringify(jobs.security ?? {}).includes("bun audit")) {
    problems.push("security job is missing bun audit")
}
const e2e = JSON.stringify(jobs.e2e ?? {})
if (!e2e.includes("playwright install") || !e2e.includes("chromium")) {
    problems.push("e2e job must install Chromium for Playwright")
}
if (e2e.includes("firefox") || e2e.includes("webkit")) {
    problems.push("e2e job must use Chromium only (no firefox/webkit)")
}
if (e2e.includes("PLAYWRIGHT_ALL_BROWSERS")) {
    problems.push("e2e job must not enable PLAYWRIGHT_ALL_BROWSERS")
}
if (e2e.match(/test:visual:update|--update-snapshots/)) {
    problems.push("e2e job must never update visual baselines")
}
const performanceJob = jobs.performance
const performance = JSON.stringify(performanceJob ?? {})
if (!performance.includes("perf:lighthouse")) {
    problems.push("performance job is missing the Lighthouse CI command")
}
const performanceIf = performanceJob?.if ?? ""
if (
    !(
        performanceIf.includes("schedule") &&
        (performanceIf.includes("refs/heads/master") || performanceIf.includes("workflow_dispatch"))
    )
) {
    problems.push(
        "performance job must be limited to schedule/master/workflow_dispatch (not every PR)",
    )
}

if (problems.length > 0) {
    console.error(`CI workflow validation failed (${problems.length}):`)
    for (const problem of problems) console.error(`  - ${problem}`)
    process.exit(1)
}

console.log(`CI workflow validation passed: ${Object.keys(jobs).length} jobs, all gates present.`)
