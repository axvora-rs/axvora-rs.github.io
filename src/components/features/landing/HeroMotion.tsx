"use client"

import { useScroll } from "motion/react"
import { type ReactNode, useRef, useState } from "react"
import ComputationalEnergy from "./ComputationalEnergy"
import FoundationReveal from "./FoundationReveal"
import { useStaticStage } from "./ScrollScene"

export function KineticLines({ lines }: { lines: readonly string[] }) {
    return (
        <span>
            {lines.map((line) => (
                <span key={line} className="kinetic-mask">
                    <span className="block">{line} </span>
                </span>
            ))}
        </span>
    )
}

// A single drawing stays in register as the product brief gives way to the section drawing.
export default function HeroStage({ children }: { children: ReactNode }) {
    const ref = useRef<HTMLDivElement>(null)
    const still = useStaticStage()
    const [selected, select] = useState<number | null>(null)
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start start", "end end"],
    })
    return (
        <div ref={ref} className="shell booking-story">
            <section
                id="act-imagination"
                aria-labelledby="hero-heading"
                data-experience="birth-of-an-idea"
            >
                {children}
            </section>
            <ComputationalEnergy progress={scrollYProgress} still={still} selected={selected} />
            <FoundationReveal selected={selected} select={select} />
        </div>
    )
}
