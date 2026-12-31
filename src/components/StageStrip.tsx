import { useEffect, useMemo, useState } from 'react'
import { getTeachingClient } from '@/lib/cv/client'
import { DEFAULT_SETTINGS } from '@/lib/defaults'
import { grayToImageData } from '@/lib/image/render'
import { loadSample } from '@/lib/image/samples'
import type { Algorithm, StagesResponse } from '@/lib/types'
import { Notice, Spinner } from './ui/controls'
import { t } from '@/lib/i18n'
import { PixelCanvas } from './viewer'

let prepared: Promise<void> | null = null

/** Loads the demonstration photograph into the teaching worker once per session. */
function prepare(): Promise<void> {
  prepared ??= loadSample('camera').then(({ image }) => getTeachingClient().setImage({ image })).catch((e) => {
    prepared = null
    throw e
  })
  return prepared
}

/** Every intermediate image of a detector, computed live rather than stored as pictures. */
export function StageStrip({ algorithm }: { algorithm: Algorithm }) {
  const [data, setData] = useState<StagesResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  // Opens on the result; earlier steps show how it came about.
  const [chosen, setSelected] = useState<number | null>(null)

  useEffect(() => {
    let live = true
    prepare().then(() => getTeachingClient().stages({ algorithm, settings: DEFAULT_SETTINGS })).then(
      (r) => live && setData(r),
      (e: unknown) => live && setError(e instanceof Error ? e.message : String(e)),
    )
    return () => { live = false }
  }, [algorithm])

  const selected = chosen ?? (data ? data.stages.length - 1 : 0)
  const images = useMemo(() => data?.stages.map((s) => grayToImageData(s.data, data.width, data.height)), [data])
  if (error) return <Notice kind="error">{t('The demonstration could not run. {error}', { error: t(error) })}</Notice>
  if (!data || !images) return <div className="grid h-80 place-items-center rounded-lg border border-line bg-panel"><Spinner label={t('Running each step on a photograph')} /></div>
  const stage = data.stages[selected]!

  return (
    <div className="grid overflow-hidden rounded-lg border border-line bg-panel md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="aspect-square bg-black"><PixelCanvas image={images[selected]!} label={t(stage.title)} /></div>
      <ol className="flex flex-col divide-y divide-line">
        {data.stages.map((s, i) => (
          <li key={s.key} className="flex flex-1">
            <button aria-pressed={i === selected} onClick={() => setSelected(i)} className={`flex w-full items-center gap-3 px-3 py-2 text-start transition-colors ${i === selected ? 'bg-accent-deep' : 'hover:bg-raised'}`}>
              <span className="size-12 shrink-0 overflow-hidden rounded-xs bg-black lg:size-14"><PixelCanvas image={images[i]!} label="" /></span>
              <span><span className="block font-medium">{i + 1}. {t(s.title)}</span><span className="block text-sm text-soft">{t(s.caption, s.values)}</span></span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}
