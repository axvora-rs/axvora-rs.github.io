import type { MetadataRoute } from "next"
import { BRAND } from "@/lib/constants"

export const dynamic = "force-static"

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: `${BRAND} - the composable application framework for Rust`,
        short_name: BRAND,
        description:
            "A modular, async-first application framework for Rust built on Axum and Tokio.",
        start_url: "/en",
        display: "standalone",
        background_color: "#f8f5ef",
        theme_color: "#1c1a17",
        icons: [
            { src: "/icon0.svg", sizes: "any", type: "image/svg+xml" },
            { src: "/icon1.png", sizes: "96x96", type: "image/png" },
            { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
        ],
    }
}
