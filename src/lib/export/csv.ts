import type { WorkspaceState } from '@/store/workspace'
import { ALGORITHMS } from '../types'
import { describeNoise, describeSettings } from './describe'

type Cell = string | number | null | undefined

/** RFC 4180 quoting. Text that a spreadsheet would run as a formula is neutralised. */
export function toCsv(rows: Cell[][]): string {
  const cell = (v: Cell) => {
    if (v == null) return ''
    let s = String(v)
    if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`
    return /[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s
  }
  return `${rows.map((r) => r.map(cell).join(',')).join('\r\n')}\r\n`
}

type Exportable = Pick<
  WorkspaceState,
  'image' | 'truth' | 'tolerance' | 'settings' | 'noise' | 'results' | 'psnr' | 'benchmark' | 'sweep'
>

/** Precision, recall and F1 cells stay empty when no ground truth is loaded. */
export function buildCsv(s: Exportable): string {
  const { image } = s
  if (!image) throw new Error('Load an image before exporting.')
  const rows: Cell[][] = [
    ['section', 'algorithm', 'parameters', 'width', 'height', 'noise', 'psnr_db', 'time_median_ms', 'time_mean_ms', 'time_sd_ms', 'time_min_ms', 'time_max_ms', 'timing_runs', 'edge_pixels', 'edge_density_percent', 'precision', 'recall', 'f1', 'tolerance_px', 'ground_truth', 'image'],
  ]
  for (const a of ALGORITHMS) {
    const r = s.results[a]
    if (!r) continue
    const t = r.timing
    rows.push(['result', a, describeSettings(a, s.settings), r.width, r.height, describeNoise(s.noise), s.psnr, t.median, t.mean, t.sd, t.min, t.max, t.runs, r.edgePixels, r.density, r.accuracy?.precision, r.accuracy?.recall, r.accuracy?.f1, s.truth ? s.tolerance : null, s.truth?.name, image.name])
  }
  if (s.benchmark) {
    rows.push([], ['section', 'algorithm', 'width', 'height', 'megapixels', 'time_median_ms', 'time_mean_ms', 'time_sd_ms', 'time_min_ms', 'time_max_ms', 'timing_runs'])
    for (const p of s.benchmark.points)
      for (const a of ALGORITHMS) {
        const t = p.timings[a]
        rows.push(['benchmark', a, p.width, p.height, p.megapixels, t.median, t.mean, t.sd, t.min, t.max, t.runs])
      }
  }
  if (s.sweep) {
    rows.push([], ['section', 'algorithm', 'noise_type', 'noise_level', 'psnr_db', 'self_consistency_f1', 'self_consistency_sd', 'edge_density_percent', 'precision', 'recall', 'f1'])
    for (const p of s.sweep.points)
      for (const a of ALGORITHMS) {
        const c = p.cells[a]
        rows.push(['noise_sweep', a, s.sweep.type, p.level, p.psnr, c.consistency, c.consistencySd, c.density, c.precision, c.recall, c.f1])
      }
  }
  return toCsv(rows)
}
