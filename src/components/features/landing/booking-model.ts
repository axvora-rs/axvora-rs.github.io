export type BookingState = {
    minutes: number
    requests: number
    reservation: string | null
    queued: number
}

export const initialBooking: BookingState = {
    minutes: 0,
    requests: 0,
    reservation: null,
    queued: 0,
}

// The visitor always represents the same authenticated invitee and request ID.
export type BookingEvent = "submit" | "expire" | "reset"

export function updateBooking(state: BookingState, event: BookingEvent): BookingState {
    if (event === "reset") return initialBooking
    if (event === "expire") return { ...state, minutes: 10 }
    const next = { ...state, requests: state.requests + 1 }
    if (state.reservation || state.minutes >= 10) return next
    return { ...next, reservation: "B-012", queued: state.queued + 1 }
}

export type BookingPhase = "open" | "booked" | "retry" | "denied"

export function bookingPhase(state: BookingState): BookingPhase {
    if (state.reservation) return state.requests > 1 ? "retry" : "booked"
    return state.requests ? "denied" : "open"
}


