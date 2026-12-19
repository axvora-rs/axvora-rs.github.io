"use client"

import {
    CircleCheckIcon,
    InfoIcon,
    Loader2Icon,
    OctagonXIcon,
    TriangleAlertIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

export default function Toaster({ ...props }: ToasterProps) {
    const { theme = "system" } = useTheme()

    return (
        <Sonner
            theme={theme as ToasterProps["theme"]}
            className="toaster group"
            richColors
            toastOptions={{ style: { boxShadow: "none" } }}
            offset={{ bottom: "2.5rem" }}
            mobileOffset={{ bottom: "1.5rem" }}
            icons={{
                success: <CircleCheckIcon className="size-4" />,
                info: <InfoIcon className="size-4" />,
                warning: <TriangleAlertIcon className="size-4" />,
                error: <OctagonXIcon className="size-4" />,
                loading: <Loader2Icon className="size-4 animate-spin" />,
            }}
            style={
                {
                    "--normal-bg": "var(--color-background)",
                    "--normal-text": "var(--color-foreground)",
                    "--normal-border": "var(--color-border)",
                    "--border-radius": "0.8rem",

                    "--error-bg": "var(--color-destructive)",
                    "--error-text": "var(--color-destructive-foreground)",
                    "--error-border": "var(--color-destructive)",
                    "--success-bg": "var(--color-background)",
                    "--success-text": "var(--color-foreground)",
                    "--success-border": "var(--color-border)",
                    "--info-bg": "var(--color-background)",
                    "--info-text": "var(--color-foreground)",
                    "--info-border": "var(--color-border)",
                    "--warning-bg": "var(--color-background)",
                    "--warning-text": "var(--color-foreground)",
                    "--warning-border": "var(--color-border)",
                } as React.CSSProperties
            }
            {...props}
        />
    )
}
