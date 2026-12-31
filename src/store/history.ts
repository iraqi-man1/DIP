import { resultToImageData, toCanvas } from '@/lib/image/render'
import { type Algorithm, ALGORITHMS, type Accuracy, type NoiseSettings, type Settings, type TimingStats } from '@/lib/types'
import type { WorkspaceState } from './workspace'

export interface HistoryEntry {
  id: string
  key: string
  at: number
  imageId: string
  imageName: string
  width: number
  height: number
  settings: Settings
  noise: NoiseSettings
  tolerance: number
  truthName: string | null
  metrics: Record<Algorithm, { timing: TimingStats; edgePixels: number; density: number; accuracy: Accuracy | null; thumb: string }>
}

const STORAGE_KEY = 'edgelab.history.v1'

export function loadHistory(): HistoryEntry[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(parsed) ? (parsed as HistoryEntry[]) : []
  } catch {
    return []
  }
}

/** Saves as many of the newest entries as the browser's quota allows; returns the full list. */
export function saveHistory(entries: HistoryEntry[]): HistoryEntry[] {
  for (let n = entries.length; n >= 0; n = n > 4 ? Math.floor(n / 2) : n - 1) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, n)))
      break
    } catch {
      // Storage is full or blocked: retry with fewer entries.
    }
  }
  return entries
}

export function makeEntry(s: WorkspaceState, key: string): HistoryEntry | null {
  const { image, results } = s
  if (!image || !ALGORITHMS.every((a) => results[a])) return null
  const metric = (a: Algorithm) => {
    const r = results[a]!
    return {
      timing: r.timing,
      edgePixels: r.edgePixels,
      density: r.density,
      accuracy: r.accuracy,
      thumb: toCanvas(resultToImageData(r, 'edges', image.rgba), 200).toDataURL('image/png'),
    }
  }
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    key,
    at: Date.now(),
    imageId: image.id,
    imageName: image.name,
    width: image.width,
    height: image.height,
    settings: s.settings,
    noise: s.noise,
    tolerance: s.tolerance,
    truthName: s.truth?.name ?? null,
    metrics: { sobel: metric('sobel'), prewitt: metric('prewitt'), canny: metric('canny') },
  }
}
