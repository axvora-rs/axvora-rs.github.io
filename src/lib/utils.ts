import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

export function padStartFormat(number: number): string {
    return number.toString().padStart(2, "0")
}

export function slugify(text: string) {
    return text.trim().toLowerCase().replace(/\s+/g, "-") ?? ""
}

import { GIT_DAYS_THRESHOLD } from "./constants"

const MS_PER_DAY = 24 * 60 * 60 * 1000

export function getDocStatus(createdAt?: string) {
    if (!createdAt) return null

    const now = Date.now()
    const created = new Date(createdAt).getTime()

    if ((now - created) / MS_PER_DAY < GIT_DAYS_THRESHOLD) {
        return "new"
    }

    return null
}
