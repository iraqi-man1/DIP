import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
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
  const src = PNG.sync.read(readFileSync('public/samples/camera.png'))
  const engine = new Engine(await getCv())
  engine.setImage({ width: src.width, height: src.height, rgba: new Uint8ClampedArray(src.data) })
  const { results } = engine.run({ algorithms: [...ALGORITHMS], settings: DEFAULT_SETTINGS, noise: DEFAULT_NOISE, tolerance: 0, repeats: 1 })
  for (const r of results) {
    const path = `public/results/camera_${r.algorithm}.png`
    if (process.env.UPDATE_IMAGES) {
      if (!existsSync('public/results')) mkdirSync('public/results')
      const png = new PNG({ width: r.width, height: r.height })
      r.edges.forEach((v, i) => png.data.set([v, v, v, 255], i * 4))
      writeFileSync(path, PNG.sync.write(png, { colorType: 0 }))
    }
    const stored = PNG.sync.read(readFileSync(path))
    let different = 0
    r.edges.forEach((v, i) => (different += stored.data[i * 4] === v ? 0 : 1))
    expect(different).toBe(0)
  }
})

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
