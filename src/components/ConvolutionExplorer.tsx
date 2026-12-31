import { useState } from 'react'
import { t } from '@/lib/i18n'
import { Segmented } from './ui/controls'

const PATCH = [
  [42, 40, 44, 43, 60, 150, 196, 200],
  [41, 43, 40, 52, 128, 190, 201, 198],
  [40, 42, 45, 96, 182, 199, 200, 202],
  [44, 41, 70, 160, 195, 200, 198, 201],
  [40, 48, 130, 188, 200, 202, 199, 200],
  [43, 90, 176, 198, 201, 199, 200, 198],
  [62, 150, 192, 200, 198, 201, 202, 199],
]
const X = { sobel: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], prewitt: [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]] }
const flip = (k: number[][]) => k[0]!.map((_, i) => k.map((r) => r[i]!))
const signed = (n: number) => (n < 0 ? `−${-n}` : `${n}`)

/** Works one 3x3 window by hand, exactly as the operator does for every pixel. */
export function ConvolutionExplorer({ operator }: { operator: 'sobel' | 'prewitt' }) {
  const [dir, setDir] = useState<'x' | 'y'>('x')
  const [at, setAt] = useState({ x: 3, y: 2 })
  const kernel = dir === 'x' ? X[operator] : flip(X[operator])
  const window = [-1, 0, 1].map((j) => [-1, 0, 1].map((i) => PATCH[at.y + j]![at.x + i]!))
  const products = window.map((r, j) => r.map((v, i) => v * kernel[j]![i]!))
  const total = products.flat().reduce((a, b) => a + b, 0)
  const cols = PATCH[0]!.length

  return (
    <div className="rounded-lg border border-line bg-panel p-4 md:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-soft">{t('Pick a pixel in the patch')}</p>
        <Segmented hideLabel label={t('Kernel direction')} value={dir} onChange={setDir} options={[{ value: 'x', label: t('Gx kernel') }, { value: 'y', label: t('Gy kernel') }]} />
      </div>
      <div className="grid items-start gap-6 md:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
        <div dir="ltr" className="grid gap-px font-mono text-xs" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
          {PATCH.flatMap((row, y) => row.map((v, x) => {
            const inner = x > 0 && y > 0 && x < cols - 1 && y < PATCH.length - 1
            const covered = Math.abs(x - at.x) <= 1 && Math.abs(y - at.y) <= 1
            const centre = x === at.x && y === at.y
            return (
              <button key={`${x},${y}`} disabled={!inner} aria-label={t('Row {y}, column {x}, value {v}', { y: y + 1, x: x + 1, v })} aria-pressed={centre}
                onClick={() => setAt({ x, y })} onPointerEnter={(e) => e.pointerType === 'mouse' && inner && setAt({ x, y })}
                className="relative aspect-square" style={{ background: `rgb(${v} ${v} ${v})`, color: v > 120 ? '#0b1622' : '#e8f0f7', boxShadow: centre ? 'inset 0 0 0 3px var(--color-accent)' : covered ? 'inset 0 0 0 1.5px var(--color-accent)' : undefined }}>
                {v}
              </button>
            )
          }))}
        </div>
        <div className="min-w-0">
          <p className="mb-2 text-sm text-soft">{t('Pixel × kernel weight')}</p>
          <div dir="ltr" className="grid max-w-sm grid-cols-3 gap-1.5 font-mono text-[13px]">
            {window.flatMap((r, j) => r.map((v, i) => (
              <div key={`${j}${i}`} className="rounded bg-ground px-2 py-1.5">
                <span className="text-dim">{v} × {signed(kernel[j]![i]!)}</span>
                <span className="block text-ink">{signed(products[j]![i]!)}</span>
              </div>
            )))}
          </div>
          <p className="mt-4" aria-live="polite">{t('Sum:')}{' '}<strong className="font-mono text-lg text-accent" dir="ltr">{signed(total)}</strong></p>
          <p className="mt-1 text-sm text-dim">{t('Divided by {gain}: {n} grey levels', { gain: operator === 'sobel' ? 4 : 3, n: signed(Math.round(total / (operator === 'sobel' ? 4 : 3))) })}</p>
        </div>
      </div>
    </div>
  )
}
