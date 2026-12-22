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
const jobs = workflow.jobs ?? {}
const problems: string[] = []
const pinned = /@[0-9a-f]{40}$/

for (const required of ["quality", "build", "metadata", "e2e", "security", "performance"]) {
    if (!jobs[required]) problems.push(`missing mandatory job: ${required}`)
}

if (workflow.permissions?.contents !== "read") {
    problems.push("workflow permissions must default to contents: read")
}

for (const [jobName, job] of Object.entries(jobs)) {
    for (const step of job.steps ?? []) {
        if (step.uses && !pinned.test(step.uses)) {
            problems.push(`${jobName}: action is not pinned to a commit SHA: ${step.uses}`)
        }
        if (step["continue-on-error"]) {
            problems.push(`${jobName}: continue-on-error is forbidden on mandatory checks`)
        }
        if (step.run?.includes("bun install")) {
            if (!step.run.includes("--frozen-lockfile")) {
                problems.push(`${jobName}: install must use --frozen-lockfile`)
            }
            if (!step.run.includes("--ignore-scripts")) {
                problems.push(`${jobName}: install must use --ignore-scripts`)
            }
        }
    }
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
const metadata = JSON.stringify(jobs.metadata ?? {})
if (!metadata.includes("metadata:check:strict")) {
    problems.push("metadata job is missing the strict metadata check")
}
if (!metadata.includes("AXVORA_ECOSYSTEM_ROOT")) {
    problems.push("metadata job must point at checked-out ecosystem repositories")
}
if (!metadata.includes("git -C")) {
    problems.push("metadata job must check out the ecosystem at pinned revisions")
}
if (!JSON.stringify(jobs.security ?? {}).includes("bun audit")) {
    problems.push("security job is missing bun audit")
}
if (!JSON.stringify(jobs.e2e ?? {}).includes("PLAYWRIGHT_ALL_BROWSERS")) {
    problems.push("e2e job is missing the cross-browser configuration")
}
if (JSON.stringify(jobs.e2e ?? {}).match(/test:visual:update|--update-snapshots/)) {
    problems.push("e2e job must never update visual baselines")
}
const performanceJob = jobs.performance
const performance = JSON.stringify(performanceJob ?? {})
if (!performance.includes("perf:lighthouse")) {
    problems.push("performance job is missing the Lighthouse CI command")
}
if (performanceJob?.if) {
    problems.push("performance job must run on every frontend change, not be conditionally skipped")
}

if (problems.length > 0) {
    console.error(`CI workflow validation failed (${problems.length}):`)
    for (const problem of problems) console.error(`  - ${problem}`)
    process.exit(1)
}

console.log(`CI workflow validation passed: ${Object.keys(jobs).length} jobs, all gates present.`)
