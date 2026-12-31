import { Download, Minus, MoveHorizontal, Plus } from 'lucide-react'
import { type ReactNode, useMemo, useState } from 'react'
import { ALGO_META } from '@/lib/defaults'
import { downloadResult } from '@/lib/export/download'
import { int, ms, pct } from '@/lib/format'
import { resultToImageData, type ResultView, rgbaToImageData } from '@/lib/image/render'
import { type Algorithm, ALGORITHMS } from '@/lib/types'
import { useWorkspace } from '@/store/workspace'
import { Button, Segmented, Spinner, useAction } from './ui/controls'
import { t } from '@/lib/i18n'
import { PixelCanvas, useViewer, ViewSurface } from './viewer'

export const viewOptions = (): { value: ResultView; label: string }[] => [
  { value: 'edges', label: t('Edge map') },
  { value: 'magnitude', label: t('Gradient') },
  { value: 'overlay', label: t('Overlay') },
]

export function AlgoMark({ a }: { a: Algorithm }) {
  return <span aria-hidden="true" className="inline-block size-2.5 rounded-xs" style={{ background: ALGO_META[a].color }} />
}

function Pane({ title, readout, children, footer, action }: { title: ReactNode; readout: string; children: ReactNode; footer: ReactNode; action?: ReactNode }) {
  return (
    <figure className="min-w-0 overflow-hidden rounded-lg border border-line bg-panel">
      <figcaption className="flex h-9 items-center gap-2 ps-3 pe-1">
        <span className="flex items-center gap-2 font-medium">{title}</span>
        <span className="ms-auto truncate font-mono text-xs text-soft">{readout}</span>
        {action}
      </figcaption>
      {children}
      <div className="flex min-h-7 flex-wrap items-center gap-x-4 gap-y-1 px-3 py-1 font-mono text-xs text-soft">{footer}</div>
    </figure>
  )
}

/** The input the detectors saw, including any noise. */
export function useInputImage() {
  const image = useWorkspace((s) => s.image)
  const noisy = useWorkspace((s) => s.noisy)
  const base = noisy ?? image?.rgba ?? null
  const data = useMemo(() => (image && base ? rgbaToImageData(base, image.width, image.height) : null), [image, base])
  return { image, base, data, isNoisy: noisy !== null }
}

export function OriginalPane() {
  const { image, base, data, isNoisy } = useInputImage()
  const { cursor } = useViewer()
  if (!image || !base || !data) return null
  const j = cursor ? (cursor.y * image.width + cursor.x) * 4 : -1
  const gray = j >= 0 && j < base.length ? Math.round(0.299 * base[j]! + 0.587 * base[j + 1]! + 0.114 * base[j + 2]!) : null
  return (
    <Pane title={isNoisy ? t('Input with noise') : t('Original')} readout={cursor && gray !== null ? `${cursor.x}, ${cursor.y}  ${t('grey')} ${gray}` : ''}
      footer={<span><bdi dir="ltr">{image.width}×{image.height}</bdi>{image.width !== image.originalWidth && t(', reduced from {size}', { size: `${image.originalWidth}×${image.originalHeight}` })}</span>}>
      <ViewSurface width={image.width} height={image.height} label={isNoisy ? t('Input with noise') : t('Original image')}>
        <PixelCanvas image={data} label={t(image.name)} />
      </ViewSurface>
    </Pane>
  )
}

export function ResultPane({ a, view }: { a: Algorithm; view: ResultView }) {
  const r = useWorkspace((s) => s.results[a])
  const image = useWorkspace((s) => s.image)
  const { base } = useInputImage()
  const { cursor } = useViewer()
  const action = useAction()
  // Keyed on the pixels, because timing updates replace the result object without changing them.
  const data = useMemo(() => (r && base ? resultToImageData(r, view, base) : null), [r?.edges, view, base]) // eslint-disable-line
  if (!image) return null
  const { name } = ALGO_META[a]
  const i = r && cursor ? cursor.y * r.width + cursor.x : -1
  const readout = r && i >= 0 && i < r.edges.length ? `|∇| ${r.magnitude[i]}  ${r.edges[i] ? t('edge') : t('no edge')}` : ''
  return (
    <Pane title={<><AlgoMark a={a} />{name}</>} readout={action.error ?? readout}
      action={
        <button aria-label={t('Download {name} result', { name })} title={t('Download {name} result', { name })} disabled={!r || action.busy !== null}
          className="rounded p-2 text-soft hover:bg-raised hover:text-ink disabled:opacity-40"
          onClick={() => void action.run(a, () => downloadResult(useWorkspace.getState(), a, view))}>
          <Download size={16} />
        </button>
      }
      footer={r ? <><span dir="ltr">{ms(r.timing.median)} ms</span><span dir="ltr">{int(r.edgePixels)} px</span><span>{pct(r.density)}</span></> : <span>{t('Waiting')}</span>}>
      <ViewSurface width={image.width} height={image.height} label={t('{name} result', { name })}>
        {data ? <PixelCanvas image={data} label={t('{name} result', { name })} /> : <div className="grid h-full place-items-center"><Spinner label={t('Detecting')} /></div>}
      </ViewSurface>
    </Pane>
  )
}

export function ViewerToolbar({ view, onView, children, tools, hideView }: {
  view: ResultView
  onView: (v: ResultView) => void
  children?: ReactNode
  /** Extra controls after the zoom buttons. */
  tools?: ReactNode
  hideView?: boolean
}) {
  const v = useViewer()
  return (
    <div className="mb-3 flex flex-wrap items-center gap-3">
      {children}
      {!hideView && <Segmented hideLabel label={t('Result view')} options={viewOptions()} value={view} onChange={onView} />}
      <div className="ms-auto flex flex-wrap items-center justify-end gap-1">
        <Button variant="ghost" aria-label={t('Zoom out')} onClick={() => v.zoomAt(1 / 1.5)} disabled={v.view.scale <= 1}><Minus size={16} /></Button>
        <span className="w-14 text-center font-mono text-xs text-soft">{Math.round(v.view.scale * 100)}%</span>
        <Button variant="ghost" aria-label={t('Zoom in')} onClick={() => v.zoomAt(1.5)}><Plus size={16} /></Button>
        <Button variant="ghost" onClick={v.fit} disabled={v.view.scale === 1}>{t('Fit')}</Button>
        {tools}
      </div>
    </div>
  )
}

/** Height used by everything around the two rows of pictures: page header, toolbar and pane captions. */
const GRID_CHROME = '156px + 2 * 68px'

/** Two by two, narrowed on desktop so that all four pictures fit on the screen at once. */
export function SideBySide({ view }: { view: ResultView }) {
  const image = useWorkspace((s) => s.image)
  if (!image) return null
  const fit = `max(480px, calc((100dvh - (${GRID_CHROME})) * ${image.width / image.height} + 12px))`
  return (
    <div dir="ltr" className="mx-auto grid gap-3 sm:grid-cols-2 lg:max-w-(--fit)" style={{ '--fit': fit } as React.CSSProperties}>
      <OriginalPane />
      {ALGORITHMS.map((a) => <ResultPane key={a} a={a} view={view} />)}
    </div>
  )
}

/** The original and the three results in one row, for wide screens. */
export function OneRow({ view }: { view: ResultView }) {
  return (
    <div dir="ltr" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <OriginalPane />
      {ALGORITHMS.map((a) => <ResultPane key={a} a={a} view={view} />)}
    </div>
  )
}

type Source = 'original' | Algorithm

export function BeforeAfter({ view, maxHeight = '66vh' }: { view: ResultView; maxHeight?: string }) {
  const [split, setSplit] = useState(0.5)
  const [left, setLeft] = useState<Source>('original')
  const [right, setRight] = useState<Source>('canny')
  const { image, base, data: original } = useInputImage()
  const results = useWorkspace((s) => s.results)
  const { view: v } = useViewer()
  const of = (s: Source) => (s === 'original' ? original : results[s] && base ? resultToImageData(results[s], view, base) : null)
  const leftImg = useMemo(() => of(left), [left, original, results, view]) // eslint-disable-line
  const rightImg = useMemo(() => of(right), [right, original, results, view]) // eslint-disable-line
  if (!image) return null
  const options = [{ value: 'original' as Source, label: t('Original') }, ...ALGORITHMS.map((a) => ({ value: a as Source, label: ALGO_META[a].name }))]
  // The divider stays put on screen while the image underneath zooms.
  const clip = ((split + v.ox) / v.scale) * 100
  return (
    <div dir="ltr" className="overflow-hidden rounded-lg border border-line bg-panel">
      <div className="flex flex-wrap justify-between gap-3 p-3">
        <Segmented label={t('Left')} options={options} value={left} onChange={setLeft} />
        <Segmented label={t('Right')} options={options} value={right} onChange={setRight} />
      </div>
      <div className="relative mx-auto" style={{ maxWidth: `calc(${maxHeight} * ${image.width / image.height})` }}>
        <ViewSurface width={image.width} height={image.height} label={t('Before and after comparison')} onDragHandle={(f) => setSplit(Math.min(1, Math.max(0, f)))}>
          <div className="absolute inset-0">{rightImg && <PixelCanvas image={rightImg} label={t('Right')} />}</div>
          <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - clip}% 0 0)` }}>{leftImg && <PixelCanvas image={leftImg} label={t('Left')} />}</div>
        </ViewSurface>
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 bg-accent" style={{ left: `calc(${split * 100}% - 1px)` }}>
          <div className="absolute top-1/2 left-1/2 grid size-9 -translate-1/2 place-items-center rounded-full bg-accent text-ground"><MoveHorizontal size={18} /></div>
        </div>
      </div>
      <div className="p-3">
        <label className="flex items-center gap-3 text-sm text-soft">
          {t('Divider')}
          <input type="range" className="range" min={0} max={100} value={Math.round(split * 100)} onChange={(e) => setSplit(Number(e.target.value) / 100)} style={{ '--fill': `${split * 100}%` } as React.CSSProperties} />
        </label>
      </div>
    </div>
  )
}
