import { useEffect, useMemo, useRef, useState } from 'react'
import { toLuma } from '@/lib/image/groundTruth'
import { t } from '@/lib/i18n'
import { decodeImage } from '@/lib/image/load'

const W = 512
const PLOT_H = 120

interface Gray { data: Uint8Array; width: number; height: number; url: string }

/** 3x3 Sobel Gx along one row, in grey levels per edge (same normalisation as the studio). */
function rowGradient(g: Gray, y: number): number[] {
  const at = (x: number, yy: number) => g.data[Math.min(g.height - 1, Math.max(0, yy)) * g.width + Math.min(g.width - 1, Math.max(0, x))]!
  return Array.from({ length: g.width }, (_, x) =>
    Math.abs(at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x - 1, y) - at(x - 1, y + 1)) / 4)
}

/**
 * The idea behind every detector here, on one row of a real photograph: brightness along the
 * line, and its derivative. Where the derivative passes the threshold, there is an edge.
 */
export function Scanline() {
  const [gray, setGray] = useState<Gray | null>(null)
  const [failed, setFailed] = useState(false)
  const [row, setRow] = useState(205)
  const [threshold, setThreshold] = useState(32)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const url = `${import.meta.env.BASE_URL}samples/camera.png`
    fetch(url).then((r) => r.blob()).then((b) => decodeImage(b)).then(
      (d) => setGray({ data: toLuma(d.rgba), width: d.width, height: d.height, url }),
      () => setFailed(true),
    )
  }, [])

  const model = useMemo(() => {
    if (!gray) return null
    const intensity = Array.from({ length: gray.width }, (_, x) => gray.data[row * gray.width + x]!)
    const gradient = rowGradient(gray, row)
    const path = (v: number[]) => `M${v.map((n, x) => `${x},${(PLOT_H - (Math.min(255, n) / 255) * PLOT_H).toFixed(1)}`).join('L')}`
    const edges = gradient.flatMap((g, x) => (g > threshold ? [x] : []))
    return { intensity: path(intensity), gradient: path(gradient), edges, ticks: edges.map((x) => `M${x + 0.5},0V10`).join('') }
  }, [gray, row, threshold])

  const move = (clientY: number) => {
    const r = box.current!.getBoundingClientRect()
    setRow(Math.round(Math.min(1, Math.max(0, (clientY - r.top) / r.height)) * 511))
  }
  if (failed) return null
  const ty = PLOT_H - (threshold / 255) * PLOT_H

  return (
    <div dir="ltr" className="grid overflow-hidden rounded-lg border border-line bg-panel md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div ref={box} className="relative aspect-square cursor-ns-resize touch-none bg-black"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e.clientY) }}
        onPointerMove={(e) => (e.pointerType === 'mouse' || e.buttons) && move(e.clientY)}>
        {gray && <img src={gray.url} alt={t('Photographer with a camera on a tripod')} draggable={false} className="size-full object-fill" />}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 h-0.5 -translate-y-1/2 bg-accent" style={{ top: `${((row + 0.5) / W) * 100}%` }}>
          <span dir="auto" className="absolute -top-6 right-2 bg-ground/85 px-1.5 font-mono text-xs text-accent">{t('row {n}', { n: row })}</span>
        </div>
      </div>
      <div className="flex min-w-0 flex-col justify-between gap-4 p-4 md:p-6">
        <div>
          <p dir="auto" className="mb-1 text-sm text-soft">{t('Brightness along the line')}</p>
          <svg viewBox={`0 0 ${W} ${PLOT_H}`} preserveAspectRatio="none" className="h-24 w-full overflow-visible lg:h-32" role="img" aria-label={t('Brightness profile of row {n}', { n: row })}>
            <path d={`M0,${PLOT_H}H${W}`} stroke="var(--color-line)" vectorEffect="non-scaling-stroke" />
            {model && <path d={model.intensity} fill="none" stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />}
          </svg>
        </div>
        <div>
          <p dir="auto" className="mb-1 text-sm text-soft">{t('How fast it changes')}</p>
          <svg viewBox={`0 0 ${W} ${PLOT_H}`} preserveAspectRatio="none" className="h-24 w-full overflow-visible lg:h-32" role="img" aria-label={t('Gradient of row {n} with threshold {v}', { n: row, v: threshold })}>
            <path d={`M0,${PLOT_H}H${W}`} stroke="var(--color-line)" vectorEffect="non-scaling-stroke" />
            {model && <path d={`${model.gradient}L${W},${PLOT_H}L0,${PLOT_H}Z`} fill="var(--color-accent)" fillOpacity="0.18" stroke="var(--color-accent)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />}
            <path d={`M0,${ty}H${W}`} stroke="var(--color-ink)" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
        <div>
          <p className="mb-1 flex justify-between text-sm text-soft rtl:flex-row-reverse"><span>{t('Marked as edges')}</span><span dir="ltr" className="font-mono text-ink">{model?.edges.length ?? 0} px</span></p>
          <svg viewBox={`0 0 ${W} 10`} preserveAspectRatio="none" className="h-4 w-full rounded-xs bg-black" aria-hidden="true">{model && <path d={model.ticks} stroke="#fff" strokeWidth="1" />}</svg>
        </div>
        <div className="grid grid-cols-2 gap-5 text-sm text-soft">
          <label>{t('Row')}<input type="range" className="range" min={0} max={511} value={row} onChange={(e) => setRow(Number(e.target.value))} style={{ '--fill': `${(row / 511) * 100}%` } as React.CSSProperties} /></label>
          <label>{t('Threshold')}<input type="range" className="range" min={0} max={200} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} style={{ '--fill': `${threshold / 2}%` } as React.CSSProperties} /></label>
        </div>
      </div>
    </div>
  )
}
