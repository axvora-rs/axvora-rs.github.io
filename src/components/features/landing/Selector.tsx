"use client"

import { LayoutGroup, motion } from "motion/react"
import { useId } from "react"

import { controlFeedback, sharedIndicator } from "./ScrollScene"

type Props = {
    legend: string
    labels: readonly string[]
    selected: number
    select: (next: number) => void
}

export default function Selector({ legend, labels, selected, select }: Props) {
    const id = useId()
    return (
        <LayoutGroup id={id}>
            <fieldset aria-label={legend} className="flex flex-wrap gap-x-4 gap-y-1 border-y py-1">
                {labels.map((label, i) => (
                    <motion.button
                        type="button"
                        className="relative cursor-pointer border-b-2 border-transparent py-3 text-sm hover:text-signal aria-pressed:font-semibold aria-pressed:text-signal"
                        key={label}
                        aria-pressed={i === selected}
                        onClick={() => select(i)}
                        {...controlFeedback}
                    >
                        {label}
                        {i === selected && (
                            <motion.span
                                layoutId="selector-underline"
                                transition={sharedIndicator}
                                className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-signal"
                                aria-hidden="true"
                            />
                        )}
                    </motion.button>
                ))}
            </fieldset>
        </LayoutGroup>
    )
}
