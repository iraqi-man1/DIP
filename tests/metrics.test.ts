import { beforeAll, describe, expect, it } from 'vitest'
import { compareToReference, dilateDisc } from '@/lib/cv/metrics'
import { jaccard } from '@/lib/cv/metrics-pure'
import type { CV } from '@/lib/cv/opencv'
import { mean, median, sampleSd } from '@/lib/cv/stats'
import { getCv, grayMat } from './cv'

let cv: CV
beforeAll(async () => {
  cv = await getCv()
})
const line = (col: number, rows = 10) => grayMat(cv, 20, 10, (x, y) => (x === col && y < rows ? 255 : 0))

describe('precision, recall and F1', () => {
  it('a perfect match scores 1', () => {
    expect(compareToReference(cv, line(5), line(5), 0)).toEqual({ precision: 1, recall: 1, f1: 1 })
  })
  it('half of the reference found gives recall 0.5 with full precision', () => {
    const r = compareToReference(cv, line(5, 5), line(5), 0)
    expect(r).toMatchObject({ precision: 1, recall: 0.5 })
    expect(r.f1).toBeCloseTo(2 / 3)
  })
  it('a one pixel offset fails at tolerance 0 and passes at tolerance 1', () => {
    expect(compareToReference(cv, line(6), line(5), 0)).toEqual({ precision: 0, recall: 0, f1: 0 })
    expect(compareToReference(cv, line(6), line(5), 1).f1).toBe(1)
  })
  it('precision is undefined, not zero, when nothing is detected', () => {
    expect(compareToReference(cv, line(5, 0), line(5), 1)).toEqual({ precision: null, recall: 0, f1: 0 })
  })
  it('refuses an empty reference', () => {
    expect(() => compareToReference(cv, line(5), line(5, 0), 1)).toThrow(/no edge pixels/)
  })
  it('dilation uses Euclidean distance', () => {
    const dot = grayMat(cv, 11, 11, (x, y) => (x === 5 && y === 5 ? 255 : 0))
    expect([0, 1, 2, 3].map((r) => cv.countNonZero(dilateDisc(cv, dot, r)))).toEqual([1, 5, 13, 29])
  })
})

it('jaccard and summary statistics', () => {
  expect(jaccard(Uint8Array.of(255, 255, 0), Uint8Array.of(255, 0, 255))).toBeCloseTo(1 / 3)
  expect(jaccard(Uint8Array.of(0), Uint8Array.of(0))).toBeNull()
  expect(median([3, 1, 2, 10])).toBe(2.5)
  expect(mean([2, 4])).toBe(3)
  expect(sampleSd([2, 4, 4, 4, 5, 5, 7, 9])).toBeCloseTo(2.138, 3)
})
