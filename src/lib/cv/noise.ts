import type { NoiseSettings } from '../types'

/** mulberry32: small seeded generator, so a noise pattern can be reproduced exactly. */
export function createRng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Box-Muller transform producing independent N(0, 1) samples. */
export function createGaussian(rng: () => number): () => number {
  let spare: number | null = null
  return () => {
    if (spare !== null) {
      const s = spare
      spare = null
      return s
    }
    const r = Math.sqrt(-2 * Math.log(1 - rng()))
    const phi = 2 * Math.PI * rng()
    spare = r * Math.sin(phi)
    return r * Math.cos(phi)
  }
}

/**
 * Returns a noisy copy of an RGBA image. One sample is drawn per pixel and applied to all
 * three channels, so sigma and density describe the luminance the detectors actually see.
 * (Independent per-channel noise would be partly averaged out by greyscale conversion.)
 */
export function addNoise(rgba: Uint8ClampedArray, noise: NoiseSettings): Uint8ClampedArray {
  const out = new Uint8ClampedArray(rgba)
  const rng = createRng(noise.seed)
  if (noise.type === 'gaussian') {
    const gauss = createGaussian(rng)
    for (let i = 0; i < out.length; i += 4) {
      const n = noise.sigma * gauss()
      out[i] = rgba[i]! + n
      out[i + 1] = rgba[i + 1]! + n
      out[i + 2] = rgba[i + 2]! + n
    }
  } else if (noise.type === 'saltPepper') {
    const half = noise.density / 2
    for (let i = 0; i < out.length; i += 4) {
      const u = rng()
      if (u < noise.density) out[i] = out[i + 1] = out[i + 2] = u < half ? 0 : 255
    }
  }
  return out
}

/** Peak signal-to-noise ratio in dB, or null if the images are identical. */
export function psnr(a: Uint8Array, b: Uint8Array): number | null {
  let sum = 0
  for (let i = 0; i < a.length; i++) sum += (a[i]! - b[i]!) ** 2
  return sum === 0 ? null : 10 * Math.log10((255 * 255 * a.length) / sum)
}
