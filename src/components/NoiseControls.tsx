import { Dices } from 'lucide-react'
import { useMemo } from 'react'
import { addNoise } from '@/lib/cv/noise'
import { cropBase } from '@/lib/image/render'
import type { NoiseSettings } from '@/lib/types'
import { useWorkspace } from '@/store/workspace'
import { Button, Segmented, Slider } from './ui/controls'
import { t } from '@/lib/i18n'
import { PixelCanvas } from './viewer'

export function NoiseControls() {
  const noise = useWorkspace((s) => s.noise)
  const setNoise = useWorkspace((s) => s.setNoise)
  return (
    <div className="space-y-3.5">
      <Segmented label={t('Noise type')} value={noise.type} onChange={(type) => setNoise({ type })}
        options={[{ value: 'none', label: t('None') }, { value: 'gaussian', label: t('Gaussian') }, { value: 'saltPepper', label: t('Salt and pepper') }]} />
      {noise.type === 'gaussian' && <Slider label={t('Standard deviation')} min={1} max={100} value={noise.sigma} onChange={(sigma) => setNoise({ sigma })} hint={t('Grey levels')} />}
      {noise.type === 'saltPepper' && <Slider label={t('Corrupted pixels')} min={0.5} max={50} step={0.5} unit="%" value={Number((noise.density * 100).toFixed(1))} onChange={(v) => setNoise({ density: v / 100 })} hint={t('Half black, half white')} />}
      {noise.type !== 'none' && (
        <div className="flex items-center justify-between text-sm text-soft">
          <span>{t('Pattern seed')}{' '}<span className="font-mono text-ink">{noise.seed}</span></span>
          <Button variant="ghost" onClick={() => setNoise({ seed: noise.seed + 1 })}><Dices size={15} />{t('New pattern')}</Button>
        </div>
      )}
    </div>
  )
}

const PRESETS: { label: string; patch: Partial<NoiseSettings> }[] = [
  { label: 'σ 10', patch: { type: 'gaussian', sigma: 10 } },
  { label: 'σ 20', patch: { type: 'gaussian', sigma: 20 } },
  { label: 'σ 40', patch: { type: 'gaussian', sigma: 40 } },
  { label: '2%', patch: { type: 'saltPepper', density: 0.02 } },
  { label: '5%', patch: { type: 'saltPepper', density: 0.05 } },
  { label: '15%', patch: { type: 'saltPepper', density: 0.15 } },
]

/** Common noise levels, each previewed on the middle of the current image. */
export function NoisePresets() {
  const image = useWorkspace((s) => s.image)
  const noise = useWorkspace((s) => s.noise)
  const setNoise = useWorkspace((s) => s.setNoise)
  const previews = useMemo(() => {
    if (!image) return []
    const span = Math.min(97, (Math.min(image.width, image.height) - 1) | 1)
    const patch = cropBase(image.rgba, image.width, image.height, image.width >> 1, image.height >> 1, span)
    return PRESETS.map((p) => {
      const data = addNoise(patch.data, { type: 'none', sigma: 0, density: 0, seed: 1, ...p.patch })
      return { ...p, img: new ImageData(data as Uint8ClampedArray<ArrayBuffer>, span, span) }
    })
  }, [image])
  const row = (type: NoiseSettings['type'], title: string) => (
    <div>
      <p className="mb-1.5 text-sm text-soft">{title}</p>
      <div className="grid grid-cols-3 gap-2">
        {previews.filter((p) => p.patch.type === type).map((p) => {
          const on = noise.type === type && (type === 'gaussian' ? noise.sigma === p.patch.sigma : noise.density === p.patch.density)
          return (
            <button key={p.label} type="button" aria-pressed={on} aria-label={`${title}, ${p.label}`} onClick={() => setNoise(p.patch)} className="group text-start">
              <span className={`block aspect-square overflow-hidden rounded bg-black outline-offset-1 ${on ? 'outline-2 outline-accent' : 'outline-1 outline-line group-hover:outline-dim'}`}><PixelCanvas image={p.img} label="" /></span>
              <span dir="ltr" className={`mt-1 block text-xs rtl:text-right ${on ? 'text-ink' : 'text-soft'}`}>{p.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
  return <div className="mb-5 space-y-4 border-b border-line pb-5">{row('gaussian', t('Gaussian'))}{row('saltPepper', t('Salt and pepper'))}</div>
}
