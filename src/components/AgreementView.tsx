import { useMemo } from 'react'
import { AGREEMENT, agreement } from '@/lib/cv/agreement'
import { ALGO_META } from '@/lib/defaults'
import { int, pct } from '@/lib/format'
import { ALGORITHMS } from '@/lib/types'
import { useWorkspace } from '@/store/workspace'
import { Spinner } from './ui/controls'
import { t } from '@/lib/i18n'
import { PixelCanvas, ViewSurface } from './viewer'

const COLORS: [number, number, number][] = [[0, 0, 0], ...ALGORITHMS.map((a) => ALGO_META[a].rgb), [120, 132, 145], [255, 255, 255]]

/** One picture showing which edges the detectors share and which only one of them found. */
export function AgreementView({ maxHeight = '72vh' }: { maxHeight?: string }) {
  const image = useWorkspace((s) => s.image)
  const sobel = useWorkspace((s) => s.results.sobel?.edges)
  const prewitt = useWorkspace((s) => s.results.prewitt?.edges)
  const canny = useWorkspace((s) => s.results.canny?.edges)
  const model = useMemo(() => {
    if (!image || !sobel || !prewitt || !canny) return null
    const { width, height } = image
    if (sobel.length !== width * height) return null
    const a = agreement({ sobel, prewitt, canny }, width, height)
    const picture = new ImageData(width, height)
    for (let i = 0, j = 0; i < a.classes.length; i++, j += 4) {
      const c = COLORS[a.classes[i]!]!
      picture.data[j] = c[0]
      picture.data[j + 1] = c[1]
      picture.data[j + 2] = c[2]
      picture.data[j + 3] = 255
    }
    return { ...a, picture }
  }, [image, sobel, prewitt, canny])
  if (!image) return null
  if (!model) return <div className="grid h-80 place-items-center"><Spinner label={t('Comparing edge maps')} /></div>

  const rows = [
    { c: AGREEMENT.all, label: t('Found by all three') },
    { c: AGREEMENT.two, label: t('Found by two') },
    ...ALGORITHMS.map((a) => ({ c: AGREEMENT[a], label: t('Only {name}', { name: ALGO_META[a].name }) })),
  ]
  return (
    <div className="grid overflow-hidden rounded-lg border border-line bg-panel xl:grid-cols-[minmax(0,1fr)_260px]">
      <div className="bg-black">
        <div className="mx-auto" style={{ maxWidth: `calc(${maxHeight} * ${image.width / image.height})` }}>
          <ViewSurface width={image.width} height={image.height} label={t('Agreement map')}>
            <PixelCanvas image={model.picture} label={t('Agreement map')} />
          </ViewSurface>
        </div>
      </div>
      <div className="p-4">
        <h2 className="text-base">{t('Who found which edge')}</h2>
        <ul className="mt-3 space-y-2.5 text-sm">
          {rows.map(({ c, label }) => (
            <li key={c} className="flex items-center gap-2.5">
              <span aria-hidden="true" className="size-3.5 shrink-0 rounded-xs border border-dim" style={{ background: `rgb(${COLORS[c]!.join(' ')})` }} />
              <span className="flex-1">{label}</span>
              <span className="font-mono text-[13px]" title={t('{n} pixels', { n: int(model.counts[c]!) })}>{model.total ? pct((100 * model.counts[c]!) / model.total, 1) : '–'}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-dim">{t('Share of the {n} pixels marked by any detector. Edges one pixel apart count as the same edge.', { n: int(model.total) })}</p>
      </div>
    </div>
  )
}
