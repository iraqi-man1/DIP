import { X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { ALGO_META } from '@/lib/defaults'
import { describeNoise } from '@/lib/export/describe'
import { ms, pct } from '@/lib/format'
import { resultToImageData, type ResultView } from '@/lib/image/render'
import { type Algorithm, ALGORITHMS } from '@/lib/types'
import { useWorkspace } from '@/store/workspace'
import { AgreementView } from './AgreementView'
import { AlgoMark, BeforeAfter, useInputImage, viewOptions } from './ResultPanes'
import { Button, Segmented } from './ui/controls'
import { t } from '@/lib/i18n'
import { PixelCanvas, ViewerProvider, ViewSurface } from './viewer'

type Layout = 'all' | 'slider' | 'agreement'
const BAR = 68
const CHROME = 104
const GAP = 16

function useWindowSize() {
  const [size, set] = useState({ w: innerWidth, h: innerHeight })
  useEffect(() => {
    const on = () => set({ w: innerWidth, h: innerHeight })
    addEventListener('resize', on)
    return () => removeEventListener('resize', on)
  }, [])
  return size
}

/** Results only, as large as the screen allows, for showing to a room. */
export function Presentation({ initialView, onClose }: { initialView: ResultView; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const close = useRef(onClose)
  close.current = onClose
  const [view, setView] = useState(initialView)
  const [layout, setLayout] = useState<Layout>('all')
  const image = useWorkspace((s) => s.image)
  const noise = useWorkspace((s) => s.noise)
  const { w, h } = useWindowSize()

  useEffect(() => {
    ref.current?.showModal()
    // Fullscreen is an extra: if the browser refuses, the dialog still covers the page.
    let entered = false
    document.documentElement.requestFullscreen?.().then(() => { entered = true }, () => undefined)
    const onChange = () => { if (entered && !document.fullscreenElement) close.current() }
    document.addEventListener('fullscreenchange', onChange)
    return () => {
      document.removeEventListener('fullscreenchange', onChange)
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined)
    }
  }, [])

  if (!image) return null
  // Pick one, two or four columns, whichever gives the largest pictures.
  const ratio = image.width / image.height
  const fit = (cols: number) => {
    const rows = 4 / cols
    const byWidth = (w - 48 - (cols - 1) * GAP) / cols
    const byHeight = ((h - BAR - 24 - (rows - 1) * GAP) / rows - CHROME) * ratio
    return { cols, size: Math.min(byWidth, byHeight) }
  }
  let best = [4, 2].map(fit).sort((a, b) => b.size - a.size)[0]!
  if (best.size < 240) best = { cols: w < 560 ? 1 : 2, size: 320 } // small screens scroll instead

  return (
    <dialog ref={ref} aria-label={t('Presentation')} onClose={onClose} className="m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-ground text-ink">
      <ViewerProvider>
        <header className="flex min-h-17 flex-wrap items-center gap-x-5 gap-y-2 px-6 py-2">
          <h2 className="me-auto truncate text-2xl">{t(image.name)}{noise.type !== 'none' && <span className="ms-3 text-lg font-normal text-soft">{describeNoise(noise, t)}</span>}</h2>
          <Segmented hideLabel label={t('Layout')} value={layout} onChange={setLayout} options={[{ value: 'all', label: t('All results') }, { value: 'slider', label: t('Before / after') }, { value: 'agreement', label: t('Agreement') }]} />
          {layout !== 'agreement' && <Segmented hideLabel label={t('Result view')} value={view} onChange={setView} options={viewOptions()} />}
          <Button onClick={onClose}><X size={16} />{t('Exit')}</Button>
        </header>
        <div className="px-6 pb-6">
          {layout === 'all' ? (
            <div dir="ltr" className="grid min-h-[calc(100dvh-5.75rem)] content-center justify-center" style={{ gap: GAP, gridTemplateColumns: `repeat(${best.cols}, minmax(0, ${Math.floor(best.size)}px))` }}>
              <BigPane a={null} view={view} />
              {ALGORITHMS.map((a) => <BigPane key={a} a={a} view={view} />)}
            </div>
          ) : layout === 'slider' ? <BeforeAfter view={view} maxHeight="70vh" /> : <AgreementView maxHeight="80vh" />}
        </div>
      </ViewerProvider>
    </dialog>
  )
}

function BigPane({ a, view }: { a: Algorithm | null; view: ResultView }) {
  const { image, base, data, isNoisy } = useInputImage()
  const r = useWorkspace((s) => (a ? s.results[a] : undefined))
  const [picture, setPicture] = useState<ImageData | null>(null)
  useEffect(() => {
    if (!a) setPicture(data)
    else if (r && base) setPicture(resultToImageData(r, view, base))
  }, [a, r?.edges, view, base, data]) // eslint-disable-line
  if (!image) return null
  const title = a ? ALGO_META[a].name : isNoisy ? t('Input with noise') : t('Original')
  return (
    <figure>
      <figcaption className="flex h-11 items-center gap-2.5 text-xl font-semibold [font-stretch:112%]">{a && <AlgoMark a={a} />}{title}</figcaption>
      <div className="overflow-hidden rounded-md">
        <ViewSurface width={image.width} height={image.height} label={title}>{picture && <PixelCanvas image={picture} label={title} />}</ViewSurface>
      </div>
      <p className="flex h-14 flex-wrap items-center gap-x-5 overflow-hidden text-lg text-soft">
        {r ? <><span dir="ltr">{ms(r.timing.median)} ms</span><span>{t('{p} edges', { p: pct(r.density, 1) })}</span>{r.accuracy && <span className="text-ink">F1 {r.accuracy.f1.toFixed(3)}</span>}</> : <span dir="ltr">{image.width}×{image.height}</span>}
      </p>
    </figure>
  )
}
