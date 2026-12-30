import type { Algorithm, NoiseSettings, Settings } from '../types'

export function describeSettings(a: Algorithm, s: Settings): string {
  if (a === 'sobel') {
    const { kernelSize: k, useX, useY, threshold } = s.sobel
    const dir = [useX && 'X', useY && 'Y'].filter(Boolean).join(' + ') || 'none'
    return `kernel ${k}x${k}, gradients ${dir}, threshold ${threshold}`
  }
  if (a === 'prewitt') {
    const { useHorizontal: h, useVertical: v, threshold } = s.prewitt
    const dir = [h && 'horizontal', v && 'vertical'].filter(Boolean).join(' + ') || 'none'
    return `kernels ${dir}, threshold ${threshold}`
  }
  const { blurSize, sigma, low, high, l2Gradient } = s.canny
  return `${blurSize ? `blur ${blurSize}x${blurSize} sigma ${sigma}` : 'no blur'}, thresholds ${low}/${high}, ${l2Gradient ? 'L2' : 'L1'} gradient`
}

export function describeNoise(n: NoiseSettings): string {
  if (n.type === 'none') return 'None'
  return n.type === 'gaussian'
    ? `Gaussian, sigma ${n.sigma}, seed ${n.seed}`
    : `Salt and pepper, density ${(n.density * 100).toFixed(1)}%, seed ${n.seed}`
}
