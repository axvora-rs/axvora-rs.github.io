import { motion, type MotionValue, useSpring, useTransform } from "motion/react"
import { useEffect } from "react"
import { interactiveSpring } from "@/lib/motion-presets"
import Cutaway from "./Cutaway"
import { layers } from "./FoundationReveal"
import { useSmoothProgress } from "./ScrollScene"

type Props = {
    progress: MotionValue<number>
    selected: number | null
    still: boolean
}

// The offer, the collision and the cutaway share the same centre of projection.
const beats = {
    claims: [0.07, 0.16, 0.29, 0.39],
    camera: [0.22, 0.43, 0.9, 1],
    separate: [0.38, 0.64, 0.88, 1],
    connections: [0.58, 0.77, 0.9, 1],
}

export default function ComputationalEnergy({ progress, selected, still }: Props) {
    const inspect = useSpring(0, interactiveSpring)
    useEffect(() => {
        if (still) inspect.jump(0)
        else inspect.set(selected === null ? 0 : 1)
    }, [inspect, selected, still])
    const drift = useSmoothProgress(progress)
    const ticks = useTransform(drift, [0, 1], [0, -32])
    const claims = useTransform(progress, beats.claims, [0, 1, 1, 0])
    const camera = useTransform(progress, beats.camera, [0, 1, 1, 0.74])
    const separate = useTransform(progress, beats.separate, [0, 1, 1, 0])
    const connections = useTransform(progress, beats.connections, [0, 1, 1, 0])
    const angle = useTransform(() => Math.max(camera.get(), inspect.get()))
    const spread = useTransform(() => Math.max(separate.get(), inspect.get()))
    const links = useTransform(() => Math.max(connections.get(), inspect.get()))
    const commit = useTransform(progress, [0.9, 0.97], [0, 1])
    const outcome = useTransform(() => commit.get() * (1 - inspect.get()))
    const offer = useTransform(progress, [0.07, 0.16], [1, 0])
    const rule = useTransform(progress, [0.29, 0.39, 0.78, 0.85], [0, 1, 1, 0])
    const resolution = useTransform(progress, [0.78, 0.85], [0, 1])
    const active = selected === null ? null : layers[selected]
    return (
        <figure className="booking-drawing" aria-label="Waitlist booking example">
            <figcaption className="flex items-center justify-between border-y py-3 font-mono text-xs uppercase tracking-widest">
                <span>Studio / 18:30</span>
                <span className="text-signal">{active?.[0] ?? "Last seat"}</span>
            </figcaption>
            <svg
                viewBox="0 0 600 640"
                className="w-full"
                role="img"
                aria-label="One waitlist ticket above six reusable engineering layers. Two competing claims must produce a single booking."
            >
                <motion.g
                    style={{ y: still ? 0 : ticks }}
                    className="stroke-muted-foreground"
                    opacity=".5"
                >
                    {Array.from({ length: 39 }, (_, i) => (i + 2) * 16).map((y) => (
                        <path
                            key={y}
                            d={`M0 ${y}h${y % 64 ? 5 : 12}M600 ${y}h-${y % 64 ? 5 : 12}`}
                        />
                    ))}
                </motion.g>
                <g transform="translate(300 320)">
                    <Cutaway
                        still={still}
                        selected={selected}
                        angle={angle}
                        spread={spread}
                        links={links}
                        outcome={outcome}
                    />
                </g>
                {!still && (
                    <motion.g
                        style={{ opacity: claims }}
                        className="font-mono text-signal"
                        fontSize="16"
                    >
                        <text x="138" y="115" fill="currentColor">
                            CLAIM A
                        </text>
                        <text x="390" y="115" fill="currentColor">
                            CLAIM B
                        </text>
                        <motion.path
                            d="M170 134v22l130 38v28M424 134v22l-124 38"
                            style={{ pathLength: claims }}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                        />
                        <text x="300" y="490" textAnchor="middle" fill="currentColor">
                            AI TEST DRAFT / TWO CLAIMS · ONE SEAT
                        </text>
                    </motion.g>
                )}
            </svg>
            <div className="booking-caption grid border-t pt-3 text-sm text-muted-foreground">
                <motion.p style={{ opacity: still ? 1 : offer }}>
                    One seat left. What happens when two people claim it at once?
                </motion.p>
                {!still && (
                    <>
                        <motion.p style={{ opacity: claims }}>
                            Ask AI to draft the race test. Review both claims and the expected
                            outcome.
                        </motion.p>
                        <motion.p style={{ opacity: rule }}>
                            The booking rule is yours. Follow the claim down to the transaction.
                        </motion.p>
                        <motion.p style={{ opacity: resolution }}>
                            One booking commits. The second caller gets a clear “seat taken”
                            response.
                        </motion.p>
                    </>
                )}
            </div>
        </figure>
    )
}
