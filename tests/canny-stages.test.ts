import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { traceCanny } from '@/lib/cv/cannyStages'
import { createRng } from '@/lib/cv/noise'
import { createTestChart } from '@/lib/image/testChart'
import { toLuma } from '@/lib/image/groundTruth'
import { getCv } from './cv'

const chart = createTestChart()
const rng = createRng(5)
const textured = Uint8Array.from(toLuma(chart.rgba), (v) => Math.max(0, Math.min(255, Math.round(v + 50 * (rng() - 0.5)))))

it.each([
  ['chart', false], ['chart', true], ['textured', false], ['textured', true],
] as const)('teaching trace equals cv.Canny exactly (%s, L2 %s)', async (name, l2) => {
  const cv = await getCv()
  const data = name === 'chart' ? toLuma(chart.rgba) : textured
  const src = cv.matFromArray(chart.height, chart.width, cv.CV_8U, data as unknown as number[])
  for (const [low, high] of [[50, 120], [30, 60], [100, 250]] as const) {
    const ref = new cv.Mat()
    cv.Canny(src, ref, low, high, 3, l2)
    const { edges } = traceCanny(data, chart.width, chart.height, low, high, l2)
    let diff = 0
    edges.forEach((v, i) => (diff += v === ref.data[i] ? 0 : 1))
    expect(cv.countNonZero(ref)).toBeGreaterThan(100)
    expect(diff).toBe(0)
  }
})

it('bundled photographs are valid PNG files', () => {
  for (const f of ['camera', 'coffee', 'cell']) expect(readFileSync(`public/samples/${f}.png`).subarray(1, 4).toString()).toBe('PNG')
})
