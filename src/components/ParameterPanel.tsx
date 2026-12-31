import { RotateCcw } from 'lucide-react'
import type { ReactNode } from 'react'
import { ALGO_META } from '@/lib/defaults'
import type { Algorithm } from '@/lib/types'
import { useWorkspace } from '@/store/workspace'
import { AlgoMark } from './ResultPanes'
import { t } from '@/lib/i18n'
import { Segmented, Slider, Toggle } from './ui/controls'

function Group({ a, children }: { a: Algorithm; children: ReactNode }) {
  const reset = useWorkspace((s) => s.reset)
  return (
    <section className="border-t border-line p-4 first:border-t-0">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-base"><AlgoMark a={a} />{ALGO_META[a].name}</h2>
        <button className="flex items-center gap-1.5 rounded p-1 text-xs text-dim hover:text-ink" onClick={() => reset(a)} aria-label={t('Reset {name} settings', { name: ALGO_META[a].name })}>
          <RotateCcw size={13} />{t('Reset')}
        </button>
      </div>
      <div className="space-y-3.5">{children}</div>
    </section>
  )
}

const off = () => <p className="text-xs text-danger">{t('Both directions are off, so there is no gradient to threshold.')}</p>

export function ParameterPanel() {
  const { sobel, prewitt, canny } = useWorkspace((s) => s.settings)
  const update = useWorkspace((s) => s.update)
  return (
    <div className="rounded-lg border border-line bg-panel">
      <Group a="sobel">
        <Segmented label={t('Kernel size')} value={sobel.kernelSize} options={([3, 5, 7] as const).map((v) => ({ value: v, label: `${v}×${v}` }))} onChange={(kernelSize) => update('sobel', { kernelSize })} />
        <div className="grid grid-cols-2 gap-2">
          <Toggle label={t('X gradient')} hint={t('Vertical edges')} checked={sobel.useX} onChange={(useX) => update('sobel', { useX })} />
          <Toggle label={t('Y gradient')} hint={t('Horizontal edges')} checked={sobel.useY} onChange={(useY) => update('sobel', { useY })} />
        </div>
        {!sobel.useX && !sobel.useY && off()}
        <Slider label={t('Edge threshold')} min={0} max={255} value={sobel.threshold} tint={ALGO_META.sobel.color} onChange={(threshold) => update('sobel', { threshold })} hint={t('Smallest step to mark, in grey levels')} />
      </Group>
      <Group a="prewitt">
        <div className="grid grid-cols-2 gap-2">
          <Toggle label={t('Horizontal kernel')} hint={t('Vertical edges')} checked={prewitt.useHorizontal} onChange={(useHorizontal) => update('prewitt', { useHorizontal })} />
          <Toggle label={t('Vertical kernel')} hint={t('Horizontal edges')} checked={prewitt.useVertical} onChange={(useVertical) => update('prewitt', { useVertical })} />
        </div>
        {!prewitt.useHorizontal && !prewitt.useVertical && off()}
        <Slider label={t('Edge threshold')} min={0} max={255} value={prewitt.threshold} tint={ALGO_META.prewitt.color} onChange={(threshold) => update('prewitt', { threshold })} hint={t('Same scale as Sobel')} />
      </Group>
      <Group a="canny">
        <Segmented label={t('Gaussian blur')} value={canny.blurSize} options={([0, 3, 5, 7, 9] as const).map((v) => ({ value: v, label: v ? `${v}×${v}` : t('Off') }))} onChange={(blurSize) => update('canny', { blurSize })} />
        <Slider label={t('Blur sigma')} min={0.3} max={5} step={0.1} value={canny.sigma} disabled={canny.blurSize === 0} tint={ALGO_META.canny.color} onChange={(sigma) => update('canny', { sigma })} />
        <Slider label={t('Lower threshold')} min={0} max={500} value={canny.low} tint={ALGO_META.canny.color} onChange={(low) => update('canny', { low })} />
        <Slider label={t('Upper threshold')} min={0} max={500} value={canny.high} tint={ALGO_META.canny.color} onChange={(high) => update('canny', { high })}
          hint={t('Raw Sobel units: {raw} is about {grey} grey levels', { raw: `${canny.low}/${canny.high}`, grey: `${(canny.low / 4).toFixed(0)}/${(canny.high / 4).toFixed(0)}` })} />
        <Toggle label={t('L2 gradient')} hint={t('√(Gx² + Gy²) instead of |Gx| + |Gy|')} checked={canny.l2Gradient} onChange={(l2Gradient) => update('canny', { l2Gradient })} />
      </Group>
    </div>
  )
}
