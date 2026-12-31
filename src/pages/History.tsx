import { RotateCcw, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlgoMark } from '@/components/ResultPanes'
import { Button, PageHead } from '@/components/ui/controls'
import { ALGO_META } from '@/lib/defaults'
import { describeNoise, describeSettings } from '@/lib/export/describe'
import { ms, pct } from '@/lib/format'
import { ALGORITHMS } from '@/lib/types'
import { useWorkspace } from '@/store/workspace'

export function History() {
  const { history, restore, removeHistory, clearHistory } = useWorkspace()
  const [confirming, setConfirming] = useState(false)
  const navigate = useNavigate()
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-6 md:px-6">
      <PageHead title="Processing history" actions={history.length > 0 && (confirming ? (
        <>
          <Button onClick={() => setConfirming(false)}>Keep history</Button>
          <Button className="border-danger/60 text-danger" onClick={() => { clearHistory(); setConfirming(false) }}>Delete {history.length} entries</Button>
        </>
      ) : <Button onClick={() => setConfirming(true)}><Trash2 size={15} />Clear history</Button>)}>
        Each combination of image and settings you pause on is saved in this browser, up to 30 entries.
      </PageHead>
      {history.length === 0 ? (
        <div className="rounded-lg border border-dashed border-dim/60 bg-panel p-10 text-center">
          <p className="text-soft">Nothing here yet. Process an image and it will appear in this list.</p>
          <Link to="/studio" className="mt-4 inline-block font-medium text-accent underline-offset-4 hover:underline">Open the studio</Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {history.map((h) => (
            <li key={h.id} className="rounded-lg border border-line bg-panel p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate text-base">{h.imageName}</h2>
                  <p className="text-sm text-dim">{new Date(h.at).toLocaleString()} · {h.width}×{h.height} · Noise: {describeNoise(h.noise).toLowerCase()}{h.truthName && ' · Scored against ground truth'}</p>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => { void restore(h); navigate('/studio') }}><RotateCcw size={15} />Restore</Button>
                  <Button variant="ghost" aria-label={`Delete entry for ${h.imageName}`} onClick={() => removeHistory(h.id)}><Trash2 size={15} /></Button>
                </div>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {ALGORITHMS.map((a) => {
                  const m = h.metrics[a]
                  return (
                    <div key={a} className="flex min-w-0 gap-3">
                      <img src={m.thumb} alt={`${ALGO_META[a].name} edge map`} className="h-20 w-24 shrink-0 rounded border border-line bg-black object-contain" />
                      <div className="min-w-0 text-sm">
                        <p className="flex items-center gap-2 font-medium"><AlgoMark a={a} />{ALGO_META[a].name}</p>
                        <p className="font-mono text-xs text-soft">{ms(m.timing.median)} ms, {pct(m.density)}{m.accuracy && `, F1 ${m.accuracy.f1.toFixed(3)}`}</p>
                        <p className="mt-1 text-xs text-dim">{describeSettings(a, h.settings)}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
