import { beforeAll, beforeEach, expect, it } from 'vitest'
import { Engine } from '@/lib/cv/engine'
import type { CV } from '@/lib/cv/opencv'
import { DEFAULT_NOISE, DEFAULT_SETTINGS } from '@/lib/defaults'
import { createTestChart } from '@/lib/image/testChart'
import { ALGORITHMS } from '@/lib/types'
import { getCv } from './cv'

let cv: CV
let engine: Engine
const chart = createTestChart()
beforeAll(async () => {
  cv = await getCv()
})
beforeEach(() => {
  engine = new Engine(cv)
  engine.setImage(chart)
})
const request = { algorithms: [...ALGORITHMS], settings: DEFAULT_SETTINGS, noise: DEFAULT_NOISE, tolerance: 1, repeats: 3 }

it('reports no accuracy without a ground truth and real accuracy with one', () => {
  expect(engine.run(request).results.every((r) => r.accuracy === null)).toBe(true)
  engine.setGroundTruth(chart.mask)
  for (const r of engine.run(request).results) {
    expect(r.accuracy!.precision).toBeGreaterThan(0.9)
    expect(r.accuracy!.recall).toBeGreaterThan(0.7)
    expect(r.edgePixels).toBe(r.edges.filter(Boolean).length)
    expect(r.density).toBeCloseTo((100 * r.edgePixels) / (chart.width * chart.height))
    expect(r.timing.median).toBeGreaterThan(0)
  }
  engine.setGroundTruth(null)
  expect(engine.run(request).results[0]!.accuracy).toBeNull()
})

it('drops the ground truth when the image changes', () => {
  engine.setGroundTruth(chart.mask)
  engine.setImage(chart)
  expect(engine.run(request).results[0]!.accuracy).toBeNull()
})

it('noise reaches the detectors', () => {
  const clean = engine.run(request)
  const noisy = engine.run({ ...request, noise: { type: 'gaussian', sigma: 40, density: 0, seed: 1 } })
  expect(clean.noisy).toBeNull()
  expect(noisy.psnr!).toBeLessThan(20)
  expect(noisy.results[0]!.edgePixels).toBeGreaterThan(clean.results[0]!.edgePixels)
})

it('sweep starts at perfect self-consistency and degrades', () => {
  const pts = engine.sweep({ type: 'gaussian', levels: [0, 60], trials: 2, settings: DEFAULT_SETTINGS, tolerance: 1, seed: 1 })
  for (const a of ALGORITHMS) {
    expect(pts[0]!.cells[a].consistency).toBe(1)
    expect(pts[1]!.cells[a].consistency).toBeLessThan(1)
    expect(pts[0]!.cells[a].f1).toBeNull()
  }
  expect(pts[0]!.psnr).toBeNull()
})

it('benchmark returns timings for each scale', () => {
  const pts = engine.benchmark({ settings: DEFAULT_SETTINGS, noise: DEFAULT_NOISE, scales: [0.5, 1], repeats: 3 })
  expect(pts.map((p) => [p.width, p.height])).toEqual([[256, 192], [512, 384]])
  expect(pts[1]!.timings.canny.runs).toBe(3)
})

it('the last teaching stage equals the detector output', () => {
  const { results } = engine.run(request)
  for (const r of results) expect(engine.stages(r.algorithm, DEFAULT_SETTINGS).stages.at(-1)!.data).toEqual(r.edges)
})

it('single timing rounds rotate the order and calibrate only once', () => {
  const first = engine.sampleRound({ settings: DEFAULT_SETTINGS, noise: DEFAULT_NOISE, round: 0, batches: null })
  const order: string[] = []
  engine.onTimed = (a) => order.push(a)
  const second = engine.sampleRound({ settings: DEFAULT_SETTINGS, noise: DEFAULT_NOISE, round: 1, batches: first.batches })
  expect(order).toEqual(['prewitt', 'canny', 'sobel'])
  expect(Object.values(second.times).every((t) => t > 0)).toBe(true)
})

it('interleaves the detectors while timing, so a slowdown cannot single one out', () => {
  const order: string[] = []
  engine.onTimed = (a) => order.push(a)
  engine.run(request)
  // The last 9 calls are the 3 timed rounds, each starting with a different detector.
  expect(order.slice(-9)).toEqual(['sobel', 'prewitt', 'canny', 'prewitt', 'canny', 'sobel', 'canny', 'sobel', 'prewitt'])
})
