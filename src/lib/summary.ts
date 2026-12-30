import { ALGO_META } from './defaults'
import { pct } from './format'
import { type Algorithm, ALGORITHMS, type DetectionResult, type SweepPoint } from './types'

const names = (a: readonly Algorithm[]) => a.map((x) => ALGO_META[x].name).join(' and ')
/** Medians closer than this are within ordinary timing variation and are not ranked. */
const TIME_TIE = 1.08

/** Plain sentences describing what was measured, most prominent first. */
export function headline(r: Record<Algorithm, DetectionResult>): { lead: string; rest: string[] } {
  const time = (a: Algorithm) => r[a].timing.median
  const byTime = [...ALGORITHMS].sort((a, b) => time(a) - time(b))
  const fastest = byTime[0]!
  const slowest = byTime[2]!
  const tied = ALGORITHMS.filter((a) => time(a) <= time(fastest) * TIME_TIE)
  const speed = tied.length === 3
    ? 'All three detectors take about the same time.'
    : `${names(tied)} ${tied.length > 1 ? 'are' : 'is'} fastest, about ${(time(slowest) / time(fastest)).toFixed(1)} times as fast as ${names([slowest])}.`

  const byDensity = [...ALGORITHMS].sort((a, b) => r[a].density - r[b].density)
  const [few, , many] = byDensity as [Algorithm, Algorithm, Algorithm]
  const density = r[few].edgePixels === r[many].edgePixels
    ? `All three mark ${pct(r[few].density)} of the image as edges.`
    : `${names([few])} marks the fewest edge pixels, ${pct(r[few].density)} of the image, and ${names([many])} the most, ${pct(r[many].density)}.`

  if (!ALGORITHMS.every((a) => r[a].accuracy)) return { lead: speed, rest: [density] }
  // Scores that agree to the three decimals shown are reported as a tie.
  const f1 = (a: Algorithm) => r[a].accuracy!.f1.toFixed(3)
  const best = [...ALGORITHMS].sort((a, b) => r[b].accuracy!.f1 - r[a].accuracy!.f1)[0]!
  const top = ALGORITHMS.filter((a) => f1(a) === f1(best))
  const score = top.length === 3
    ? `All three score the same F1, ${f1(best)}.`
    : `${names(top)} ${top.length > 1 ? 'share' : 'has'} the highest F1, ${f1(best)}, with these settings.`
  return { lead: score, rest: [speed, density] }
}

/** Names the noise level at which the detectors differ most, with the scores measured there. */
export function sweepFinding(points: SweepPoint[], metric: 'f1' | 'consistency', level: (v: number) => string): string | null {
  const at = (p: SweepPoint, a: Algorithm) => p.cells[a][metric] ?? 0
  const spread = (p: SweepPoint) => {
    const v = ALGORITHMS.map((a) => at(p, a))
    return Math.max(...v) - Math.min(...v)
  }
  const widest = [...points].sort((a, b) => spread(b) - spread(a))[0]
  if (!widest) return null
  const what = metric === 'f1' ? 'F1' : 'Agreement with the clean result'
  if (spread(widest) < 0.05) return `${what} stays within 0.05 between the three detectors at every level.`
  const order = [...ALGORITHMS].sort((a, b) => at(widest, b) - at(widest, a))
  const list = order.map((a) => `${at(widest, a).toFixed(2)} for ${names([a])}`)
  return `The detectors differ most at ${level(widest.level)}. ${what} is ${list[0]}, ${list[1]} and ${list[2]}.`
}
