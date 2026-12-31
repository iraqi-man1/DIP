import { readFileSync, writeFileSync } from 'node:fs'
import jpeg from 'jpeg-js'
import { PNG } from 'pngjs'
import { expect, it } from 'vitest'
import { Engine } from '@/lib/cv/engine'
import { DEFAULT_NOISE, DEFAULT_SETTINGS } from '@/lib/defaults'
import { createTestChart } from '@/lib/image/testChart'
import { EXAMPLE_F1, EXAMPLE_NOISE } from '@/lib/overviewFacts'
import { ALGORITHMS, type NoiseSettings } from '@/lib/types'
import { getCv } from './cv'

// The overview shows stored results so that it need not load OpenCV. This keeps them honest:
// if a detector or a default changes, run `UPDATE_IMAGES=1 npm test` to render them again.
it('the pictures on the overview are what the detectors produce with default settings', async () => {
  const src = jpeg.decode(readFileSync('public/samples/barn.jpg'), { useTArray: true })
  const engine = new Engine(await getCv())
  engine.setImage({ width: src.width, height: src.height, rgba: new Uint8ClampedArray(src.data) })
  const { results } = engine.run({ algorithms: [...ALGORITHMS], settings: DEFAULT_SETTINGS, noise: DEFAULT_NOISE, tolerance: 0, repeats: 1 })
  const { stages } = engine.stages('canny', DEFAULT_SETTINGS)
  const pictures = [
    ...results.map((r) => ({ name: `barn_${r.algorithm}`, width: r.width, height: r.height, data: r.edges })),
    ...stages.filter((s) => STEP_KEYS.includes(s.key)).map((s) => ({ name: `step_${s.key}`, ...cut(s.data, src.width) })),
  ]
  expect(pictures).toHaveLength(3 + STEP_KEYS.length)
  for (const p of pictures) {
    const path = `public/results/${p.name}.png`
    if (process.env.UPDATE_IMAGES) {
      const png = new PNG({ width: p.width, height: p.height })
      p.data.forEach((v, i) => png.data.set([v, v, v, 255], i * 4))
      writeFileSync(path, PNG.sync.write(png, { colorType: 0 }))
    }
    const stored = PNG.sync.read(readFileSync(path))
    expect([stored.width, stored.height]).toEqual([p.width, p.height])
    let different = 0
    p.data.forEach((v, i) => (different += stored.data[i * 4] === v ? 0 : 1))
    expect(different).toBe(0)
  }
})

const STEP_KEYS = ['blur', 'gradient', 'nms', 'edges']

/** The part of the photograph shown in the step pictures: the barn door and the roof above it. */
function cut(data: Uint8Array, stride: number) {
  const [x, y, width, height] = [540, 130, 320, 320]
  const out = new Uint8Array(width * height)
  for (let r = 0; r < height; r++) out.set(data.subarray((y + r) * stride + x, (y + r) * stride + x + width), r * width)
  return { width, height, data: out }
}

it('the F1 example on the overview matches the detectors', async () => {
  const chart = createTestChart()
  const engine = new Engine(await getCv())
  engine.setImage(chart)
  engine.setGroundTruth(chart.mask)
  const f1 = (noise: NoiseSettings) =>
    engine.run({ algorithms: [...ALGORITHMS], settings: DEFAULT_SETTINGS, noise, tolerance: 1, repeats: 1 }).results.map((r) => r.accuracy!.f1.toFixed(2))
  expect(ALGORITHMS.map((a) => EXAMPLE_F1[a].clean.toFixed(2))).toEqual(f1(DEFAULT_NOISE))
  expect(ALGORITHMS.map((a) => EXAMPLE_F1[a].noisy.toFixed(2))).toEqual(f1(EXAMPLE_NOISE))
})
