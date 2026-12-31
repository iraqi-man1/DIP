import { english, msg, type Translate } from '../i18n'
import type { Algorithm, NoiseSettings, Settings } from '../types'

/** Written in English unless a translator is passed; exported files always use English. */
export function describeSettings(a: Algorithm, s: Settings, t: Translate = english): string {
  const both = (x: string | false, y: string | false) => [x, y].filter(Boolean).join(' + ') || t(msg('none'))
  if (a === 'sobel') {
    const { kernelSize: k, useX, useY, threshold } = s.sobel
    return t(msg('kernel {k}, gradients {dir}, threshold {n}'), { k: `${k}x${k}`, dir: both(useX && 'X', useY && 'Y'), n: threshold })
  }
  if (a === 'prewitt') {
    const { useHorizontal: h, useVertical: v, threshold } = s.prewitt
    return t(msg('kernels {dir}, threshold {n}'), { dir: both(h && t(msg('horizontal')), v && t(msg('vertical'))), n: threshold })
  }
  const { blurSize, sigma, low, high, l2Gradient } = s.canny
  const blur = blurSize ? t(msg('blur {k} sigma {sigma}'), { k: `${blurSize}x${blurSize}`, sigma }) : t(msg('no blur'))
  return t(msg('{blur}, thresholds {pair}, {norm} gradient'), { blur, pair: `${low}/${high}`, norm: l2Gradient ? 'L2' : 'L1' })
}

export function describeNoise(n: NoiseSettings, t: Translate = english): string {
  if (n.type === 'none') return t(msg('None'))
  return n.type === 'gaussian'
    ? t(msg('Gaussian, sigma {sigma}, seed {seed}'), { sigma: n.sigma, seed: n.seed })
    : t(msg('Salt and pepper, density {p}, seed {seed}'), { p: `${(n.density * 100).toFixed(1)}%`, seed: n.seed })
}
