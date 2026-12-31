import { type DecodedImage, decodeImage } from './load'
import { createTestChart } from './testChart'

export interface Sample {
  id: string
  name: string
  note: string
  hasTruth: boolean
}

export const SAMPLES: Sample[] = [
  { id: 'chart', name: 'Test chart', note: 'Synthetic, with exact ground truth', hasTruth: true },
  { id: 'camera', name: 'Camera', note: 'Photograph, 512×512', hasTruth: false },
  { id: 'barn', name: 'Barn', note: 'Colour photograph, fine texture', hasTruth: false },
  { id: 'coffee', name: 'Coffee', note: 'Colour photograph, 600×400', hasTruth: false },
  { id: 'cell', name: 'Cell', note: 'Microscopy, soft edges', hasTruth: false },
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
  if (!res.ok) throw new Error('This sample could not be downloaded. Check your connection and try again.')
  return { image: await decodeImage(await res.blob()), mask: null }
}
