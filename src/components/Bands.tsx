import { msg, t } from '@/lib/i18n'
import { type CSSProperties, useState } from 'react'
import { ALGO_META } from '@/lib/defaults'
import { ALGORITHMS } from '@/lib/types'
import { AlgoMark } from './ResultPanes'

const url = (path: string) => `${import.meta.env.BASE_URL}${path}`

const LAYERS = [
  { key: 'photo', name: msg('Photograph'), src: url('samples/barn.jpg'), alt: msg('Weathered red barn on a lakeshore below a snowy mountain'), algo: '', mark: null },
  ...ALGORITHMS.map((a) => ({ key: a as string, name: ALGO_META[a].name, src: url(`results/barn_${a}.png`), alt: msg('{name} edge map of the same photograph'), algo: ALGO_META[a].name, mark: a })),
]

/**
 * One photograph in four aligned strips: itself and the three edge maps. Choosing a name
 * widens that strip over the whole picture; choosing it again brings back all four.
 */
export function Bands() {
  const [open, setOpen] = useState<number | null>(null)
  // Edges of strip i as percentages of the width. Strips left of the open one collapse left, others right.
  const span = (i: number): [number, number] => (open === null ? [i * 25, (i + 1) * 25] : i < open ? [0, 0] : i > open ? [100, 100] : [0, 100])

  return (
    <div>
      {/* The strips and their names keep one order in both reading directions. */}
      <div dir="ltr" className="grid grid-cols-4" role="group" aria-label={t('Show one result at full width')}>
        {LAYERS.map((l, i) => (
          <button key={l.key} type="button" aria-pressed={open === i} onClick={() => setOpen(open === i ? null : i)}
            className={`flex min-h-11 items-center gap-2 text-start text-sm transition-colors sm:text-base ${open === null || open === i ? 'text-ink' : 'text-dim hover:text-ink'} ${open === i ? 'font-semibold' : 'font-medium'}`}>
            {l.mark && <AlgoMark a={l.mark} />}{t(l.name)}
          </button>
        ))}
      </div>
      <div dir="ltr" className="relative aspect-[4/5] overflow-hidden rounded-lg bg-black sm:aspect-[2/1]">
        {LAYERS.map((l, i) => {
          const [from, to] = span(i)
          return (
            <img key={l.key} src={l.src} alt={t(l.alt, { name: l.algo })} width={1280} height={640} fetchPriority={i === 0 ? 'high' : undefined} draggable={false}
              className="absolute inset-0 size-full object-cover object-[62%_50%] transition-[clip-path] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ clipPath: `inset(0 ${100 - to}% 0 ${from}%)` } as CSSProperties} />
          )
        })}
        {[1, 2, 3].map((i) => (
          <span key={i} aria-hidden="true" className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-ground transition-[left] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" style={{ left: `${span(i)[0]}%` }} />
        ))}
        {/* Pointer shortcut for the buttons below, which carry the same action for keys and screen readers. */}
        <div aria-hidden="true" className="absolute inset-0 grid grid-cols-4">
          {LAYERS.map((l, i) => <div key={l.key} className="cursor-pointer" onClick={() => setOpen(open === null ? i : null)} />)}
        </div>
      </div>
      <p className="mt-3 text-sm text-dim">{t('Choose a strip to see that result across the whole picture. Choose it again to go back.')}</p>
    </div>
  )
}
