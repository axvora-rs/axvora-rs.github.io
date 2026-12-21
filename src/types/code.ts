import type { codeToHast } from "shiki"

export type CodeHast = Awaited<ReturnType<typeof codeToHast>>

type CodeBlockMode = "expand" | "scroll" | "preview"

type CodeBlockTabs = {
    label: string
    value: string
}

export type CodeBlock = {
    code: string
    lang: string
    title?: string
    installTabs?: CodeBlockTabs[]
    mode?: CodeBlockMode
    showLineNumbers?: boolean
    className?: string
}
