"use client"

import { Monitor, Moon, Sun } from "lucide-react"
import { useTranslations } from "next-intl"
import { useTheme } from "next-themes"
import { useEffect, useId, useRef, useState } from "react"
import Button from "@/components/ui/Button"
import Skeleton from "@/components/ui/Skeleton"
import { cn } from "@/lib/utils"

const themeOptions = [
    { value: "light", icon: Sun },
    { value: "dark", icon: Moon },
    { value: "system", icon: Monitor },
] as const

type ThemeToggleProps = {
    side?: "top" | "bottom"
}

export default function ThemeToggle({ side = "bottom" }: ThemeToggleProps) {
    const { theme, resolvedTheme, setTheme } = useTheme()
    const [mounted, setMounted] = useState(false)
    const [open, setOpen] = useState(false)
    const [dismissed, setDismissed] = useState(false)
    const containerRef = useRef<HTMLDivElement>(null)
    const buttonRef = useRef<HTMLButtonElement>(null)
    const groupName = useId()
    const menuId = useId()
    const tTooltips = useTranslations("docs.tooltips")
    const tTheme = useTranslations("common.theme")

    useEffect(() => void setMounted(true), [])

    useEffect(() => {
        if (!open) return

        const onPointerDown = (event: PointerEvent) => {
            if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
        }
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return
            setOpen(false)
            buttonRef.current?.focus()
        }

        document.addEventListener("pointerdown", onPointerDown)
        document.addEventListener("keydown", onKeyDown)
        return () => {
            document.removeEventListener("pointerdown", onPointerDown)
            document.removeEventListener("keydown", onKeyDown)
        }
    }, [open])

    const label = tTooltips("theme-toggle")
    const CurrentIcon = theme === "system" ? Monitor : resolvedTheme === "dark" ? Moon : Sun

    // has to match the size of the button
    if (!mounted) return <Skeleton className="size-9 rounded-lg" />

    return (
        <div
            ref={containerRef}
            className="group/theme relative"
            onMouseLeave={() => setDismissed(false)}
        >
            <Button
                ref={buttonRef}
                type="button"
                variant="ghost"
                size="icon"
                aria-label={label}
                aria-expanded={open}
                aria-controls={menuId}
                onClick={() => setOpen((value) => !value)}
            >
                <CurrentIcon aria-hidden="true" className="size-4" />
            </Button>

            <div
                id={menuId}
                className={cn(
                    "absolute right-0 z-50 transition-[opacity,visibility] duration-150",
                    open
                        ? "visible opacity-100"
                        : "invisible opacity-0 group-hover/theme:visible group-hover/theme:opacity-100 group-has-[:focus-visible]/theme:visible group-has-[:focus-visible]/theme:opacity-100",
                    dismissed && !open && "!invisible !opacity-0",
                    side === "top" ? "bottom-full pb-1.5" : "top-full pt-1.5",
                )}
            >
                <fieldset className="flex min-w-35 flex-col gap-0.5 rounded-md border bg-background p-1.5">
                    <legend className="sr-only">{label}</legend>

                    {themeOptions.map(({ value, icon: Icon }) => (
                        <label
                            key={value}
                            className={cn(
                                "flex cursor-pointer select-none items-center gap-2 rounded-sm px-2.5 py-1.5 text-xs whitespace-nowrap text-foreground",
                                "hover:bg-accent has-[:checked]:bg-accent has-[:focus-visible]:bg-accent",
                            )}
                        >
                            <input
                                type="radio"
                                name={groupName}
                                value={value}
                                checked={theme === value}
                                onChange={(event) => {
                                    setTheme(value)
                                    setDismissed(true)
                                    setOpen(false)
                                    event.currentTarget.blur()
                                }}
                                className="sr-only"
                            />
                            <Icon aria-hidden="true" className="size-3.5" />
                            {tTheme(value)}
                        </label>
                    ))}
                </fieldset>
            </div>
        </div>
    )
}
