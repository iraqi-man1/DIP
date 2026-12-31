import type { WorkspaceState } from '@/store/workspace'
import { resultToImageData, type ResultView, rgbaToImageData, toPng } from '../image/render'
import { type Algorithm, ALGORITHMS } from '../types'
import { buildCsv } from './csv'

export function saveBlob(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export const baseName = (name: string) => name.replace(/\.[^.]+$/, '').replace(/[^\w-]+/g, '_') || 'image'

export async function downloadResult(s: WorkspaceState, a: Algorithm, view: ResultView): Promise<void> {
  const r = s.results[a]
  if (!r || !s.image) return
  const png = await toPng(resultToImageData(r, view, s.noisy ?? s.image.rgba))
  saveBlob(png, `${baseName(s.image.name)}_${a}_${view}.png`)
}

export function downloadCsv(s: WorkspaceState): void {
  if (!s.image) return
  // The byte order mark lets Excel recognise UTF-8.
  saveBlob(new Blob(['\ufeff', buildCsv(s)], { type: 'text/csv;charset=utf-8' }), `${baseName(s.image.name)}_results.csv`)
}

/** Zip with the input, every edge map and magnitude image, the CSV and the settings. */
export async function downloadAll(s: WorkspaceState): Promise<void> {
  const { image } = s
  if (!image) return
  const { zipSync, strToU8 } = await import('fflate')
  const base = s.noisy ?? image.rgba
  const files: Record<string, Uint8Array> = {}
  const png = async (name: string, img: ImageData) => {
    files[name] = new Uint8Array(await (await toPng(img)).arrayBuffer())
  }
  await png('input.png', rgbaToImageData(image.rgba, image.width, image.height))
  if (s.noisy) await png('input_with_noise.png', rgbaToImageData(s.noisy, image.width, image.height))
  for (const a of ALGORITHMS) {
    const r = s.results[a]
    if (!r) continue
    await png(`${a}_edges.png`, resultToImageData(r, 'edges', base))
    await png(`${a}_magnitude.png`, resultToImageData(r, 'magnitude', base))
  }
  files['results.csv'] = strToU8(buildCsv(s))
  files['settings.json'] = strToU8(JSON.stringify({ image: image.name, settings: s.settings, noise: s.noise, tolerancePx: s.tolerance }, null, 2))
  saveBlob(new Blob([zipSync(files, { level: 0 }) as Uint8Array<ArrayBuffer>], { type: 'application/zip' }), `${baseName(image.name)}_edgelab.zip`)
}
