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

/** `base` is the RGBA image the detector saw, used behind the overlay view. */
export function resultToImageData(r: DetectionResult, view: ResultView, base: Uint8ClampedArray): ImageData {
  if (view !== 'overlay') return grayToImageData(view === 'edges' ? r.edges : r.magnitude, r.width, r.height)
  const img = new ImageData(r.width, r.height)
  const [cr, cg, cb] = ALGO_META[r.algorithm].rgb
  for (let i = 0, j = 0; i < r.edges.length; i++, j += 4) {
    if (r.edges[i]) {
      img.data[j] = Math.min(255, cr + 50)
      img.data[j + 1] = Math.min(255, cg + 50)
      img.data[j + 2] = Math.min(255, cb + 50)
    } else {
      const v = 0.35 * (0.299 * base[j]! + 0.587 * base[j + 1]! + 0.114 * base[j + 2]!)
      img.data[j] = img.data[j + 1] = img.data[j + 2] = v
    }
    img.data[j + 3] = 255
  }
  return img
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
    toCanvas(img).toBlob((b) => (b ? resolve(b) : reject(new Error('The browser could not encode this image.'))), 'image/png'),
  )
}
