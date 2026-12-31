export const ms = (v: number) => (v < 10 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : v.toFixed(0))
export const int = (v: number) => v.toLocaleString('en-US')
export const pct = (v: number, d = 2) => `${v.toFixed(d)}%`
/** Scores are shown on 0-1; null means the value is undefined, never zero. */
export const score = (v: number | null | undefined) => (v == null ? '–' : v.toFixed(3))
export const db = (v: number | null) => (v == null ? '∞' : `${v.toFixed(1)} dB`)
