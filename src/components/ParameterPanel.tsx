import { RotateCcw } from 'lucide-react'
import type { ReactNode } from 'react'
import { ALGO_META } from '@/lib/defaults'
import type { Algorithm } from '@/lib/types'
import { useWorkspace } from '@/store/workspace'
import { AlgoMark } from './ResultPanes'
import { Segmented, Slider, Toggle } from './ui/controls'

function Group({ a, children }: { a: Algorithm; children: ReactNode }) {
  const reset = useWorkspace((s) => s.reset)
  return (
    <section className="border-t border-line p-4 first:border-t-0">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-base"><AlgoMark a={a} />{ALGO_META[a].name}</h2>
        <button className="flex items-center gap-1.5 rounded p-1 text-xs text-dim hover:text-ink" onClick={() => reset(a)} aria-label={`Reset ${ALGO_META[a].name} settings`}>
          <RotateCcw size={13} />Reset
        </button>
      </div>
      <div className="space-y-3.5">{children}</div>
    </section>
  )
}

const off = <p className="text-xs text-danger">Both directions are off, so there is no gradient to threshold.</p>

export function ParameterPanel() {
  const { sobel, prewitt, canny } = useWorkspace((s) => s.settings)
  const update = useWorkspace((s) => s.update)
  return (
    <div className="rounded-lg border border-line bg-panel">
      <Group a="sobel">
        <Segmented label="Kernel size" value={sobel.kernelSize} options={([3, 5, 7] as const).map((v) => ({ value: v, label: `${v}×${v}` }))} onChange={(kernelSize) => update('sobel', { kernelSize })} />
        <div className="grid grid-cols-2 gap-2">
          <Toggle label="X gradient" hint="Vertical edges" checked={sobel.useX} onChange={(useX) => update('sobel', { useX })} />
          <Toggle label="Y gradient" hint="Horizontal edges" checked={sobel.useY} onChange={(useY) => update('sobel', { useY })} />
        </div>
        {!sobel.useX && !sobel.useY && off}
        <Slider label="Edge threshold" min={0} max={255} value={sobel.threshold} tint={ALGO_META.sobel.color} onChange={(threshold) => update('sobel', { threshold })} hint="Smallest step to mark, in grey levels" />
      </Group>
      <Group a="prewitt">
        <div className="grid grid-cols-2 gap-2">
          <Toggle label="Horizontal kernel" hint="Vertical edges" checked={prewitt.useHorizontal} onChange={(useHorizontal) => update('prewitt', { useHorizontal })} />
          <Toggle label="Vertical kernel" hint="Horizontal edges" checked={prewitt.useVertical} onChange={(useVertical) => update('prewitt', { useVertical })} />
        </div>
        {!prewitt.useHorizontal && !prewitt.useVertical && off}
        <Slider label="Edge threshold" min={0} max={255} value={prewitt.threshold} tint={ALGO_META.prewitt.color} onChange={(threshold) => update('prewitt', { threshold })} hint="Same scale as Sobel" />
      </Group>
      <Group a="canny">
        <Segmented label="Gaussian blur" value={canny.blurSize} options={([0, 3, 5, 7, 9] as const).map((v) => ({ value: v, label: v ? `${v}×${v}` : 'Off' }))} onChange={(blurSize) => update('canny', { blurSize })} />
        <Slider label="Blur sigma" min={0.3} max={5} step={0.1} value={canny.sigma} disabled={canny.blurSize === 0} tint={ALGO_META.canny.color} onChange={(sigma) => update('canny', { sigma })} />
        <Slider label="Lower threshold" min={0} max={500} value={canny.low} tint={ALGO_META.canny.color} onChange={(low) => update('canny', { low })} />
        <Slider label="Upper threshold" min={0} max={500} value={canny.high} tint={ALGO_META.canny.color} onChange={(high) => update('canny', { high })}
          hint={`Raw Sobel units: ${canny.low}/${canny.high} is about ${(canny.low / 4).toFixed(0)}/${(canny.high / 4).toFixed(0)} grey levels`} />
        <Toggle label="L2 gradient" hint="√(Gx² + Gy²) instead of |Gx| + |Gy|" checked={canny.l2Gradient} onChange={(l2Gradient) => update('canny', { l2Gradient })} />
      </Group>
    </div>
  )
}
