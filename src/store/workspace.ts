import { msg, t } from '@/lib/i18n'
import { create } from 'zustand'
import { getClient } from '@/lib/cv/client'
import type { RoundSample } from '@/lib/cv/engine'
import { summarise } from '@/lib/cv/stats'
import { DEFAULT_NOISE, DEFAULT_SETTINGS } from '@/lib/defaults'
import { buildGroundTruth, downscaleMask, type Polarity, toLuma } from '@/lib/image/groundTruth'
import { type DecodedImage, decodeImage } from '@/lib/image/load'
import { loadSample, SAMPLES } from '@/lib/image/samples'
import {
  type Algorithm,
  ALGORITHMS,
  type BenchmarkPoint,
  type DetectionResult,
  type NoiseSettings,
  type Settings,
  type SweepPoint,
} from '@/lib/types'
import { type HistoryEntry, loadHistory, makeEntry, saveHistory } from './history'

export interface WorkspaceImage extends DecodedImage {
  id: string
  name: string
}

export interface GroundTruth {
  name: string
  /** Mask at the working resolution. */
  mask: Uint8Array
  polarity: Polarity
  resolved: 'lightEdges' | 'darkEdges'
  edgePixels: number
  /** Kept so the polarity can be changed; null for the synthetic chart. */
  source: { luma: Uint8Array; width: number; height: number } | null
}

export type Results = Partial<Record<Algorithm, DetectionResult>>

interface SweepResult {
  key: string
  type: 'gaussian' | 'saltPepper'
  points: SweepPoint[]
}

export interface WorkspaceState {
  engine: 'idle' | 'loading' | 'ready' | 'failed'
  image: WorkspaceImage | null
  loadingImage: boolean
  truth: GroundTruth | null
  tolerance: number
  settings: Settings
  noise: NoiseSettings
  results: Results
  noisy: Uint8ClampedArray | null
  psnr: number | null
  processing: boolean
  /** True once the shown timings come from the repeated measurement pass. */
  settled: boolean
  error: string | null
  truthError: string | null
  benchmark: { key: string; points: BenchmarkPoint[] } | null
  benchmarkProgress: number | null
  sweep: SweepResult | null
  sweepProgress: number | null
  history: HistoryEntry[]

  loadFile(file: File): Promise<void>
  loadSample(id: string): Promise<void>
  loadTruth(file: File): Promise<void>
  setPolarity(p: Polarity): void
  removeTruth(): void
  setTolerance(t: number): void
  update<A extends Algorithm>(algorithm: A, patch: Partial<Settings[A]>): void
  reset(algorithm?: Algorithm): void
  setNoise(patch: Partial<NoiseSettings>): void
  runBenchmark(): Promise<void>
  runSweep(type: 'gaussian' | 'saltPepper'): Promise<void>
  restore(entry: HistoryEntry): Promise<void>
  removeHistory(id: string): void
  clearHistory(): void
  dismissError(): void
}

const MEASURE_REPEATS = 15
const SETTLE_MS = 450
const VAULT_SIZE = 6

/** Recently used images, so history entries can be reopened within a session. */
const vault = new Map<string, { image: WorkspaceImage; truth: GroundTruth | null }>()

const message = (e: unknown) => (e instanceof Error ? e.message : String(e))

/** Everything a benchmark or sweep depends on, used to flag results that are out of date. */
export const benchmarkKey = (s: WorkspaceState) => JSON.stringify([s.image?.id, s.settings, s.noise])
export const sweepKey = (s: WorkspaceState) =>
  JSON.stringify([s.image?.id, s.settings, s.tolerance, s.noise.seed, s.truth?.name, s.truth?.resolved])

const algorithmKey = (s: WorkspaceState, a: Algorithm) =>
  JSON.stringify([s.image?.id, s.settings[a], s.noise, s.truth && [s.truth.name, s.truth.resolved, s.truth.edgePixels, s.tolerance]])

export const useWorkspace = create<WorkspaceState>((set, get) => {
  let running = false
  let timer: ReturnType<typeof setTimeout> | undefined
  let loadToken = 0
  const done = new Map<Algorithm, string>()

  /**
   * Live processing. While a request is in flight, changes only mark detectors as stale; the
   * loop then runs those with the newest settings, so dragging a slider never builds a queue.
   */
  async function pump() {
    if (running) return
    running = true
    clearTimeout(timer)
    set({ processing: true })
    try {
      for (;;) {
        const s = get()
        if (!s.image) break
        const stale = ALGORITHMS.filter((a) => done.get(a) !== algorithmKey(s, a))
        if (!stale.length) break
        for (const a of stale) done.set(a, algorithmKey(s, a))
        await execute(s, stale)
        set({ settled: false })
      }
    } catch (e) {
      set({ error: message(e) })
    } finally {
      running = false
      set({ processing: false })
    }
    if (get().image && !get().error) timer = setTimeout(measure, SETTLE_MS)
  }

  /**
   * After the controls rest, time all three detectors together and log the experiment. Rounds
   * are sent one at a time, so moving a control interrupts the measurement immediately.
   */
  async function measure() {
    if (running) return
    running = true
    const s = get()
    const keyOf = (w: WorkspaceState) => ALGORITHMS.map((a) => algorithmKey(w, a)).join()
    const key = keyOf(s)
    try {
      const samples: Record<Algorithm, number[]> = { sobel: [], prewitt: [], canny: [] }
      let batches: RoundSample['batches'] | null = null
      for (let round = 0; round < MEASURE_REPEATS && keyOf(get()) === key; round++) {
        const r: RoundSample = await getClient().sampleRound({ settings: s.settings, noise: s.noise, round, batches })
        batches = r.batches
        for (const a of ALGORITHMS) samples[a].push(r.times[a]!)
      }
      const now = get()
      const { sobel, prewitt, canny } = now.results
      if (keyOf(now) === key && sobel && prewitt && canny) {
        set({
          settled: true,
          results: {
            sobel: { ...sobel, timing: summarise(samples.sobel) },
            prewitt: { ...prewitt, timing: summarise(samples.prewitt) },
            canny: { ...canny, timing: summarise(samples.canny) },
          },
        })
        record(get(), key)
      }
    } catch (e) {
      set({ error: message(e) })
    } finally {
      running = false
    }
    const now = get()
    if (now.image && ALGORITHMS.some((a) => done.get(a) !== algorithmKey(now, a))) void pump()
  }

  async function execute(s: WorkspaceState, algorithms: Algorithm[]) {
    const r = await getClient().run({ algorithms, settings: s.settings, noise: s.noise, tolerance: s.tolerance, repeats: 1 })
    if (get().image?.id !== s.image?.id) return
    const results = { ...get().results }
    for (const d of r.results) (results as Record<Algorithm, DetectionResult>)[d.algorithm] = d
    set({ results, noisy: r.noisy, psnr: r.psnr, engine: 'ready' })
  }

  function record(s: WorkspaceState, key: string) {
    const entry = makeEntry(s, key)
    if (!entry) return
    const history = [entry, ...s.history.filter((h) => h.key !== key)].slice(0, 30)
    set({ history: saveHistory(history) })
  }

  function adopt(image: WorkspaceImage, truth: GroundTruth | null) {
    vault.delete(image.id)
    vault.set(image.id, { image, truth })
    if (vault.size > VAULT_SIZE) vault.delete(vault.keys().next().value!)
    done.clear()
    clearTimeout(timer)
    const client = getClient()
    const report = (e: unknown) => set({ engine: 'failed', error: message(e) })
    client.setImage({ image: { width: image.width, height: image.height, rgba: image.rgba } }).catch(report)
    if (truth) client.setGroundTruth({ mask: truth.mask }).catch(report)
    set({
      image, truth, results: {}, noisy: null, psnr: null, settled: false, error: null, truthError: null,
      benchmark: null, sweep: null,
    })
    void pump()
  }

  function applyTruth(truth: GroundTruth | null) {
    const { image } = get()
    if (!image) return
    vault.set(image.id, { image, truth })
    getClient().setGroundTruth({ mask: truth?.mask ?? null }).catch((e) => set({ truthError: message(e) }))
    set({ truth, truthError: null })
    void pump()
  }

  function makeTruth(name: string, source: NonNullable<GroundTruth['source']>, polarity: Polarity, image: WorkspaceImage): GroundTruth {
    const built = buildGroundTruth(source.luma, polarity)
    const mask = downscaleMask(built.mask, source.width, source.height, image.width, image.height)
    return { name, mask, polarity, resolved: built.polarity, edgePixels: mask.reduce((n, v) => n + (v ? 1 : 0), 0), source }
  }

  async function bringIn(load: () => Promise<{ image: WorkspaceImage; truth: GroundTruth | null }>) {
    const token = ++loadToken
    set({ loadingImage: true, error: null })
    if (get().engine === 'idle') {
      set({ engine: 'loading' })
      getClient().ready.then(
        () => set({ engine: 'ready' }),
        (e) => set({ engine: 'failed', error: t('The image-processing engine did not start. Reload the page to try again. ({reason})', { reason: message(e) }) }),
      )
    }
    try {
      const { image, truth } = await load()
      if (token === loadToken) adopt(image, truth)
    } catch (e) {
      if (token === loadToken) set({ error: message(e) })
    } finally {
      if (token === loadToken) set({ loadingImage: false })
    }
  }

  return {
    engine: 'idle',
    image: null,
    loadingImage: false,
    truth: null,
    tolerance: 1,
    settings: structuredClone(DEFAULT_SETTINGS),
    noise: DEFAULT_NOISE,
    results: {},
    noisy: null,
    psnr: null,
    processing: false,
    settled: false,
    error: null,
    truthError: null,
    benchmark: null,
    benchmarkProgress: null,
    sweep: null,
    sweepProgress: null,
    history: loadHistory(),

    loadFile: (file) =>
      bringIn(async () => ({
        image: { ...(await decodeImage(file)), id: `upload:${crypto.randomUUID?.() ?? Date.now()}`, name: file.name },
        truth: null,
      })),

    loadSample: (id) =>
      bringIn(async () => {
        const { image, mask } = await loadSample(id)
        const name = SAMPLES.find((s) => s.id === id)?.name ?? id
        return {
          image: { ...image, id: `sample:${id}`, name },
          truth: mask && {
            name: msg('Exact region boundaries'), mask, polarity: 'auto', resolved: 'lightEdges',
            edgePixels: mask.reduce((n, v) => n + (v ? 1 : 0), 0), source: null,
          },
        }
      }),

    async loadTruth(file) {
      const { image } = get()
      if (!image) return
      set({ truthError: null })
      try {
        const d = await decodeImage(file, Infinity)
        if (d.width !== image.originalWidth || d.height !== image.originalHeight) {
          throw new Error(
            t('The ground truth is {a} but the image is {b}. They must match pixel for pixel.', { a: `${d.width}×${d.height}`, b: `${image.originalWidth}×${image.originalHeight}` }),
          )
        }
        const truth = makeTruth(file.name, { luma: toLuma(d.rgba), width: d.width, height: d.height }, 'auto', image)
        if (get().image?.id === image.id) applyTruth(truth)
      } catch (e) {
        set({ truthError: message(e) })
      }
    },

    setPolarity(polarity) {
      const { truth, image } = get()
      if (!truth?.source || !image) return
      try {
        applyTruth(makeTruth(truth.name, truth.source, polarity, image))
      } catch (e) {
        set({ truthError: message(e) })
      }
    },

    removeTruth: () => applyTruth(null),

    setTolerance(tolerance) {
      set({ tolerance })
      void pump()
    },

    update(algorithm, patch) {
      const settings = { ...get().settings, [algorithm]: { ...get().settings[algorithm], ...patch } }
      if (algorithm === 'canny') {
        // The lower threshold may never exceed the upper one; the control being moved wins.
        const p = patch as Partial<Settings['canny']>
        const c = settings.canny
        if (p.low !== undefined && c.low > c.high) c.high = c.low
        if (p.high !== undefined && c.high < c.low) c.low = c.high
      }
      set({ settings, error: null })
      void pump()
    },

    reset(algorithm) {
      const d = structuredClone(DEFAULT_SETTINGS)
      set(algorithm ? { settings: { ...get().settings, [algorithm]: d[algorithm] } } : { settings: d, noise: DEFAULT_NOISE, tolerance: 1 })
      void pump()
    },

    setNoise(patch) {
      set({ noise: { ...get().noise, ...patch } })
      void pump()
    },

    async runBenchmark() {
      const s = get()
      if (!s.image || s.benchmarkProgress !== null) return
      const key = benchmarkKey(s)
      set({ benchmarkProgress: 0, error: null })
      try {
        const points = await getClient().benchmark(
          { settings: s.settings, noise: s.noise, scales: [0.25, 0.5, 0.75, 1], repeats: 20 },
          (n, total) => set({ benchmarkProgress: n / total }),
        )
        if (get().image?.id === s.image.id) set({ benchmark: { key, points } })
      } catch (e) {
        set({ error: message(e) })
      } finally {
        set({ benchmarkProgress: null })
      }
    },

    async runSweep(type) {
      const s = get()
      if (!s.image || s.sweepProgress !== null) return
      const key = sweepKey(s)
      set({ sweepProgress: 0, error: null })
      try {
        const levels = type === 'gaussian' ? [0, 5, 10, 20, 30, 40, 60] : [0, 0.01, 0.02, 0.05, 0.1, 0.2, 0.3]
        const points = await getClient().sweep(
          { type, levels, trials: 3, settings: s.settings, tolerance: s.tolerance, seed: s.noise.seed },
          (n, total) => set({ sweepProgress: n / total }),
        )
        if (get().image?.id === s.image.id) set({ sweep: { key, type, points } })
      } catch (e) {
        set({ error: message(e) })
      } finally {
        set({ sweepProgress: null })
      }
    },

    async restore(entry) {
      const kept = vault.get(entry.imageId)
      set({ settings: entry.settings, noise: entry.noise, tolerance: entry.tolerance })
      if (kept) {
        await bringIn(async () => ({ image: kept.image, truth: kept.truth }))
      } else if (entry.imageId.startsWith('sample:')) {
        await get().loadSample(entry.imageId.slice(7))
      } else {
        void pump()
        set({ error: t('Settings restored. "{name}" is no longer in memory, so upload it again to reproduce this result.', { name: entry.imageName }) })
      }
    },

    removeHistory: (id) => set({ history: saveHistory(get().history.filter((h) => h.id !== id)) }),
    clearHistory: () => set({ history: saveHistory([]) }),
    dismissError: () => set({ error: null }),
  }
})
