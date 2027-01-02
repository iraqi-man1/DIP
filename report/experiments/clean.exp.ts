import { it } from 'vitest'
import { agreement } from '@/lib/cv/agreement'
import { detect } from '@/lib/cv/detectors'
import { addNoise } from '@/lib/cv/noise'
import { DEFAULT_SETTINGS } from '@/lib/defaults'
import { ALGORITHMS } from '@/lib/types'
import { getCv } from '~tests/cv'
import { aggregate, chart, chartGray, loadPhoto, noiseOf, PHOTOS, runVariant, save, savePng, score, SEEDS, toGray, truthMat, VARIANTS } from './common'

const none = noiseOf('gaussian', 0, 1)

it('clean chart: tolerance, contrast, line width', async () => {
  const cv = await getCv()
  const truth = truthMat(cv)
  const gray = chartGray(cv, none)
  const tolerance = [0, 1, 2].map((tol) => ({ tol, ...Object.fromEntries(VARIANTS.map((v) => [v, score(cv, runVariant(cv, gray, v), truth, tol)])) }))
  // Recall restricted to the reference pixels of one shape. Boxes are the shapes in testChart.ts.
  const box = (x0: number, y0: number, x1: number, y1: number) => {
    const m = new cv.Mat() // clone() would share the pixels in this OpenCV.js build
    truth.copyTo(m)
    for (let y = 0; y < chart.height; y++) for (let x = 0; x < chart.width; x++) if (x < x0 || x > x1 || y < y0 || y > y1) m.data[y * chart.width + x] = 0
    return m
  }
  const discs = ([[48, 368, 236], [24, 446, 236], [12, 368, 312], [6, 446, 312]] as const).map(([c, x, y]) => ({ name: `disc${c}`, m: box(x - 33, y - 33, x + 33, y + 33) }))
  const bars = [12, 8, 6, 4, 3, 2].map((w, i) => ({ name: `bar${w}`, m: box(38 + i * 24, 202, 40 + i * 24 + w + 1, 346) }))
  const perShape = Object.fromEntries([...discs, ...bars].map(({ name, m }) => [name, {
    pixels: cv.countNonZero(m), ...Object.fromEntries(VARIANTS.map((v) => [v, score(cv, runVariant(cv, gray, v), m).r])),
  }]))
  save('clean', { truthPixels: cv.countNonZero(truth), width: chart.width, height: chart.height, tolerance, perShape })
  savePng('truth', truth.data, chart.width, chart.height)
})

it('Sobel aperture', async () => {
  const cv = await getCv()
  const truth = truthMat(cv)
  save('sobel_kernel', ([3, 5, 7] as const).map((k) => {
    const s = structuredClone(DEFAULT_SETTINGS)
    s.sobel.kernelSize = k
    const at = (level: number) => aggregate((level ? SEEDS : [1]).map((seed) => {
      const g = chartGray(cv, noiseOf('gaussian', level, seed)); const e = detect(cv, g, 'sobel', s)
      const r = score(cv, e, truth); g.delete(); e.delete(); return r
    }))
    return { k, clean: at(0), sigma20: at(20) }
  }))
})

it('photographs: density, agreement, stability', async () => {
  const cv = await getCv()
  save('photos', PHOTOS.map((id) => {
    const im = loadPhoto(id)
    const gray = toGray(cv, im.rgba, im.width, im.height)
    savePng(`${id}_gray`, gray.data, im.width, im.height)
    const maps = Object.fromEntries(VARIANTS.map((v) => [v, runVariant(cv, gray, v)]))
    for (const a of ALGORITHMS) savePng(`${id}_${a}`, maps[a].data, im.width, im.height)
    const ag = agreement({ sobel: maps.sobel.data, prewitt: maps.prewitt.data, canny: maps.canny.data }, im.width, im.height)
    const stability = Object.fromEntries(VARIANTS.map((v) => [v, aggregate(SEEDS.slice(0, 10).map((seed) => {
      const g = toGray(cv, addNoise(im.rgba, noiseOf('gaussian', 20, seed)), im.width, im.height)
      const e = runVariant(cv, g, v); const r = score(cv, e, maps[v]); g.delete(); e.delete(); return r
    }))]))
    return {
      id, width: im.width, height: im.height,
      density: Object.fromEntries(VARIANTS.map((v) => [v, (100 * cv.countNonZero(maps[v])) / (im.width * im.height)])),
      agreement: { all: (100 * ag.counts[5]!) / ag.total, two: (100 * ag.counts[4]!) / ag.total, sobelOnly: (100 * ag.counts[1]!) / ag.total, prewittOnly: (100 * ag.counts[2]!) / ag.total, cannyOnly: (100 * ag.counts[3]!) / ag.total },
      stability,
    }
  }))
})
