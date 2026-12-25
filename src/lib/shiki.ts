import "server-only"
import { type BundledTheme, getSingletonHighlighter, type HighlighterGeneric } from "shiki"
import type { CodeHast } from "@/types/code"

const themes: Record<"light" | "dark", BundledTheme> = {
    light: "github-light",
    dark: "github-dark",
}

export function highlightToHast(
    highlighter: HighlighterGeneric<never, never>,
    code: string,
    lang: string,
): CodeHast {
    return highlighter.codeToHast(code, {
        lang,
        themes,
        defaultColor: false,
        colorReplacements: {
            // Replace the background color of the dark theme.
            "#24292e": "oklch(0.1606 0.0053 145.3)",
            // GitHub Dark's comment grey is 4.07:1 on that darker panel;
            // lift it to the theme's readable muted tone for WCAG AA.
            "github-dark": {
                "#6a737d": "#8b949e",
            },
            // GitHub Light's keyword red is 4.28:1 on the paper background.
            // Primer's darker red clears 5:1 without changing the palette.
            "github-light": {
                "#d73a49": "#cf222e",
            },
        },
    })
}

export async function getCodeThemeColors() {
    const highlighter = await getSingletonHighlighter({
        themes: Object.values(themes),
        langs: ["tsx", "ts", "css", "bash", "yaml", "markdown", "toml", "rust", "sh"],
    })

    return {
        light: highlighter.getTheme(themes.light).bg,
        dark: highlighter.getTheme(themes.dark).bg,
        highlighter,
    }
}
