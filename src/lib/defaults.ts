import type { Algorithm, NoiseSettings, Settings } from './types'

export const DEFAULT_SETTINGS: Settings = {
  sobel: { kernelSize: 3, useX: true, useY: true, threshold: 30 },
  prewitt: { useHorizontal: true, useVertical: true, threshold: 30 },
  canny: { blurSize: 5, sigma: 1.4, low: 50, high: 120, l2Gradient: true },
}

export const DEFAULT_NOISE: NoiseSettings = { type: 'none', sigma: 20, density: 0.05, seed: 1 }

/**
 * `color` follows the theme; both steps are validated for colour-vision deficiency. `rgb` is the
 * fixed colour used inside pictures and the PDF, where the background does not change.
 */
export const ALGO_META: Record<Algorithm, { name: string; color: string; rgb: [number, number, number] }> = {
  sobel: { name: 'Sobel', color: 'var(--color-sobel)', rgb: [63, 140, 240] },
  prewitt: { name: 'Prewitt', color: 'var(--color-prewitt)', rgb: [208, 138, 30] },
  canny: { name: 'Canny', color: 'var(--color-canny)', rgb: [31, 168, 160] },
}

/** Longest side of the working image. Larger uploads are reduced to this with area averaging. */
export const MAX_SIDE = 1600
