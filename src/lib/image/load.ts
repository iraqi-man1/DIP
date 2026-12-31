import { t } from '../i18n'
import { MAX_SIDE } from '../defaults'

const MAX_BYTES = 30 * 1024 * 1024
const MAX_PIXELS = 60_000_000
const MIN_SIDE = 16

export interface DecodedImage {
  /** Size of the file itself. */
  originalWidth: number
  originalHeight: number
  /** Size of the pixels below, after any reduction. */
  width: number
  height: number
  rgba: Uint8ClampedArray
}

/** Identifies PNG and JPEG by signature; file names and MIME types can be wrong. */
export function sniffImageType(head: Uint8Array): 'png' | 'jpeg' | null {
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
  if (png.every((b, i) => head[i] === b)) return 'png'
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return 'jpeg'
  return null
}

export async function decodeImage(file: Blob, maxSide: number = MAX_SIDE): Promise<DecodedImage> {
  if (file.size === 0) throw new Error(t('This file is empty.'))
  if (file.size > MAX_BYTES) {
    throw new Error(t('This file is {size} MB. The limit is {max} MB.', { size: (file.size / 1048576).toFixed(0), max: MAX_BYTES / 1048576 }))
  }
  if (!sniffImageType(new Uint8Array(await file.slice(0, 16).arrayBuffer()))) {
    throw new Error(t('This file is not a PNG or JPEG image. Convert it to one of those formats and try again.'))
  }
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error(t('This image could not be decoded. The file may be damaged.'))
  }
  try {
    const { width: ow, height: oh } = bitmap
    if (Math.min(ow, oh) < MIN_SIDE) throw new Error(t('This image is {size}. Each side must be at least {min} pixels.', { size: `${ow}×${oh}`, min: MIN_SIDE }))
    if (ow * oh > MAX_PIXELS) throw new Error(t('This image has {n} megapixels. The limit is {max}.', { n: Math.round((ow * oh) / 1e6), max: MAX_PIXELS / 1e6 }))
    const k = Math.min(1, maxSide / Math.max(ow, oh))
    const width = Math.max(MIN_SIDE, Math.round(ow * k))
    const height = Math.max(MIN_SIDE, Math.round(oh * k))
    const canvas = new OffscreenCanvas(width, height)
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) throw new Error(t('This browser could not create a drawing surface.'))
    // Transparent areas are flattened onto white.
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, width, height)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(bitmap, 0, 0, width, height)
    return { originalWidth: ow, originalHeight: oh, width, height, rgba: ctx.getImageData(0, 0, width, height).data }
  } finally {
    bitmap.close()
  }
}
