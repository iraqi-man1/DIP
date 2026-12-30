import { expect, it } from 'vitest'
import { AGREEMENT, agreement } from '@/lib/cv/agreement'
import { headline } from '@/lib/summary'
import type { Accuracy, Algorithm, DetectionResult } from '@/lib/types'

it('agreement tolerates line width but reports edges only one detector found', () => {
  const w = 12
  const col = (...xs: number[]) => Uint8Array.from({ length: w * 4 }, (_, i) => (xs.includes(i % w) ? 255 : 0))
  // A shared edge at 2-3 (two pixels wide in Sobel and Prewitt), one at 6 for two, one at 10 for Canny alone.
  const r = agreement({ sobel: col(2, 3, 6), prewitt: col(2, 3, 6), canny: col(2, 10) }, w, 4)
  expect([...r.classes.slice(0, w)]).toEqual([0, 0, 5, 5, 0, 0, 4, 0, 0, 0, 3, 0])
  expect(r.counts[AGREEMENT.all]).toBe(8)
  expect(r.total).toBe(16)
})

it('agreement does not wrap around the image border', () => {
  const e = new Uint8Array(12)
  const last = Uint8Array.from(e, (_, i) => (i === 3 ? 255 : 0))
  const nextRow = Uint8Array.from(e, (_, i) => (i === 4 ? 255 : 0))
  expect([...agreement({ sobel: last, prewitt: e, canny: nextRow }, 4, 3).classes].filter(Boolean)).toEqual([1, 3])
})

const result = (time: number, density: number, accuracy: Accuracy | null = null) =>
  ({ timing: { median: time }, density, edgePixels: density * 100, accuracy }) as DetectionResult
const set = (s: DetectionResult, p: DetectionResult, c: DetectionResult): Record<Algorithm, DetectionResult> => ({ sobel: s, prewitt: p, canny: c })
const f1 = (v: number): Accuracy => ({ precision: v, recall: v, f1: v })

it('headline treats close timings as a tie and never mentions F1 without ground truth', () => {
  const h = headline(set(result(2.2, 10), result(2.3, 9), result(3.3, 3)))
  expect(h.lead).toBe('Sobel and Prewitt are fastest, about 1.5 times as fast as Canny.')
  expect([h.lead, ...h.rest].join(' ')).not.toContain('F1')
})

it('headline leads with F1 when it exists and reports ties', () => {
  expect(headline(set(result(2, 9, f1(0.922)), result(2, 9, f1(0.9221)), result(2, 9, f1(0.905)))).lead).toBe('Sobel and Prewitt share the highest F1, 0.922, with these settings.')
  expect(headline(set(result(2, 9, f1(0.3)), result(2, 9, f1(0.4)), result(4, 2, f1(0.93)))).lead).toBe('Canny has the highest F1, 0.930, with these settings.')
})
