import { FileSpreadsheet, FileText, Gauge } from 'lucide-react'
import { useMemo } from 'react'
import { AccuracyBars, AlgorithmBars, AlgorithmLines } from '@/components/charts/charts'
import { GroundTruthPanel } from '@/components/GroundTruthPanel'
import { ImageIntake } from '@/components/ImageIntake'
import { AlgoMark } from '@/components/ResultPanes'
import { Button, Notice, PageHead, Panel, Spinner, useAction } from '@/components/ui/controls'
import { DataTable } from '@/components/ui/Table'
import { WorkspaceStatus } from '@/components/WorkspaceStatus'
import { jaccard } from '@/lib/cv/metrics-pure'
import { ALGO_META } from '@/lib/defaults'
import { describeNoise, describeSettings } from '@/lib/export/describe'
import { downloadCsv } from '@/lib/export/download'
import { downloadPdf } from '@/lib/export/pdf'
import { int, ms, pct, score } from '@/lib/format'
import { type Algorithm, ALGORITHMS, type DetectionResult } from '@/lib/types'
import { benchmarkKey, useWorkspace } from '@/store/workspace'

type Full = Record<Algorithm, DetectionResult>
const label = (a: Algorithm) => <span className="flex items-center gap-2"><AlgoMark a={a} />{ALGO_META[a].name}</span>
const each = <T,>(f: (a: Algorithm) => T) => ({ sobel: f('sobel'), prewitt: f('prewitt'), canny: f('canny') }) satisfies Record<Algorithm, T>

export function Compare() {
  const s = useWorkspace()
  const action = useAction()
  const full = ALGORITHMS.every((a) => s.results[a]) ? (s.results as Full) : null
  return (
    <div className="mx-auto max-w-[1560px] px-4 py-6 md:px-6">
      <PageHead title="Scientific comparison" actions={s.image && (
        <>
          <Button disabled={!full} onClick={() => void action.run('csv', () => downloadCsv(useWorkspace.getState()))}><FileSpreadsheet size={16} />Export CSV</Button>
          <Button variant="primary" disabled={!full || action.busy !== null} onClick={() => void action.run('pdf', () => downloadPdf(useWorkspace.getState()))}><FileText size={16} />{action.busy === 'pdf' ? 'Writing report' : 'Export PDF report'}</Button>
        </>
      )}>
        {s.image ? <>{s.image.name}, {s.image.width}×{s.image.height}. Noise: {describeNoise(s.noise).toLowerCase()}.</> : 'Measure speed, edge statistics and accuracy for all three detectors on the same image.'}
      </PageHead>
      <WorkspaceStatus />
      {action.error && <div className="mb-4"><Notice kind="error" onDismiss={action.clear}>{action.error}</Notice></div>}
      {!s.image ? <ImageIntake /> : !full ? <div className="grid min-h-60 place-items-center"><Spinner label="Measuring" /></div> : (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-5">
            <ResultsTable r={full} />
            <Panel title="Measures">
              <div className="grid gap-6 md:grid-cols-3">
                <AlgorithmBars title="Processing time" unit="median ms" values={each((a) => full[a].timing.median)} format={ms} />
                <AlgorithmBars title="Edge pixels" unit="count" values={each((a) => full[a].edgePixels)} format={int} />
                <AlgorithmBars title="Edge density" unit="% of pixels" values={each((a) => full[a].density)} format={(v) => pct(v)} />
              </div>
            </Panel>
            {s.truth && full.sobel.accuracy && (
              <Panel title="Accuracy against ground truth">
                <AccuracyBars rows={(['precision', 'recall', 'f1'] as const).map((m) => ({ metric: { precision: 'Precision', recall: 'Recall', f1: 'F1 score' }[m], values: each((a) => full[a].accuracy?.[m] ?? null) }))} />
              </Panel>
            )}
            <BenchmarkPanel />
          </div>
          <div className="space-y-5">
            <GroundTruthPanel />
            <Summary r={full} />
            <Panel title="How this is measured">
              <div className="space-y-3 text-sm text-soft">
                <p>Time runs from the greyscale input to the binary edge map, and includes Canny's smoothing. Each detector is warmed up first and the order rotates between runs.</p>
                <p>More edge pixels does not mean a better result. Sobel and Prewitt draw each edge about two pixels wide, while Canny thins it to one.</p>
                <p>Every figure depends on the thresholds you chose. Change them in the studio and compare again.</p>
              </div>
            </Panel>
          </div>
        </div>
      )}
    </div>
  )
}

function ResultsTable({ r }: { r: Full }) {
  const { settings, truth, settled } = useWorkspace()
  const accuracy = truth !== null && r.sobel.accuracy !== null
  return (
    <Panel title="Results" actions={!settled ? <Spinner size={14} label="Refining timings" /> : <span className="text-sm text-dim">{r.sobel.timing.runs} timed runs each</span>}>
      <DataTable caption="Results by algorithm"
        head={['Algorithm', 'Median ms', 'Mean ± SD ms', 'Edge pixels', 'Density', ...(accuracy ? ['Precision', 'Recall', 'F1'] : [])]}
        rows={ALGORITHMS.map((a) => {
          const { timing: t, edgePixels, density, accuracy: acc } = r[a]
          return [
            <div key="n">{label(a)}<span className="block text-xs font-normal text-dim">{describeSettings(a, settings)}</span></div>,
            ms(t.median), `${ms(t.mean)} ± ${ms(t.sd)}`, int(edgePixels), pct(density),
            ...(accuracy ? [acc?.precision == null ? <span key="p" title="Undefined: no pixels were detected">undefined</span> : score(acc.precision), score(acc?.recall), score(acc?.f1)] : []),
          ]
        })} />
      {!accuracy && <p className="mt-3 text-sm text-dim">Precision, recall and F1 are not shown because no ground truth is loaded.</p>}
    </Panel>
  )
}

function Summary({ r }: { r: Full }) {
  const pairs = useMemo(
    () => ([['sobel', 'prewitt'], ['sobel', 'canny'], ['prewitt', 'canny']] as const).map(([a, b]) => ({ a, b, j: jaccard(r[a].edges, r[b].edges) })),
    [r.sobel.edges, r.prewitt.edges, r.canny.edges], // eslint-disable-line
  )
  const by = (f: (d: DetectionResult) => number, sign: 1 | -1) => [...ALGORITHMS].sort((a, b) => sign * (f(r[a]) - f(r[b])))
  const speed = by((d) => d.timing.median, 1)
  const dense = by((d) => d.density, -1)
  const best = r.sobel.accuracy ? by((d) => d.accuracy!.f1, -1) : null
  const n = (a: Algorithm) => ALGO_META[a].name
  // Scores that agree to the three decimals shown are reported as a tie.
  const top = best?.filter((a) => r[a].accuracy!.f1.toFixed(3) === r[best[0]!].accuracy!.f1.toFixed(3))
  const ratio = r[speed[2]!].timing.median / r[speed[0]!].timing.median
  const spread = r[dense[2]!].density ? r[dense[0]!].density / r[dense[2]!].density : null
  return (
    <Panel title="Statistical summary">
      <dl className="space-y-3 text-sm">
        <div><dt className="text-dim">Fastest</dt><dd>{n(speed[0]!)}, {ratio.toFixed(1)} times as fast as {n(speed[2]!)}</dd></div>
        <div><dt className="text-dim">Most edge pixels</dt><dd>{n(dense[0]!)}{spread ? `, ${spread.toFixed(1)} times as many as ${n(dense[2]!)}` : `. ${n(dense[2]!)} found none`}</dd></div>
        {best && top && <div><dt className="text-dim">Highest F1</dt><dd>{top.map(n).join(' and ')}{top.length > 1 && ', tied'} at {r[best[0]!].accuracy!.f1.toFixed(3)}, with these settings</dd></div>}
        <div>
          <dt className="text-dim">Overlap between edge maps</dt>
          {pairs.map((p) => <dd key={p.a + p.b} className="flex justify-between gap-2"><span>{n(p.a)} and {n(p.b)}</span><span className="font-mono text-[13px]">{p.j === null ? 'both empty' : pct(p.j * 100, 1)}</span></dd>)}
          <dd className="mt-1 text-xs text-dim">Shared edge pixels as a share of all edge pixels in either map (Jaccard index).</dd>
        </div>
      </dl>
    </Panel>
  )
}

function BenchmarkPanel() {
  const s = useWorkspace()
  const { benchmark: b, benchmarkProgress: progress } = s
  const outdated = b && b.key !== benchmarkKey(s)
  return (
    <Panel title="Performance against image size" actions={
      <Button disabled={progress !== null} onClick={() => void s.runBenchmark()}><Gauge size={16} />{progress !== null ? `Measuring ${Math.round(progress * 100)}%` : b ? 'Run again' : 'Run benchmark'}</Button>
    }>
      {!b ? <p className="text-sm text-soft">Times every detector 20 times at 25, 50, 75 and 100% of the image size, with the current settings.</p> : (
        <div className="space-y-5">
          {outdated && <Notice>Settings have changed since this benchmark. Run it again to update.</Notice>}
          <AlgorithmLines data={b.points.map((p) => ({ mp: p.megapixels, ...each((a) => p.timings[a].median) }))} xKey="mp" xLabel="Megapixels" yLabel="Median time, ms" format={(v) => `${ms(v)} ms`} xFormat={(v) => v.toFixed(2)} />
          <DataTable caption="Benchmark timings" head={['Size', 'Algorithm', 'Median ms', 'Mean ms', 'SD ms', 'Min ms', 'Max ms']}
            rows={b.points.flatMap((p) => ALGORITHMS.map((a) => {
              const t = p.timings[a]
              return [`${p.width}×${p.height}`, <span key="a" className="flex justify-end font-sans">{label(a)}</span>, ms(t.median), ms(t.mean), ms(t.sd), ms(t.min), ms(t.max)]
            }))} />
        </div>
      )}
    </Panel>
  )
}
