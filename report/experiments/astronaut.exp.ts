import { expect, it } from 'vitest'
import { addNoise } from '@/lib/cv/noise'
import { getCv } from '~tests/cv'
import { aggregate, GAUSS, loadPhoto, noiseOf, runVariant, SALT, save, savePng, score, SEEDS, toGray, VARIANTS } from './common'

// Regions of the 512 x 512 photograph, chosen by eye: [x0, y0, x1, y1), without overlap.
const REGIONS = { wall: [300, 10, 370, 160], hair: [170, 25, 290, 85], suit: [60, 270, 130, 420] } as const

it('astronaut: density per region and self-agreement by noise level', async () => {
  const cv = await getCv()
  const im = loadPhoto('astronaut')
  expect([im.width, im.height]).toEqual([512, 512])
  const gray = toGray(cv, im.rgba, im.width, im.height)
  const maps = Object.fromEntries(VARIANTS.map((v) => [v, runVariant(cv, gray, v)]))
  for (const v of ['sobel_blur', 'canny_noblur']) savePng(`astronaut_${v}`, maps[v].data, im.width, im.height)
  const share = (d: Uint8Array, [x0, y0, x1, y1]: readonly [number, number, number, number]) => {
    let n = 0
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (d[y * im.width + x]) n++
    return (100 * n) / ((x1 - x0) * (y1 - y0))
  }
  const regions = Object.fromEntries(Object.entries(REGIONS).map(([k, b]) => [k, Object.fromEntries(VARIANTS.map((v) => [v, share(maps[v].data, b)]))]))
  const noise = [5, 10, 20, 40].map((level) => {
    const rows = Object.fromEntries(VARIANTS.map((v) => [v, [] as ReturnType<typeof score>[]]))
    for (const seed of SEEDS.slice(0, 10)) {
      const g = toGray(cv, addNoise(im.rgba, noiseOf('gaussian', level, seed)), im.width, im.height)
      const keep = level === 20 && seed === SEEDS[0]
      if (keep) savePng('astronaut_noisy_gray', g.data, im.width, im.height)
      for (const v of VARIANTS) {
        const e = runVariant(cv, g, v)
        rows[v].push(score(cv, e, maps[v]))
        if (keep && v !== 'prewitt_blur') savePng(`astronaut_noisy_${v}`, e.data, im.width, im.height)
        e.delete()
      }
      g.delete()
    }
    return { level, ...Object.fromEntries(VARIANTS.map((v) => [v, aggregate(rows[v])])) }
  })
  save('astronaut', { regions, boxes: REGIONS, noise })
})

it('astronaut: full noise test, scored against each variant\'s own clean map', async () => {
  const cv = await getCv()
  const im = loadPhoto('astronaut')
  const gray = toGray(cv, im.rgba, im.width, im.height)
  const maps = Object.fromEntries(VARIANTS.map((v) => [v, runVariant(cv, gray, v)]))
  for (const [type, levels] of [['gaussian', GAUSS], ['saltPepper', SALT]] as const) {
    save(`astronaut_${type}`, levels.map((level) => {
      const rows = Object.fromEntries(VARIANTS.map((v) => [v, [] as ReturnType<typeof score>[]]))
      for (const seed of level ? SEEDS : [1]) {
        const g = toGray(cv, level ? addNoise(im.rgba, noiseOf(type, level, seed)) : im.rgba, im.width, im.height)
        for (const v of VARIANTS) { const e = runVariant(cv, g, v); rows[v].push(score(cv, e, maps[v])); e.delete() }
        g.delete()
      }
      if (level === 0) for (const v of VARIANTS) expect(rows[v][0].f1).toBe(1)
      return { level, ...Object.fromEntries(VARIANTS.map((v) => [v, aggregate(rows[v])])) }
    }))
  }
})
