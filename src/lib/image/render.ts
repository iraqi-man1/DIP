import { t } from '../i18n'
import { ALGO_META } from '../defaults'
import type { DetectionResult } from '../types'

export type ResultView = 'edges' | 'magnitude' | 'overlay'

export function grayToImageData(data: Uint8Array, width: number, height: number): ImageData {
  const img = new ImageData(width, height)
  for (let i = 0, j = 0; i < data.length; i++, j += 4) {
    img.data[j] = img.data[j + 1] = img.data[j + 2] = data[i]!
    img.data[j + 3] = 255
  }
  return img
}

export function rgbaToImageData(rgba: Uint8ClampedArray, width: number, height: number): ImageData {
  return new ImageData(new Uint8ClampedArray(rgba), width, height)
}

/** Writes pixel `i` of a result, drawn in the given view, to `out` at byte `j`. */
function writePixel(r: DetectionResult, view: ResultView, base: Uint8ClampedArray, i: number, out: Uint8ClampedArray, j: number): void {
  if (view === 'overlay' && r.edges[i]) {
    const c = ALGO_META[r.algorithm].rgb
    out[j] = c[0] + 50
    out[j + 1] = c[1] + 50
    out[j + 2] = c[2] + 50
  } else {
    const k = i * 4
    out[j] = out[j + 1] = out[j + 2] =
      view === 'edges' ? r.edges[i]! : view === 'magnitude' ? r.magnitude[i]! : 0.35 * (0.299 * base[k]! + 0.587 * base[k + 1]! + 0.114 * base[k + 2]!)
  }
  out[j + 3] = 255
}

/** `base` is the RGBA image the detector saw, used behind the overlay view. */
export function resultToImageData(r: DetectionResult, view: ResultView, base: Uint8ClampedArray): ImageData {
  const img = new ImageData(r.width, r.height)
  for (let i = 0; i < r.edges.length; i++) writePixel(r, view, base, i, img.data, i * 4)
  return img
}

/** Copies a `span`-sized square centred on (cx, cy). Pixels outside the image stay transparent. */
function crop(width: number, height: number, cx: number, cy: number, span: number, write: (i: number, out: Uint8ClampedArray, j: number) => void): ImageData {
  const img = new ImageData(span, span)
  const half = (span - 1) / 2
  for (let v = 0; v < span; v++) {
    for (let u = 0; u < span; u++) {
      const x = cx - half + u
      const y = cy - half + v
      if (x >= 0 && y >= 0 && x < width && y < height) write(y * width + x, img.data, (v * span + u) * 4)
    }
  }
  return img
}

export function cropResult(r: DetectionResult, view: ResultView, base: Uint8ClampedArray, cx: number, cy: number, span: number): ImageData {
  return crop(r.width, r.height, cx, cy, span, (i, out, j) => writePixel(r, view, base, i, out, j))
}

export function cropBase(base: Uint8ClampedArray, width: number, height: number, cx: number, cy: number, span: number): ImageData {
  return crop(width, height, cx, cy, span, (i, out, j) => out.set(base.subarray(i * 4, i * 4 + 4), j))
}

export function toCanvas(img: ImageData, maxSide = Infinity): HTMLCanvasElement {
  const full = document.createElement('canvas')
  full.width = img.width
  full.height = img.height
  full.getContext('2d')!.putImageData(img, 0, 0)
  const k = Math.min(1, maxSide / Math.max(img.width, img.height))
  if (k === 1) return full
  const small = document.createElement('canvas')
  small.width = Math.max(1, Math.round(img.width * k))
  small.height = Math.max(1, Math.round(img.height * k))
  const ctx = small.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(full, 0, 0, small.width, small.height)
  return small
}

export function toPng(img: ImageData): Promise<Blob> {
  return new Promise((resolve, reject) =>
    toCanvas(img).toBlob((b) => (b ? resolve(b) : reject(new Error(t('The browser could not encode this image.')))), 'image/png'),
  )
}
