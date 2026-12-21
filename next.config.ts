// next.config.ts

import createMDX from "@next/mdx"
import type { NextConfig } from "next"
import createNextIntlPlugin from "next-intl/plugin"

const staticExport = process.env.AXVORA_STATIC_EXPORT === "1"

const nextConfig: NextConfig = {
    pageExtensions: ["js", "jsx", "mdx", "ts", "tsx"],
    devIndicators: false,
    poweredByHeader: false,
    reactStrictMode: true,
    // GitHub Pages deployment (see docs/deployment.md): env-gated so the
    // default Node-server build keeps redirects() and proxy behavior.
    ...(staticExport ? { output: "export" as const } : {}),
    experimental: {
        optimizePackageImports: ["lucide-react", "motion"],
    },

    async redirects() {
        if (staticExport) return []
        return [
            {
                source: "/",
                destination: "/en",
                permanent: true,
            },
            {
                source: "/:locale/docs/getting-started",
                destination: "/:locale/docs/getting-started/installation",
                permanent: true,
            },
            {
                source: "/:locale/docs",
                destination: "/:locale/docs/getting-started/installation",
                permanent: true,
            },
        ]
    },
}

const withMDX = createMDX({
    extension: /\.(md|mdx)$/,
    options: {
        remarkPlugins: ["remark-frontmatter", "remark-gfm"],
        rehypePlugins: ["rehype-mdx-code-props"],
    },
})

const withNextIntl = createNextIntlPlugin()

export default withMDX(withNextIntl(nextConfig))
