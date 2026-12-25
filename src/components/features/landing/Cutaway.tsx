import { motion, type MotionValue, useTransform } from "motion/react"
import { interactiveSpring } from "@/lib/motion-presets"
import { layers } from "./FoundationReveal"

type Drawing = {
    angle: MotionValue<number>
    spread: MotionValue<number>
    links: MotionValue<number>
    outcome: MotionValue<number>
    selected: number | null
    still: boolean
}

const traces = [
    "",
    "M-170 12h74l28-28H70l28 28h76M-68-16v56H70v-56",
    "M-164 44v-90H164v90M-80-46v90M0-46v90M80-46v90",
    "M-166-46H166V44H-166ZM-166-16H166M-166 14H166M-88-46V44M76-46V44",
    "M-178 12h46l26-26h84l26 26H174M-178 37h46l26-26h84l26 26H174",
    "M-180 22h52l14-34 24 60 22-82 18 56H24l20-28 18 28H180",
    "M-178 28h356M-138 12l18 16 32-44M-20 12l18 16 32-44M98 12l18 16 32-44",
] as const

const ticket = "M-210-90H126a10 10 0 0 0 20 0H210V90H146a10 10 0 0 0-20 0H-210Z"

function Offer({ outcome, still }: Pick<Drawing, "outcome" | "still">) {
    const waiting = useTransform(outcome, [0, 1], [1, 0])
    return (
        <g className="fill-signal-foreground">
            <path d={ticket} className="fill-signal" />
            <path
                d="M136-78V78M-184 34H110"
                strokeDasharray="5 5"
                className="stroke-signal-foreground"
            />
            <text x="-184" y="-52" className="font-mono" letterSpacing="2" fontSize="15">
                STUDIO / 18:30
            </text>
            <g className="font-display" fontSize="44" fontWeight="600" letterSpacing="-2">
                <motion.text x="-184" y="12" style={{ opacity: still ? 1 : waiting }}>
                    One seat left
                </motion.text>
                <motion.text x="-184" y="12" style={{ opacity: still ? 0 : outcome }}>
                    Booked
                </motion.text>
            </g>
            <text x="-184" y="66" className="font-mono" letterSpacing="2" fontSize="15">
                WAITLIST / 01
            </text>
            {[
                0, 4, 10, 13, 21, 28, 33, 37, 45, 50, 58, 61, 70, 77, 82, 88, 96, 99, 106, 113, 120,
                128,
            ].map((n) => (
                <rect key={n} x="155" y={n - 65} width="36" height={(n % 3) + 1} />
            ))}
        </g>
    )
}

function Plate({
    index,
    angle,
    spread,
    selected,
    still,
    links,
    outcome,
}: Drawing & { index: number }) {
    const active = selected === index
    const level = index - 3
    const y = useTransform(() => level * (angle.get() * 10 + spread.get() * 57))
    const opacity = useTransform(angle, [0, 0.12], [0, 1])
    // Project every plate around the same local origin. The lettering on the spine stays upright.
    const projection = useTransform(
        angle,
        (t) => `matrix(${1 - 0.12 * t},${-0.18 * t},${0.55 * t},${1 - 0.54 * t},0,0)`,
    )
    const face = useTransform(
        angle,
        (t) => `matrix(${1 - 0.12 * t},${-0.18 * t},0,1,${49.5 * t},${90 - 48.6 * t})`,
    )
    const spine = useTransform(spread, [0, 1], [9, 33])
    const shift = active ? -16 : 0
    return (
        <motion.g style={{ y: still ? level * 67 : y, opacity: still || !index ? 1 : opacity }}>
            <motion.g
                initial={false}
                animate={{ x: still ? 0 : shift }}
                transition={interactiveSpring}
                className={active ? "text-signal" : "text-muted-foreground"}
            >
                <motion.g
                    className="booking-plane"
                    style={{
                        transform: still ? "matrix(.88,-.18,.55,.46,0,0)" : projection,
                    }}
                >
                    {index === 0 ? (
                        <Offer outcome={outcome} still={still} />
                    ) : (
                        <>
                            <rect
                                x="-210"
                                y="-90"
                                width="420"
                                height="180"
                                className="fill-card"
                                stroke="currentColor"
                            />
                            <path
                                d={traces[index]}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            />
                            {[-182, 182].map((x) => (
                                <path
                                    key={x}
                                    d={`M${x} -68v136`}
                                    stroke="currentColor"
                                    strokeDasharray="3 5"
                                />
                            ))}
                        </>
                    )}
                </motion.g>
                <motion.g
                    className="booking-plane"
                    style={{
                        transform: still ? "matrix(.88,-.18,0,1,49.5,41.4)" : face,
                        opacity: still ? 1 : opacity,
                    }}
                >
                    <motion.rect
                        x="-210"
                        width="420"
                        style={{ height: still ? 33 : spine }}
                        className={active ? "fill-signal" : "fill-background"}
                        stroke="currentColor"
                    />
                    <motion.text
                        x="-162"
                        y="23"
                        fontSize="17"
                        className={active ? "fill-signal-foreground" : "fill-foreground"}
                        style={{ opacity: still || active ? 1 : links }}
                    >
                        <tspan className="font-mono">0{index + 1}</tspan>
                        <tspan dx="20">{layers[index]?.[0]}</tspan>
                    </motion.text>
                </motion.g>
            </motion.g>
        </motion.g>
    )
}

export default function Cutaway(props: Drawing) {
    return (
        <>
            {layers.map(([label], i) => <Plate key={label} index={i} {...props} />).reverse()}
            <motion.g
                className="stroke-signal"
                fill="none"
                style={{ opacity: props.still ? 1 : props.links }}
            >
                {[-122, 210].map((x) => (
                    <g key={x} transform={`translate(${x} ${40 - (x - 49.5) * 0.205})`}>
                        <motion.path
                            d="M0-201V201"
                            strokeWidth="1.5"
                            style={{ pathLength: props.still ? 1 : props.links }}
                        />
                        {layers.map(([label], i) => (
                            <circle
                                key={label}
                                cy={(i - 3) * 67}
                                r={props.selected === i ? 6 : 3}
                                className="fill-background"
                                strokeWidth="2"
                            />
                        ))}
                    </g>
                ))}
            </motion.g>
        </>
    )
}
