/**
 * Version identities for the site.
 *
 * - `FRAMEWORK_VERSION` comes from Cargo package metadata (the Rust crates).
 * - `DOCS_VERSION` is this documentation site's own release from package.json.
 *
 * Both are generated into `src/lib/generated/facts.ts` by
 * `scripts/sync-ecosystem-metadata.ts`; the full snapshot with provenance is
 * `src/lib/generated/ecosystem.json`, validated by `src/config/ecosystem.ts`.
 */
export { DOCS_VERSION, FRAMEWORK_VERSION } from "@/lib/generated/facts"
