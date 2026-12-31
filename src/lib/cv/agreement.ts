import { ALGORITHMS, type Algorithm } from '../types'

/** Pixel classes: 0 no edge, 1-3 found only by that detector, 4 found by two, 5 found by all. */
export const AGREEMENT = { none: 0, sobel: 1, prewitt: 2, canny: 3, two: 4, all: 5 } as const

export interface Agreement {
  classes: Uint8Array
  /** Pixels per class, indexed by class. */
  counts: number[]
  /** Pixels marked by at least one detector. */
  total: number
}

/**
 * Classifies each pixel marked by any detector according to which detectors have an edge at
 * it or directly beside it. The one-pixel allowance matters: Canny lines are one pixel wide
 * and Sobel lines two, so an exact comparison would report differences in line width.
 */
export function agreement(edges: Record<Algorithm, Uint8Array>, width: number, height: number): Agreement {
  const n = width * height
  const near = ALGORITHMS.map((a) => {
    const e = edges[a]
    const out = new Uint8Array(n)
    for (let i = 0; i < n; i++) {
      if (!e[i]) continue
      const x = i % width
      out[i] = 1
      if (x > 0) out[i - 1] = 1
      if (x < width - 1) out[i + 1] = 1
      if (i >= width) out[i - width] = 1
      if (i + width < n) out[i + width] = 1
    }
    return out
  })
  const classes = new Uint8Array(n)
  const counts = [0, 0, 0, 0, 0, 0]
  let total = 0
  for (let i = 0; i < n; i++) {
    if (!edges.sobel[i] && !edges.prewitt[i] && !edges.canny[i]) continue
    const found = near[0]![i]! + near[1]![i]! + near[2]![i]!
    const c = found === 3 ? 5 : found === 2 ? 4 : near[0]![i] ? 1 : near[1]![i] ? 2 : 3
    classes[i] = c
    counts[c]!++
    total++
  }
  return { classes, counts, total }
}
