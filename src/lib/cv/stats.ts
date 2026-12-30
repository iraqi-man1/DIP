import type { TimingStats } from '../types'

export function mean(v: readonly number[]): number {
  return v.reduce((a, b) => a + b, 0) / v.length
}

/** Sample standard deviation (n - 1). */
export function sampleSd(v: readonly number[]): number {
  if (v.length < 2) return 0
  const m = mean(v)
  return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1))
}

export function median(v: readonly number[]): number {
  const s = [...v].sort((a, b) => a - b)
  const mid = s.length >> 1
  return s.length % 2 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2
}

export function summarise(v: readonly number[]): TimingStats {
  return {
    median: median(v),
    mean: mean(v),
    sd: sampleSd(v),
    min: Math.min(...v),
    max: Math.max(...v),
    runs: v.length,
  }
}
