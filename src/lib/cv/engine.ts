import {
  ALGORITHMS,
  type Algorithm,
  type BenchmarkPoint,
  type DetectionResult,
  type NoiseSettings,
  type RunResponse,
  type Settings,
  type Stage,
  type StagesResponse,
  type SweepCell,
  type SweepPoint,
} from '../types'
import { msg } from '../msg'
import { traceCanny } from './cannyStages'
import { cannyBlur, detect, magnitudeOf, prewittGradients, sobelGradients } from './detectors'
import { compareToReference } from './metrics'
import { addNoise, psnr } from './noise'
import { type CV, type Mat, scoped } from './opencv'
import { mean, sampleSd, summarise } from './stats'

export interface ImageInput {
  width: number
  height: number
  rgba: Uint8ClampedArray
}

type Batches = Partial<Record<Algorithm, number>>

export interface RoundSample {
  /** Milliseconds per detector. */
  times: Batches
  batches: Batches
}

interface Prepared {
  key: string
  rgba: Uint8ClampedArray
  gray: Mat
}

const bytes = (m: Mat) => new Uint8Array(m.data)

/** Holds the current image and runs detectors on it. Lives in the worker; tested directly in Node. */
export class Engine {
  private image: ImageInput | null = null
  private cleanGray: Mat | null = null
  private prepared: Prepared | null = null
  private truth: Mat | null = null
  private readonly cv: CV
  /** Test hook reporting the order in which detectors are timed. */
  onTimed?: (a: Algorithm) => void

  constructor(cv: CV) {
    this.cv = cv
  }

  setImage(image: ImageInput): void {
    this.cleanGray?.delete()
    this.dropPrepared()
    this.truth?.delete()
    this.truth = null
    this.image = image
    this.cleanGray = this.toGray(image.rgba)
  }

  /** `mask` is 0/255 per pixel with the same size as the image. */
  setGroundTruth(mask: Uint8Array | null): void {
    this.truth?.delete()
    this.truth = null
    if (!mask) return
    const { width, height } = this.requireImage()
    if (mask.length !== width * height) throw new Error('Ground truth and image differ in size.')
    this.truth = this.cv.matFromArray(height, width, this.cv.CV_8U, mask as unknown as number[])
  }

  run(req: { algorithms: Algorithm[]; settings: Settings; noise: NoiseSettings; tolerance: number; repeats: number }): RunResponse {
    const { gray, rgba } = this.prepare(req.noise)
    // Timed together, not one after another: a brief slowdown of the machine then affects every
    // detector alike instead of making whichever was running look slow.
    const samples = this.time(gray, req.algorithms, req.settings, req.repeats)
    const results = req.algorithms.map((a) => this.measure(gray, a, req.settings, req.tolerance, samples[a]!))
    const noisy = req.noise.type === 'none' ? null : rgba
    return { results, noisy, psnr: noisy ? psnr(bytes(this.cleanGray!), bytes(gray)) : null }
  }

  benchmark(
    req: { settings: Settings; noise: NoiseSettings; scales: number[]; repeats: number },
    onProgress?: (done: number, total: number) => void,
  ): BenchmarkPoint[] {
    const { cv } = this
    const { gray } = this.prepare(req.noise)
    return req.scales.map((scale, i) =>
      scoped((track) => {
        const w = Math.max(16, Math.round(gray.cols * scale))
        const h = Math.max(16, Math.round(gray.rows * scale))
        const src = track(new cv.Mat())
        if (scale === 1) gray.copyTo(src)
        else cv.resize(gray, src, new cv.Size(w, h), 0, 0, cv.INTER_AREA)
        const t = this.time(src, ALGORITHMS, req.settings, req.repeats)
        onProgress?.(i + 1, req.scales.length)
        return {
          scale,
          width: src.cols,
          height: src.rows,
          megapixels: (src.cols * src.rows) / 1e6,
          timings: {
            sobel: summarise(t.sobel!),
            prewitt: summarise(t.prewitt!),
            canny: summarise(t.canny!),
          },
        }
      }),
    )
  }

  /**
   * Runs every detector at each noise level, averaged over independent noise patterns.
   * `consistency` is the F1 agreement with the detector's own output on the clean image. It
   * measures robustness only, not accuracy, and therefore needs no ground truth.
   */
  sweep(
    req: { type: 'gaussian' | 'saltPepper'; levels: number[]; trials: number; settings: Settings; tolerance: number; seed: number },
    onProgress?: (done: number, total: number) => void,
  ): SweepPoint[] {
    const { cv } = this
    const { rgba } = this.requireImage()
    const clean = this.cleanGray!
    return scoped((track) => {
      const refs = Object.fromEntries(
        ALGORITHMS.map((a) => [a, track(detect(cv, clean, a, req.settings))]),
      ) as Record<Algorithm, Mat>
      return req.levels.map((level, li) => {
        // At level 0 every trial is identical.
        const trials = level === 0 ? 1 : req.trials
        const acc = Object.fromEntries(
          ALGORITHMS.map((a) => [a, { c: [], d: [], f: [], p: [], r: [] }]),
        ) as unknown as Record<Algorithm, Record<'c' | 'd' | 'f' | 'p' | 'r', number[]>>
        const psnrs: number[] = []
        for (let t = 0; t < trials; t++) {
          scoped((own) => {
            const noisy = addNoise(rgba, { type: req.type, sigma: level, density: level, seed: req.seed + t * 7919 })
            const gray = own(this.toGray(noisy))
            const q = psnr(clean.data, gray.data)
            if (q !== null) psnrs.push(q)
            for (const a of ALGORITHMS) {
              const edges = own(detect(cv, gray, a, req.settings))
              const bucket = acc[a]
              bucket.d.push((100 * cv.countNonZero(edges)) / (edges.rows * edges.cols))
              if (cv.countNonZero(refs[a]) > 0) bucket.c.push(compareToReference(cv, edges, refs[a], req.tolerance).f1)
              if (this.truth) {
                const s = compareToReference(cv, edges, this.truth, req.tolerance)
                bucket.f.push(s.f1)
                bucket.r.push(s.recall)
                if (s.precision !== null) bucket.p.push(s.precision)
              }
            }
          })
        }
        onProgress?.(li + 1, req.levels.length)
        const orNull = (v: number[]) => (v.length ? mean(v) : null)
        const cell = (a: Algorithm): SweepCell => ({
          consistency: orNull(acc[a].c) ?? 0,
          consistencySd: sampleSd(acc[a].c),
          density: mean(acc[a].d),
          f1: orNull(acc[a].f),
          precision: orNull(acc[a].p),
          recall: orNull(acc[a].r),
        })
        return { level, psnr: orNull(psnrs), cells: { sobel: cell('sobel'), prewitt: cell('prewitt'), canny: cell('canny') } }
      })
    })
  }

  /** Every intermediate image of one detector's pipeline, for the teaching pages. */
  stages(algorithm: Algorithm, settings: Settings): StagesResponse {
    const { cv } = this
    this.requireImage()
    const gray = this.cleanGray!
    const { cols: width, rows: height } = gray
    const stages: Stage[] = [
      { key: 'gray', title: msg('Greyscale'), caption: msg('Luminance: 0.299 R + 0.587 G + 0.114 B'), data: bytes(gray) },
    ]
    scoped((track) => {
      const signed = (m: Mat) => Uint8Array.from(m.data32F, (v) => Math.max(0, Math.min(255, Math.round(128 + v))))
      if (algorithm === 'canny') {
        const p = settings.canny
        const blurred = track(cannyBlur(cv, gray, p))
        const t = traceCanny(bytes(blurred), width, height, Math.min(p.low, p.high), Math.max(p.low, p.high), p.l2Gradient)
        const show = (a: Float64Array) => Uint8Array.from(a, (v) => Math.min(255, Math.round(v / 4)))
        stages.push(
          { key: 'blur', title: msg('Gaussian smoothing'), caption: p.blurSize ? msg('{size} kernel, σ = {sigma}') : msg('Disabled'), values: { size: `${p.blurSize}×${p.blurSize}`, sigma: p.sigma }, data: bytes(blurred) },
          { key: 'gradient', title: msg('Gradient magnitude'), caption: msg('3×3 Sobel on the smoothed image'), data: show(t.magnitude) },
          { key: 'nms', title: msg('Non-maximum suppression'), caption: msg('Only ridge tops survive, one pixel wide'), data: show(t.thinned) },
          { key: 'classes', title: msg('Double threshold'), caption: msg('White: strong (> {high}). Grey: weak (> {low})'), values: { high: p.high, low: p.low }, data: t.classes.map((c) => (c === 2 ? 255 : c === 1 ? 110 : 0)) },
          { key: 'edges', title: msg('Hysteresis'), caption: msg('Weak pixels kept only if linked to a strong one'), data: t.edges },
        )
        return
      }
      const g = algorithm === 'sobel'
        ? sobelGradients(cv, gray, { ...settings.sobel, useX: true, useY: true })
        : prewittGradients(cv, gray, { ...settings.prewitt, useHorizontal: true, useVertical: true })
      const full: Settings = {
        ...settings,
        sobel: { ...settings.sobel, useX: true, useY: true },
        prewitt: { ...settings.prewitt, useHorizontal: true, useVertical: true },
      }
      const mag = track(magnitudeOf(cv, gray, algorithm, full))
      const mag8 = track(new cv.Mat())
      mag.convertTo(mag8, cv.CV_8U)
      stages.push(
        { key: 'gx', title: msg('Horizontal gradient Gx'), caption: msg('Mid-grey is zero. Responds to vertical edges'), data: signed(track(g.gx!)) },
        { key: 'gy', title: msg('Vertical gradient Gy'), caption: msg('Mid-grey is zero. Responds to horizontal edges'), data: signed(track(g.gy!)) },
        { key: 'magnitude', title: msg('Gradient magnitude'), caption: msg('√(Gx² + Gy²), in grey levels'), data: bytes(mag8) },
        { key: 'edges', title: msg('Threshold'), caption: msg('Magnitude above {n}'), values: { n: settings[algorithm].threshold }, data: bytes(track(detect(cv, gray, algorithm, full))) },
      )
    })
    return { width, height, stages }
  }

  private measure(gray: Mat, algorithm: Algorithm, settings: Settings, tolerance: number, samples: number[]): DetectionResult {
    const { cv } = this
    return scoped((track) => {
      const edges = track(detect(cv, gray, algorithm, settings))
      const mag8 = track(new cv.Mat())
      track(magnitudeOf(cv, gray, algorithm, settings)).convertTo(mag8, cv.CV_8U)
      const edgePixels = cv.countNonZero(edges)
      return {
        algorithm,
        width: gray.cols,
        height: gray.rows,
        edges: bytes(edges),
        magnitude: bytes(mag8),
        timing: summarise(samples),
        edgePixels,
        density: (100 * edgePixels) / (gray.cols * gray.rows),
        accuracy: this.truth ? compareToReference(cv, edges, this.truth, tolerance) : null,
      }
    })
  }

  /**
   * One timed round of all three detectors, for measurements that must stay interruptible.
   * Pass back the returned `batches` so later rounds skip calibration.
   */
  sampleRound(req: { settings: Settings; noise: NoiseSettings; round: number; batches: Batches | null }): RoundSample {
    const { gray } = this.prepare(req.noise)
    const batches = req.batches ?? this.calibrate(gray, ALGORITHMS, req.settings)
    return { times: this.round(gray, ALGORITHMS, req.settings, batches, req.round), batches }
  }

  /**
   * Wall-clock samples in ms from greyscale input to binary map. A single live sample skips
   * calibration to keep the controls responsive.
   */
  private time(gray: Mat, algorithms: readonly Algorithm[], settings: Settings, repeats: number): Partial<Record<Algorithm, number[]>> {
    const batches = repeats > 1 ? this.calibrate(gray, algorithms, settings) : {}
    const out: Partial<Record<Algorithm, number[]>> = Object.fromEntries(algorithms.map((a) => [a, [] as number[]]))
    for (let r = 0; r < repeats; r++) {
      const times = this.round(gray, algorithms, settings, batches, r)
      for (const a of algorithms) out[a]!.push(times[a]!)
    }
    return out
  }

  /** Warms each detector up and picks a batch size so that one sample spans about 2 ms, because browsers round performance.now(). */
  private calibrate(gray: Mat, algorithms: readonly Algorithm[], settings: Settings): Batches {
    const batches: Batches = {}
    for (const a of algorithms) {
      this.timeOnce(gray, a, settings, 1)
      batches[a] = Math.min(50, Math.max(1, Math.ceil(2 / Math.max(this.timeOnce(gray, a, settings, 2), 0.04))))
    }
    return batches
  }

  /** Times each detector once. The order rotates by round so that none always runs first. */
  private round(gray: Mat, algorithms: readonly Algorithm[], settings: Settings, batches: Batches, r: number): Batches {
    const times: Batches = {}
    for (let k = 0; k < algorithms.length; k++) {
      const a = algorithms[(k + r) % algorithms.length]!
      times[a] = this.timeOnce(gray, a, settings, batches[a] ?? 1)
    }
    return times
  }

  private timeOnce(gray: Mat, a: Algorithm, settings: Settings, batch: number): number {
    this.onTimed?.(a)
    const start = performance.now()
    for (let i = 0; i < batch; i++) detect(this.cv, gray, a, settings).delete()
    return (performance.now() - start) / batch
  }

  private prepare(noise: NoiseSettings): Prepared {
    const { rgba } = this.requireImage()
    const key = JSON.stringify(noise)
    if (this.prepared?.key !== key) {
      this.dropPrepared()
      if (noise.type === 'none') this.prepared = { key, rgba, gray: this.cleanGray!.clone() }
      else {
        const noisy = addNoise(rgba, noise)
        this.prepared = { key, rgba: noisy, gray: this.toGray(noisy) }
      }
    }
    return this.prepared!
  }

  private toGray(rgba: Uint8ClampedArray): Mat {
    const { cv } = this
    const { width, height } = this.requireImage()
    const src = new cv.Mat(height, width, cv.CV_8UC4)
    src.data.set(rgba)
    const gray = new cv.Mat()
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY)
    src.delete()
    return gray
  }

  private dropPrepared(): void {
    this.prepared?.gray.delete()
    this.prepared = null
  }

  private requireImage(): ImageInput {
    if (!this.image) throw new Error('No image is loaded.')
    return this.image
  }
}
