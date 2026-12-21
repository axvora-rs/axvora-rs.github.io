import { toJsxRuntime } from "hast-util-to-jsx-runtime"
import type { CSSProperties } from "react"
import { Fragment, jsx, jsxs } from "react/jsx-runtime"
import { getCodeThemeColors, highlightToHast } from "@/lib/shiki"
import type { CodeBlock } from "@/types/code"
import CodeBlockClient from "./CodeBlockClient"

type DocCodeBlockProps = CodeBlock

/**
 * Highlights on the server, so the client only receives markup for the copy
 * button, install tabs and expand toggle instead of the HAST runtime.
 */
export default async function DocCodeBlock({
    code,
    lang,
    title = undefined,
    mode = "scroll",
    installTabs,
    showLineNumbers,
    className,
}: DocCodeBlockProps) {
    const { highlighter } = await getCodeThemeColors()

    const hast = highlightToHast(highlighter, code, lang)

    let preStyle: CSSProperties | undefined

    const content = toJsxRuntime(hast, {
        Fragment,
        jsx,
        jsxs,
        components: {
            // The interactive wrapper owns <pre>; keep only its contents here.
            pre: (props) => {
                preStyle = props.style as CSSProperties | undefined
                return <>{props.children}</>
            },
            code: (props) => (
                <code className="font-mono" {...props}>
                    {props.children}
                </code>
            ),
        },
    })

    return (
        <CodeBlockClient
            content={content}
            code={code}
            lang={lang}
            mode={mode}
            {...(preStyle === undefined ? {} : { preStyle })}
            {...(title === undefined ? {} : { title })}
            {...(installTabs === undefined ? {} : { installTabs })}
            {...(showLineNumbers === undefined ? {} : { showLineNumbers })}
            {...(className === undefined ? {} : { className })}
        />
    )
}
