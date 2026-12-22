/**
 * Version identities for the site.
 *
 * - `FRAMEWORK_VERSION` is the Cargo workspace line (the Rust crates at HEAD).
 * - `PUBLISHED_FRAMEWORK_VERSION` is the latest crates.io publication.
 * - `WORKSPACE_RELEASE_TAG` is the GitHub release tag of the workspace line.
 * - `DOCS_VERSION` is this documentation site's own release from package.json.
 *
 * The workspace line and the published line are different builds; the site
 * labels them separately. Values are generated from Cargo metadata,
 * package.json, crates.io and the GitHub API.
 */
export { DOCS_VERSION, FRAMEWORK_REVISION, FRAMEWORK_VERSION } from "@/lib/generated/facts"
export {
    PUBLISHED_FRAMEWORK_VERSION,
    WORKSPACE_RELEASE_TAG,
} from "@/lib/generated/publication-facts"
