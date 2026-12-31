import { t } from '@/lib/i18n'
import { useMemo } from 'react'
import { ALGO_META } from '@/lib/defaults'
import { cropBase, cropResult, type ResultView } from '@/lib/image/render'
import { ALGORITHMS } from '@/lib/types'
import { useWorkspace } from '@/store/workspace'
import { AlgoMark, useInputImage } from './ResultPanes'
import { PixelCanvas, useViewer } from './viewer'

/** Odd, so that one pixel sits exactly in the centre. */
const SPAN = 21
const GAP = 24

/** Magnifies the same few pixels of the input and all three results beside the pointer. */
export function Lens({ view }: { view: ResultView }) {
  const { cursor } = useViewer()
  const { image, base, isNoisy } = useInputImage()
  const results = useWorkspace((s) => s.results)
  const tiles = useMemo(() => {
    if (!cursor || !image || !base) return null
    const { x, y } = cursor
    return [
      { key: 'input', name: isNoisy ? t('Noisy input') : t('Original'), mark: null, img: cropBase(base, image.width, image.height, x, y, SPAN) },
      ...ALGORITHMS.flatMap((a) => {
        const r = results[a]
        return r ? [{ key: a as string, name: ALGO_META[a].name, mark: a, img: cropResult(r, view, base, x, y, SPAN) }] : []
      }),
    ]
  }, [cursor, image, base, isNoisy, results, view])
  if (!cursor || !tiles) return null

  const wide = innerWidth >= 720
  const tile = Math.min(132, (innerWidth - 56) / (wide ? 4 : 2))
  const w = (wide ? 4 : 2) * (tile + 8) + 8
  const h = (wide ? 1 : 2) * (tile + 32) + 8
  const left = Math.max(8, Math.min(innerWidth - w - 8, cursor.clientX - w / 2))
  const top = cursor.clientY - h - GAP > 8 ? cursor.clientY - h - GAP : cursor.clientY + GAP

  return (
    <div dir="ltr" aria-hidden="true" data-lens className="pointer-events-none fixed z-50 grid gap-2 rounded-lg border border-line bg-panel p-2 shadow-[0_12px_32px_rgb(0_0_0/0.35)]"
      style={{ left, top, gridTemplateColumns: `repeat(${wide ? 4 : 2}, ${tile}px)` }}>
      {tiles.map((item) => (
        <div key={item.key}>
          <p className="mb-1 flex items-center gap-1.5 text-xs font-medium">{item.mark && <AlgoMark a={item.mark} />}{item.name}</p>
          <div className="relative bg-black" style={{ width: tile, height: tile }}>
            <PixelCanvas image={item.img} label="" className="[image-rendering:pixelated]" />
            <span className="absolute border border-accent" style={{ left: `${(100 * (SPAN - 1)) / 2 / SPAN}%`, top: `${(100 * (SPAN - 1)) / 2 / SPAN}%`, width: `${100 / SPAN}%`, height: `${100 / SPAN}%` }} />
          </div>
        </div>
      ))}
    </div>
  )
}
