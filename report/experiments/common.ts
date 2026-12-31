import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import jpeg from 'jpeg-js'
import { PNG } from 'pngjs'
import { cannyBlur, detect } from '@/lib/cv/detectors'
import { compareToReference } from '@/lib/cv/metrics'
import { addNoise } from '@/lib/cv/noise'
import type { CV, Mat } from '@/lib/cv/opencv'
import { mean, sampleSd } from '@/lib/cv/stats'
import { DEFAULT_SETTINGS } from '@/lib/defaults'
import { createTestChart } from '@/lib/image/testChart'
import type { NoiseSettings, Settings } from '@/lib/types'

const SITE = fileURLToPath(new URL('../..', import.meta.url))
const OUT = fileURLToPath(new URL('../results/', import.meta.url))
export const save = (name: string, data: unknown) => {
  mkdirSync(OUT, { recursive: true })
  writeFileSync(`${OUT}${name}.json`, JSON.stringify(data, null, 1))
}
export const savePng = (name: string, d: Uint8Array, width: number, height: number) => {
  mkdirSync(`${OUT}maps`, { recursive: true })
  const png = new PNG({ width, height })
  d.forEach((v, i) => png.data.set([v, v, v, 255], i * 4))
  writeFileSync(`${OUT}maps/${name}.png`, PNG.sync.write(png, { colorType: 0 }))
}

export const TRIALS = 20
export const SEEDS = Array.from({ length: TRIALS }, (_, i) => 1 + i * 7919) // the site's own seed rule
export const GAUSS = [0, 5, 10, 20, 30, 40, 60] // the levels of the site's noise test
export const SALT = [0, 0.01, 0.02, 0.05, 0.1, 0.2, 0.3]

export function toGray(cv: CV, rgba: Uint8ClampedArray, w: number, h: number): Mat {
  const src = new cv.Mat(h, w, cv.CV_8UC4)
  src.data.set(rgba)
  const gray = new cv.Mat()
  cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY)
  src.delete()
  return gray
}

export const chart = createTestChart()
export const truthMat = (cv: CV): Mat => cv.matFromArray(chart.height, chart.width, cv.CV_8U, chart.mask as unknown as number[])
export const chartGray = (cv: CV, noise: NoiseSettings) =>
  toGray(cv, noise.type === 'none' ? chart.rgba : addNoise(chart.rgba, noise), chart.width, chart.height)

export const noiseOf = (type: 'gaussian' | 'saltPepper', level: number, seed: number): NoiseSettings =>
  level === 0 ? { type: 'none', sigma: 0, density: 0, seed } : { type, sigma: level, density: level, seed }

/** The site's three detectors, plus each one with the smoothing step added or removed. */
export type Variant = 'sobel' | 'prewitt' | 'canny' | 'sobel_blur' | 'prewitt_blur' | 'canny_noblur'
export const VARIANTS: Variant[] = ['sobel', 'prewitt', 'canny', 'sobel_blur', 'prewitt_blur', 'canny_noblur']

/** Runs a variant; `t` is the threshold in grey levels (Canny: high = 4t, low = 4t * 50/120). */
export function runVariant(cv: CV, gray: Mat, v: Variant, t?: number): Mat {
  const s: Settings = structuredClone(DEFAULT_SETTINGS)
  if (t !== undefined) {
    s.sobel.threshold = s.prewitt.threshold = t
    s.canny.high = 4 * t
    s.canny.low = (4 * t * 50) / 120
  }
  if (v === 'canny_noblur') s.canny.blurSize = 0
  const base = v.split('_')[0] as 'sobel' | 'prewitt' | 'canny'
  if (!v.endsWith('_blur')) return detect(cv, gray, base, s)
  const blurred = cannyBlur(cv, gray, DEFAULT_SETTINGS.canny)
  const out = detect(cv, blurred, base, s)
  blurred.delete()
  return out
}

export function score(cv: CV, edges: Mat, ref: Mat, tol = 1) {
  const a = compareToReference(cv, edges, ref, tol)
  const n = cv.countNonZero(edges)
  return { p: a.precision, r: a.recall, f1: a.f1, pixels: n, density: (100 * n) / (edges.rows * edges.cols) }
}

type Score = ReturnType<typeof score>
export function aggregate(rows: Score[]) {
  const col = (k: keyof Score) => rows.map((r) => r[k]).filter((x): x is number => x !== null)
  const ms = (k: keyof Score) => ({ mean: col(k).length ? mean(col(k)) : null, sd: col(k).length > 1 ? sampleSd(col(k)) : 0 })
  return { n: rows.length, f1: ms('f1'), p: ms('p'), r: ms('r'), density: ms('density') }
}

export const PHOTOS = ['camera', 'barn', 'coffee', 'cell', 'astronaut'] as const
export function loadPhoto(id: string) {
  const f = id === 'astronaut' ? `${SITE}/report/images/astronaut.png` : `${SITE}/public/samples/${id}.${id === 'barn' ? 'jpg' : 'png'}`
  const d = id === 'barn' ? jpeg.decode(readFileSync(f), { useTArray: true }) : PNG.sync.read(readFileSync(f))
  return { width: d.width, height: d.height, rgba: new Uint8ClampedArray(d.data) }
}
