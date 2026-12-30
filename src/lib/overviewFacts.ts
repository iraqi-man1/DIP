import type { Algorithm, NoiseSettings } from './types'

/** Noise used for the example on the overview. */
export const EXAMPLE_NOISE: NoiseSettings = { type: 'gaussian', sigma: 20, density: 0, seed: 1 }

/**
 * F1 on the test chart with default settings and 1 px tolerance. Stored so the overview need
 * not load OpenCV; tests/overview.test.ts fails if the detectors stop producing these values.
 */
export const EXAMPLE_F1: Record<Algorithm, { clean: number; noisy: number }> = {
  sobel: { clean: 0.92, noisy: 0.32 },
  prewitt: { clean: 0.92, noisy: 0.36 },
  canny: { clean: 0.91, noisy: 0.93 },
}
