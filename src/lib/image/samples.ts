import { msg, t } from '../i18n'
import { type DecodedImage, decodeImage } from './load'
import { createTestChart } from './testChart'

export interface Sample {
  id: string
  name: string
  note: string
  hasTruth: boolean
}

export const SAMPLES: Sample[] = [
  { id: 'chart', name: msg('Test chart'), note: msg('Synthetic, with exact ground truth'), hasTruth: true },
  { id: 'camera', name: msg('Camera'), note: msg('Photograph, 512×512'), hasTruth: false },
  { id: 'barn', name: msg('Barn'), note: msg('Colour photograph, fine texture'), hasTruth: false },
  { id: 'coffee', name: msg('Coffee'), note: msg('Colour photograph, 600×400'), hasTruth: false },
  { id: 'cell', name: msg('Cell'), note: msg('Microscopy, soft edges'), hasTruth: false },
]

/** Served path of a photographic sample. */
export const samplePath = (id: string) => `${import.meta.env.BASE_URL}samples/${id}.${id === 'barn' ? 'jpg' : 'png'}`

export async function loadSample(id: string): Promise<{ image: DecodedImage; mask: Uint8Array | null }> {
  if (id === 'chart') {
    const c = createTestChart()
    return {
      image: { originalWidth: c.width, originalHeight: c.height, width: c.width, height: c.height, rgba: c.rgba },
      mask: c.mask,
    }
  }
  const res = await fetch(samplePath(id))
  if (!res.ok) throw new Error(t('This sample could not be downloaded. Check your connection and try again.'))
  return { image: await decodeImage(await res.blob()), mask: null }
}
