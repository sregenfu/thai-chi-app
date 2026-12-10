export const STEP_DURATION_MS = 60_000

export function remainingTime(deadline, now) {
  return Math.max(0, Math.min(STEP_DURATION_MS, deadline - now))
}

export function formatTime(milliseconds) {
  const seconds = Math.ceil(Math.max(0, milliseconds) / 1000)
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
}
