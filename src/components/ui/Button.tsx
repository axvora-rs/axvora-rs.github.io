import { cva, type VariantProps } from "class-variance-authority"
import { type ComponentProps, cloneElement, isValidElement, type ReactElement } from "react"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-none text-sm font-semibold uppercase tracking-meta-token transition-[color,background-color,border-color,transform] duration-[var(--motion-fast)] ease-[var(--ease-out)] hover:-translate-y-px active:scale-[0.98] motion-reduce:transform-none motion-reduce:hover:translate-y-0 touch-manipulation disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
    {
        variants: {
            variant: {
                default: "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
                destructive:
                    "bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
                outline:
                    "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
                secondary: "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80",
                ghost: "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
                link: "text-primary underline-offset-4 hover:underline",
            },
            size: {
                default: "h-9 px-4 py-2 has-[>svg]:px-3",
                sm: "h-8 rounded-none gap-1.5 px-3 has-[>svg]:px-2.5",
                lg: "h-11 rounded-none px-6 has-[>svg]:px-4",
                icon: "size-9",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    },
)

type ButtonProps = ComponentProps<"button"> &
    VariantProps<typeof buttonVariants> & {
        asChild?: boolean
    }

/**
 * Renders a styled button, or merges the styles into its single child when
 * `asChild` is set. The merge is plain React so the component stays usable from
 * Server Components instead of pulling a client-side Slot into every page.
 */
export default function Button({
    className,
    variant,
    size,
    asChild = false,
    children,
    ...props
}: ButtonProps) {
    const classes = cn(buttonVariants({ variant, size, className }))

    if (asChild && isValidElement(children)) {
        const child = children as ReactElement<Record<string, unknown>>
        const childProps = child.props

        const merged: Record<string, unknown> = {
            ...props,
            ...childProps,
            className: cn(classes, childProps.className as string | undefined),
        }

        for (const key of Object.keys(props)) {
            const own = (props as Record<string, unknown>)[key]
            const inherited = childProps[key]
            if (
                typeof own === "function" &&
                typeof inherited === "function" &&
                key.startsWith("on")
            ) {
                merged[key] = (...args: unknown[]) => {
                    ;(inherited as (...a: unknown[]) => void)(...args)
                    ;(own as (...a: unknown[]) => void)(...args)
                }
            }
        }

        return cloneElement(child, merged)
    }

    return (
        <button data-slot="button" className={classes} {...props}>
            {children}
        </button>
    )
}
