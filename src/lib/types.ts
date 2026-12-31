export const ALGORITHMS = ['sobel', 'prewitt', 'canny'] as const
export type Algorithm = (typeof ALGORITHMS)[number]

export interface SobelParams {
  kernelSize: 3 | 5 | 7
  useX: boolean
  useY: boolean
  /** Grey levels, 0-255. A clean step of height h produces a response of h. */
  threshold: number
}

export interface PrewittParams {
  useHorizontal: boolean
  useVertical: boolean
  /** Grey levels, 0-255, on the same scale as Sobel. */
  threshold: number
}

export interface CannyParams {
  /** Gaussian aperture; 0 disables smoothing. */
  blurSize: 0 | 3 | 5 | 7 | 9
  sigma: number
  /** Raw 3x3 Sobel units, as passed to cv.Canny. */
  low: number
  high: number
  l2Gradient: boolean
}

export interface Settings {
  sobel: SobelParams
  prewitt: PrewittParams
  canny: CannyParams
}

export type NoiseType = 'none' | 'gaussian' | 'saltPepper'

export interface NoiseSettings {
  type: NoiseType
  /** Standard deviation in grey levels. */
  sigma: number
  /** Fraction of corrupted pixels, 0-1. */
  density: number
  seed: number
}

export interface TimingStats {
  median: number
  mean: number
  sd: number
  min: number
  max: number
  runs: number
}

export interface Accuracy {
  /** null when the detector returned no edge pixels, which leaves precision undefined. */
  precision: number | null
  recall: number
  f1: number
}

export interface DetectionResult {
  algorithm: Algorithm
  width: number
  height: number
  /** Binary edge map, 0 or 255 per pixel. */
  edges: Uint8Array
  /** Normalised gradient magnitude in grey levels, saturated at 255. */
  magnitude: Uint8Array
  timing: TimingStats
  edgePixels: number
  /** Percentage of all pixels. */
  density: number
  /** null unless a ground truth is loaded. */
  accuracy: Accuracy | null
}

export interface RunResponse {
  results: DetectionResult[]
  /** RGBA pixels after noise, or null when no noise is applied. */
  noisy: Uint8ClampedArray | null
  /** Against the clean image, in dB; null when identical. */
  psnr: number | null
}

export interface BenchmarkPoint {
  scale: number
  width: number
  height: number
  megapixels: number
  timings: Record<Algorithm, TimingStats>
}

export interface SweepCell {
  /** Mean over trials. */
  consistency: number
  consistencySd: number
  density: number
  f1: number | null
  precision: number | null
  recall: number | null
}

export interface SweepPoint {
  level: number
  psnr: number | null
  cells: Record<Algorithm, SweepCell>
}

export interface Stage {
  key: string
  title: string
  /** May contain {name} placeholders, filled from `values` when shown. */
  caption: string
  values?: Record<string, string | number>
  /** One byte per pixel. */
  data: Uint8Array
}

export interface StagesResponse {
  width: number
  height: number
  stages: Stage[]
}
