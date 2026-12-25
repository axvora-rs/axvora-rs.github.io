/** Shared Motion presets for landing cinematic scenes. */
export const interactiveSpring = {
    type: "spring",
    stiffness: 280,
    damping: 30,
    mass: 0.8,
} as const

export const smoothScrollSpring = {
    stiffness: 140,
    damping: 30,
    mass: 0.35,
    skipInitialAnimation: true,
} as const
