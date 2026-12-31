import type { ReactNode } from 'react'
import { Tex } from '@/components/Tex'
import { t } from '@/lib/i18n'

export const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mt-10 space-y-4"><h2 className="text-xl sm:text-2xl">{title}</h2>{children}</section>
)
export const Lead = ({ children }: { children: ReactNode }) => <p className="mt-4 text-lg">{children}</p>
export const Formula = ({ tex, children }: { tex: string; children?: ReactNode }) => (
  <figure className="rounded-lg border border-line bg-panel px-4 py-5">
    <Tex block>{tex}</Tex>
    {children && <figcaption className="mt-3 text-center text-sm text-dim">{children}</figcaption>}
  </figure>
)
export const ProsCons = ({ pros, cons }: { pros: string[]; cons: string[] }) => (
  <div className="grid gap-4 sm:grid-cols-2">
    {([[t('Advantages'), pros, '+'], [t('Disadvantages'), cons, '−']] as const).map(([title, items, sign]) => (
      <div key={title} className="rounded-lg border border-line bg-panel p-4">
        <h3 className="text-base">{title}</h3>
        <ul className="mt-3 space-y-2 text-[15px] text-soft">
          {items.map((i) => <li key={i} className="flex gap-2.5"><span aria-hidden="true" className="font-mono text-accent">{sign}</span>{i}</li>)}
        </ul>
      </div>
    ))}
  </div>
)
