import type { MDXComponents } from "mdx/types"
import type { ThHTMLAttributes } from "react"
import CodeBlock from "@/components/features/docs/code-block/CodeBlock"
import { Link } from "@/i18n/navigation"
import { cn, slugify } from "@/lib/utils"

function alignClass(align: ThHTMLAttributes<HTMLTableCellElement>["align"]) {
    if (align === "center") return "text-center"
    if (align === "right") return "text-right"
    if (align === "justify") return "text-justify"
    return "text-left"
}

const components: MDXComponents = {
    table: ({ children }) => {
        return (
            <div className="not-prose my-6 rounded-lg border bg-background">
                <section
                    aria-label="Table"
                    // biome-ignore lint/a11y/noNoninteractiveTabindex: a horizontally scrollable table must be keyboard reachable
                    tabIndex={0}
                    className="w-full overflow-x-auto scrollbar-overlay"
                >
                    <table className="w-full min-w-150 border-separate border-spacing-0 text-sm">
                        {children}
                    </table>
                </section>
            </div>
        )
    },

    th: ({ children, align, className, ...props }) => (
        <th
            {...props}
            className={cn(
                "border-b border-r bg-secondary px-3 py-3 align-bottom font-medium last:border-r-0",
                alignClass(align),
                className,
            )}
        >
            {children}
        </th>
    ),

    td: ({ children, align, className, ...props }) => (
        <td
            {...props}
            className={cn(
                "border-b border-r border-dashed px-3 py-2 align-top last:border-r-0 [tr:last-child_&]:border-b-0",
                alignClass(align),
                className,
            )}
        >
            {children}
        </td>
    ),

    em: ({ children }) => <em className="font-light text-muted-foreground">{children}</em>,

    a: ({ children, href }) => {
        const isExternal = typeof href === "string" && /^https?:\/\//.test(href)

        if (isExternal) {
            return (
                <a
                    className="text-primary no-underline hover:underline"
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    {children}
                </a>
            )
        }

        return (
            <Link className="text-primary no-underline hover:underline" href={href}>
                {children}
            </Link>
        )
    },

    hr: () => <hr className="border-border" />,

    ul: ({ children }) => {
        return <ul className="pl-2">{children}</ul>
    },

    ol: ({ children }) => {
        return <ol className="pl-2">{children}</ol>
    },

    li: ({ children }) => {
        return (
            <li className="list-disc list-outside ml-2 pl-1 marker:text-foreground marker:font-light">
                {children}
            </li>
        )
    },

    h2: ({ children }) => {
        const id = slugify(children?.toString())
        return (
            <h2 id={id} className="scroll-mt-sticky-nested text-2xl font-semibold">
                {children}
            </h2>
        )
    },
    h3: ({ children }) => {
        const id = slugify(children?.toString())
        return (
            <h3 id={id} className="scroll-mt-sticky-nested text-xl font-semibold">
                {children}
            </h3>
        )
    },
    h4: ({ children }) => {
        const id = slugify(children?.toString())
        return (
            <h4 id={id} className="scroll-mt-sticky-nested">
                {children}
            </h4>
        )
    },
    h5: ({ children }) => {
        const id = slugify(children?.toString())
        return (
            <h5 id={id} className="scroll-mt-sticky-nested">
                {children}
            </h5>
        )
    },

    code: ({ children }) => {
        return (
            <code className="inline-block max-w-full break-words text-xs not-prose bg-secondary border rounded-md px-1.25 py-0.5 font-mono">
                {children}
            </code>
        )
    },

    pre: async ({ children, title, mode = "scroll", showLineNumbers }) => {
        const codeElement = children as React.ReactElement<{
            children: string
            className?: string
        }>

        const code = codeElement?.props?.children?.trimEnd() ?? ""
        const className = codeElement?.props?.className ?? ""
        const lang = className.replace("language-", "") || "text"

        return (
            <CodeBlock
                mode={mode}
                code={code}
                lang={lang}
                title={title}
                showLineNumbers={showLineNumbers}
            />
        )
    },
}

export function useMDXComponents(): MDXComponents {
    return components
}
