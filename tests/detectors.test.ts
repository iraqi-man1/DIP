import { beforeAll, describe, expect, it } from 'vitest'
import { detect, magnitudeOf, prewittGradients, sobelGradients } from '@/lib/cv/detectors'
import type { CV, Mat } from '@/lib/cv/opencv'
import { DEFAULT_SETTINGS } from '@/lib/defaults'
import type { Settings } from '@/lib/types'
import { getCv, grayMat } from './cv'

let cv: CV
beforeAll(async () => {
  cv = await getCv()
})

const edit = (f: (s: Settings) => void) => {
  const s = structuredClone(DEFAULT_SETTINGS)
  f(s)
  return s
}
const count = (m: Mat) => cv.countNonZero(m)
const verticalStep = (h: number) => grayMat(cv, 40, 30, (x) => (x < 20 ? 50 : 50 + h))
const horizontalStep = (h: number) => grayMat(cv, 40, 30, (_, y) => (y < 15 ? 50 : 50 + h))
const scene = () => grayMat(cv, 96, 80, (x, y) => ((x * 7 + y * 13) % 31) + ((x - 48) ** 2 + (y - 40) ** 2 < 600 ? 160 : 40))

/** Direct correlation with replicated borders, written independently of OpenCV. */
function correlate(src: Mat, k: number[][], norm: number): number[] {
  const { cols: w, rows: h, data } = src
  const r = (k.length - 1) / 2
  const out: number[] = []
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let s = 0
      for (let j = -r; j <= r; j++)
        for (let i = -r; i <= r; i++) {
          const yy = Math.min(h - 1, Math.max(0, y + j))
          const xx = Math.min(w - 1, Math.max(0, x + i))
          s += k[j + r]![i + r]! * data[yy * w + xx]!
        }
      out.push(s / norm)
    }
  return out
}
const transpose = (k: number[][]) => k[0]!.map((_, i) => k.map((row) => row[i]!))
const expectClose = (m: Mat, ref: number[]) => {
  let worst = 0
  ref.forEach((v, i) => (worst = Math.max(worst, Math.abs(v - m.data32F[i]!))))
  expect(worst).toBeLessThan(1e-3)
}

describe('gradient operators match direct convolution', () => {
  it('Sobel 3x3', () => {
    const k = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]
    const g = sobelGradients(cv, scene(), DEFAULT_SETTINGS.sobel)
    expectClose(g.gx!, correlate(scene(), k, 4))
    expectClose(g.gy!, correlate(scene(), transpose(k), 4))
  })
  it('Sobel 5x5', () => {
    const k = [1, 4, 6, 4, 1].map((a) => [-1, -2, 0, 2, 1].map((b) => a * b))
    expectClose(sobelGradients(cv, scene(), { ...DEFAULT_SETTINGS.sobel, kernelSize: 5 }).gx!, correlate(scene(), k, 48))
  })
  it('Prewitt 3x3', () => {
    const k = [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]]
    const g = prewittGradients(cv, scene(), DEFAULT_SETTINGS.prewitt)
    expectClose(g.gx!, correlate(scene(), k, 3))
    expectClose(g.gy!, correlate(scene(), transpose(k), 3))
  })
})

describe('threshold units', () => {
  it.each([3, 5, 7] as const)('a wide step of height 80 peaks near 80 for Sobel k=%i', (kernelSize) => {
    // A wide-support derivative of a step integrates every positive weight on one side.
    const m = magnitudeOf(cv, verticalStep(80), 'sobel', edit((s) => (s.sobel.kernelSize = kernelSize)))
    expect(Math.max(...m.data32F)).toBeCloseTo(80, 2)
  })
  it.each(['sobel', 'prewitt'] as const)('%s detects a step just above the threshold and not one just below', (a) => {
    const s = edit((x) => { x.sobel.threshold = 30; x.prewitt.threshold = 30 })
    expect(count(detect(cv, verticalStep(31), a, s))).toBe(2 * 30)
    expect(count(detect(cv, verticalStep(30), a, s))).toBe(0)
  })
})

describe('direction switches', () => {
  it('Sobel X only sees vertical edges, Y only horizontal edges', () => {
    const x = edit((s) => (s.sobel.useY = false))
    const y = edit((s) => (s.sobel.useX = false))
    expect(count(detect(cv, verticalStep(100), 'sobel', x))).toBeGreaterThan(0)
    expect(count(detect(cv, horizontalStep(100), 'sobel', x))).toBe(0)
    expect(count(detect(cv, horizontalStep(100), 'sobel', y))).toBeGreaterThan(0)
    expect(count(detect(cv, verticalStep(100), 'sobel', y))).toBe(0)
  })
  it('Prewitt kernels are equally selective', () => {
    const h = edit((s) => (s.prewitt.useVertical = false))
    const v = edit((s) => (s.prewitt.useHorizontal = false))
    expect(count(detect(cv, verticalStep(100), 'prewitt', h))).toBeGreaterThan(0)
    expect(count(detect(cv, horizontalStep(100), 'prewitt', h))).toBe(0)
    expect(count(detect(cv, horizontalStep(100), 'prewitt', v))).toBeGreaterThan(0)
  })
  it('detects falling as well as rising edges with one direction', () => {
    const falling = grayMat(cv, 40, 30, (x) => (x < 20 ? 200 : 50))
    expect(count(detect(cv, falling, 'sobel', edit((s) => (s.sobel.useY = false))))).toBe(60)
  })
  it('returns an empty map with both directions off', () => {
    expect(count(detect(cv, scene(), 'sobel', edit((s) => { s.sobel.useX = false; s.sobel.useY = false })))).toBe(0)
  })
})

describe('parameters change the output in the expected direction', () => {
  const n = (a: 'sobel' | 'prewitt' | 'canny', f: (s: Settings) => void) => count(detect(cv, scene(), a, edit(f)))
  it('higher thresholds give fewer or equal edges', () => {
    expect(n('sobel', (s) => (s.sobel.threshold = 5))).toBeGreaterThan(n('sobel', (s) => (s.sobel.threshold = 60)))
    expect(n('prewitt', (s) => (s.prewitt.threshold = 5))).toBeGreaterThan(n('prewitt', (s) => (s.prewitt.threshold = 60)))
    const c = (low: number, high: number) => n('canny', (s) => { s.canny.blurSize = 0; s.canny.low = low; s.canny.high = high })
    expect(c(10, 40)).toBeGreaterThan(c(10, 300))
    expect(c(10, 60)).toBeGreaterThanOrEqual(c(55, 60))
  })
  it('Canny smoothing suppresses fine texture', () => {
    const c = (blurSize: 0 | 9) => n('canny', (s) => { s.canny.blurSize = blurSize; s.canny.sigma = 3; s.canny.low = 20; s.canny.high = 40 })
    expect(c(9)).toBeLessThan(c(0))
  })
  it('Canny draws a one-pixel line where Sobel draws two', () => {
    expect(count(detect(cv, verticalStep(100), 'canny', DEFAULT_SETTINGS))).toBe(30)
    expect(count(detect(cv, verticalStep(100), 'sobel', DEFAULT_SETTINGS))).toBe(60)
  })
  it('output is strictly binary', () => {
    for (const a of ['sobel', 'prewitt', 'canny'] as const)
      expect([...new Set(detect(cv, scene(), a, DEFAULT_SETTINGS).data)].every((v) => v === 0 || v === 255)).toBe(true)
  })
})
