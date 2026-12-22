/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
    forbidden: [
        { name: "no-circular", severity: "error", from: {}, to: { circular: true } },
        { name: "not-to-unresolvable", severity: "error", from: {}, to: { couldNotResolve: true } },
        {
            name: "no-dev-deps-in-src",
            severity: "error",
            from: { path: "^src/", pathNot: "\\.(test|spec)\\.(ts|tsx)$" },
            to: { dependencyTypes: ["npm-dev"] },
        },
        {
            name: "no-orphans",
            severity: "warn",
            from: {
                orphan: true,
                pathNot: [
                    "^src/app/",
                    "^\\.dependency-cruiser\\.cjs$",
                    "\\.d\\.ts$",
                    "^next\\.config\\.ts$",
                    "^mdx-components\\.tsx$",
                    "^vitest\\.config\\.mts$",
                    "^playwright\\.config\\.ts$",
                    "^scripts/",
                ],
            },
            to: {},
        },
        {
            name: "ui-primitives-stay-generic",
            severity: "error",
            from: { path: "^src/components/ui/" },
            to: { path: "^src/components/features/" },
        },
        {
            name: "arc-components-stay-vendored",
            severity: "error",
            from: { path: "^src/components/arc/" },
            to: { path: "^src/(app|hooks)/|^src/components/(?!arc)" },
        },
        {
            name: "lib-has-no-ui-dependencies",
            severity: "error",
            from: { path: "^src/lib/" },
            to: { path: "^src/(app|components|hooks)/" },
        },
        {
            name: "features-do-not-import-routes",
            severity: "error",
            from: { path: "^src/components/features/" },
            to: { path: "^src/app/" },
        },
        {
            name: "no-cross-feature-private-imports",
            severity: "error",
            from: { path: "^src/components/features/([^/]+)/" },
            to: {
                path: "^src/components/features/([^/]+)/",
                pathNot: "^src/components/features/$1/",
            },
        },
    ],
    options: {
        doNotFollow: { path: "node_modules" },
        exclude: {
            // Anchored segments: an unanchored `public` also matched
            // `src/config/publications.ts` and silently dropped it from the cruise.
            path: "(^|/)(\\.next|graphify-out|test-results|playwright-report|public)(/|$)|^src/content/",
        },
        tsPreCompilationDeps: true,
        tsConfig: { fileName: "tsconfig.json" },
        enhancedResolveOptions: {
            exportsFields: ["exports"],
            conditionNames: ["import", "require", "node", "default"],
        },
        reporterOptions: {
            dot: {},
            archi: {},
            text: {},
        },
    },
}
