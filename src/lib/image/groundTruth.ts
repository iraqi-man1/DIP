import { t } from '../i18n'

export type Polarity = 'auto' | 'lightEdges' | 'darkEdges'

export interface GroundTruthMask {
  mask: Uint8Array
  /** Which polarity was used after resolving "auto". */
  polarity: Exclude<Polarity, 'auto'>
  edgePixels: number
}

/** Pixels in the middle of the range tolerated before an image is considered not to be an edge map. */
const MAX_MIDTONE_SHARE = 0.15
const MAX_EDGE_SHARE = 0.5

/**
 * Turns a luminance image into a 0/255 edge mask, or throws a message explaining why it
 * cannot serve as ground truth. Never guesses: anything that is not an edge map is refused.
 */
export function buildGroundTruth(luma: Uint8Array, polarity: Polarity): GroundTruthMask {
  let bright = 0
  let mid = 0
  for (const v of luma) {
    if (v >= 128) bright++
    if (v > 48 && v < 208) mid++
  }
  const n = luma.length
  if (mid / n > MAX_MIDTONE_SHARE) {
    throw new Error(
      t('This does not look like an edge map: {p}% of its pixels are mid-grey. Use a black and white image in which only the edges are drawn.', { p: Math.round((100 * mid) / n) }),
    )
  }
  const resolved = polarity === 'auto' ? (bright <= n / 2 ? 'lightEdges' : 'darkEdges') : polarity
  const edgePixels = resolved === 'lightEdges' ? bright : n - bright
  if (edgePixels === 0) throw new Error(t('This image contains no edge pixels, so there is nothing to compare against.'))
  if (edgePixels / n > MAX_EDGE_SHARE) {
    throw new Error(
      t('With this polarity {p}% of the pixels count as edges. Switch the polarity to match your file.', { p: Math.round((100 * edgePixels) / n) }),
    )
  }
  const mask = new Uint8Array(n)
  for (let i = 0; i < n; i++) if (luma[i]! >= 128 === (resolved === 'lightEdges')) mask[i] = 255
  return { mask, polarity: resolved, edgePixels }
}

/** Reduces a mask so that a target pixel is an edge if any source pixel it covers is one. */
export function downscaleMask(mask: Uint8Array, w: number, h: number, tw: number, th: number): Uint8Array {
  if (w === tw && h === th) return mask
  const out = new Uint8Array(tw * th)
  for (let y = 0; y < h; y++) {
    const ty = Math.min(th - 1, Math.floor((y * th) / h))
    for (let x = 0; x < w; x++) {
      if (mask[y * w + x]) out[ty * tw + Math.min(tw - 1, Math.floor((x * tw) / w))] = 255
    }
  }
  return out
}

export function toLuma(rgba: Uint8ClampedArray): Uint8Array {
  const out = new Uint8Array(rgba.length / 4)
  for (let i = 0; i < out.length; i++) {
    const j = i * 4
    out[i] = Math.round(0.299 * rgba[j]! + 0.587 * rgba[j + 1]! + 0.114 * rgba[j + 2]!)
  }
  return out
}
