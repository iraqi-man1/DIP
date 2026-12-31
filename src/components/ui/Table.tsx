import type { ReactNode } from 'react'

/** First column is the row header; the rest are right-aligned figures. */
export function DataTable({ caption, head, rows }: { caption: string; head: ReactNode[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full min-w-max text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line text-soft">
            {head.map((h, i) => <th key={i} scope="col" className={`px-3 py-2 font-medium first:pl-0 last:pr-0 ${i ? 'text-right' : 'text-left'}`}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-line/60 last:border-0">
              {r.map((c, j) => j === 0
                ? <th key={j} scope="row" className="py-2.5 pr-3 text-left font-medium whitespace-nowrap">{c}</th>
                : <td key={j} className="px-3 py-2.5 text-right font-mono text-[13px] last:pr-0">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
