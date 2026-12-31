import { ImageUp } from 'lucide-react'
import { type DragEvent, useMemo, useRef, useState } from 'react'
import { rgbaToImageData } from '@/lib/image/render'
import { SAMPLES, samplePath } from '@/lib/image/samples'
import { useWorkspace } from '@/store/workspace'
import { createTestChart } from '@/lib/image/testChart'
import { Spinner } from './ui/controls'
import { t } from '@/lib/i18n'
import { PixelCanvas } from './viewer'

const ACCEPT = 'image/png,image/jpeg,.png,.jpg,.jpeg'

/** Drop target behaviour shared by the empty state and the studio canvas. */
export function useImageDrop() {
  const loadFile = useWorkspace((s) => s.loadFile)
  const [over, setOver] = useState(false)
  return {
    over,
    handlers: {
      onDragOver: (e: DragEvent) => {
        if (!e.dataTransfer.types.includes('Files')) return
        e.preventDefault()
        setOver(true)
      },
      onDragLeave: (e: DragEvent) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false)
      },
      onDrop: (e: DragEvent) => {
        e.preventDefault()
        setOver(false)
        const file = e.dataTransfer.files[0]
        if (file) void loadFile(file)
      },
    },
  }
}

export function FileButton({ label, onFile, className }: { label: string; onFile: (f: File) => void; className?: string }) {
  const ref = useRef<HTMLInputElement>(null)
  return (
    <>
      <button type="button" onClick={() => ref.current?.click()} className={className ?? 'inline-flex min-h-9 items-center justify-center gap-2 rounded-md border border-line bg-raised px-3 py-1.5 text-sm font-medium transition-colors hover:border-dim'}>
        <ImageUp size={16} aria-hidden="true" />{label}
      </button>
      <input ref={ref} type="file" accept={ACCEPT} className="hidden" aria-label={label}
        onChange={(e) => {
          const f = e.target.files?.[0]
          e.target.value = '' // lets the same file be chosen again
          if (f) onFile(f)
        }} />
    </>
  )
}

export function SampleButtons() {
  const loadSample = useWorkspace((s) => s.loadSample)
  const current = useWorkspace((s) => s.image?.id)
  return (
    <div className="grid grid-cols-5 gap-2">
      {SAMPLES.map((s) => {
        const on = current === `sample:${s.id}`
        return (
          <button key={s.id} type="button" title={t(s.note)} onClick={() => void loadSample(s.id)} aria-pressed={on} className="group min-w-0 text-start">
            <span className={`block aspect-square overflow-hidden rounded bg-black outline-offset-1 transition-colors ${on ? 'outline-2 outline-accent' : 'outline-1 outline-line group-hover:outline-dim'}`}><SampleThumb id={s.id} /></span>
            <span className={`mt-1 block text-xs leading-snug ${on ? 'text-ink' : 'text-soft'}`}>{t(s.name)}</span>
          </button>
        )
      })}
    </div>
  )
}

function SampleThumb({ id }: { id: string }) {
  const chart = useMemo(() => {
    if (id !== 'chart') return null
    const c = createTestChart()
    return rgbaToImageData(c.rgba, c.width, c.height)
  }, [id])
  return chart
    ? <PixelCanvas image={chart} label="" className="object-cover" />
    : <img src={samplePath(id)} alt="" className="size-full object-cover transition-transform duration-200 ease-out group-hover:scale-105" />
}

/** Shown on every workspace page until an image is loaded. */
export function ImageIntake({ heading = t('Drop an image here') }: { heading?: string }) {
  const { loadFile, loadSample, loadingImage } = useWorkspace()
  const { over, handlers } = useImageDrop()
  return (
    <div {...handlers} className={`grid min-h-[380px] place-items-center rounded-lg border border-dashed p-6 transition-colors ${over ? 'border-accent bg-accent-deep' : 'border-dim/60 bg-panel'}`}>
      {loadingImage ? <Spinner label={t('Opening image')} /> : (
        <div className="w-full max-w-3xl text-center">
          <h2 className="text-xl">{over ? t('Drop to open') : heading}</h2>
          <p className="mt-2 text-sm text-soft">{t('PNG or JPEG, up to 30 MB')}</p>
          <FileButton label={t('Choose image')} onFile={(f) => void loadFile(f)} className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-md bg-accent px-4 font-medium text-ground transition-colors hover:bg-accent-strong" />
          <p className="mt-8 text-sm text-soft">{t('Or start with a sample')}</p>
          <div className="mt-3 grid grid-cols-2 gap-3 text-start sm:grid-cols-5">
            {SAMPLES.map((s) => (
              <button key={s.id} type="button" onClick={() => void loadSample(s.id)} className="group flex flex-col overflow-hidden rounded-md border border-line bg-raised text-start transition-colors hover:border-accent">
                <span className="block aspect-[4/3] w-full overflow-hidden bg-black"><SampleThumb id={s.id} /></span>
                <span className="block px-3 py-2"><span className="block text-sm font-medium">{t(s.name)}</span><span className="block text-xs text-soft">{t(s.note)}</span></span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
