import { listOf, t } from '@/lib/i18n'
import { FileSpreadsheet, FileText, Gauge } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { AccuracyBars, AlgorithmBars, AlgorithmLines } from '@/components/charts/charts'
import { GroundTruthPanel } from '@/components/GroundTruthPanel'
import { ImageIntake } from '@/components/ImageIntake'
import { AlgoMark, useInputImage } from '@/components/ResultPanes'
import { Button, Notice, PageHead, Panel, Spinner, useAction } from '@/components/ui/controls'
import { PixelCanvas } from '@/components/viewer'
import { DataTable } from '@/components/ui/Table'
import { WorkspaceStatus } from '@/components/WorkspaceStatus'
import { jaccard } from '@/lib/cv/metrics-pure'
import { ALGO_META } from '@/lib/defaults'
import { describeNoise, describeSettings } from '@/lib/export/describe'
import { downloadCsv } from '@/lib/export/download'
import { downloadPdf } from '@/lib/export/pdf'
import { resultToImageData } from '@/lib/image/render'
import { int, ms, pct, score } from '@/lib/format'
import { headline } from '@/lib/summary'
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
      <PageHead title={t('Scientific comparison')} actions={s.image && (
        <>
          <Button disabled={!full} onClick={() => void action.run('csv', () => downloadCsv(useWorkspace.getState()))}><FileSpreadsheet size={16} />{t('Export CSV')}</Button>
          <Button variant="primary" disabled={!full || action.busy !== null} onClick={() => void action.run('pdf', () => downloadPdf(useWorkspace.getState()))}><FileText size={16} />{action.busy === 'pdf' ? t('Writing report') : t('Export PDF report')}</Button>
        </>
      )}>
        {s.image ? t('{name}, {size}. Noise: {noise}.', { name: t(s.image.name), size: `${s.image.width}×${s.image.height}`, noise: describeNoise(s.noise, t) }) : t('Measure speed, edge statistics and accuracy for all three detectors on the same image.')}
      </PageHead>
      <WorkspaceStatus />
      {action.error && <div className="mb-4"><Notice kind="error" onDismiss={action.clear}>{action.error}</Notice></div>}
      {!s.image ? <ImageIntake /> : !full ? <div className="grid min-h-60 place-items-center"><Spinner label={t('Measuring')} /></div> : (
        <>
        <Headline r={full} />
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-5">
            <ResultsTable r={full} />
            <Panel title={t('Measures')}>
              <div className="grid gap-6 md:grid-cols-3">
                <AlgorithmBars title={t('Processing time')} unit={t('median ms')} values={each((a) => full[a].timing.median)} format={ms} />
                <AlgorithmBars title={t('Edge pixels')} unit={t('count')} values={each((a) => full[a].edgePixels)} format={int} />
                <AlgorithmBars title={t('Edge density')} unit={t('% of pixels')} values={each((a) => full[a].density)} format={(v) => pct(v)} />
              </div>
            </Panel>
            {s.truth && full.sobel.accuracy && (
              <Panel title={t('Accuracy against ground truth')}>
                <AccuracyBars rows={(['precision', 'recall', 'f1'] as const).map((m) => ({ metric: { precision: t('Precision'), recall: t('Recall'), f1: t('F1 score') }[m], values: each((a) => full[a].accuracy?.[m] ?? null) }))} />
              </Panel>
            )}
            <BenchmarkPanel />
          </div>
          <div className="space-y-5">
            <GroundTruthPanel />
            <Overlap r={full} />
            <Panel title={t('How this is measured')}>
              <div className="space-y-3 text-sm text-soft">
                <p>{t("Time runs from the greyscale input to the binary edge map, and includes Canny's smoothing. Each detector is warmed up first and the order rotates between runs.")}</p>
                <p>{t('More edge pixels does not mean a better result. Sobel and Prewitt draw each edge about two pixels wide, while Canny thins it to one.')}</p>
                <p>{t('Every figure depends on the thresholds you chose. Change them in the studio and compare again.')}</p>
              </div>
            </Panel>
          </div>
        </div>
        </>
      )}
    </div>
  )
}

function ResultsTable({ r }: { r: Full }) {
  const { settings, truth, settled } = useWorkspace()
  const accuracy = truth !== null && r.sobel.accuracy !== null
  return (
    <Panel title={t('Results')} actions={!settled ? <Spinner size={14} label={t('Refining timings')} /> : <span className="text-sm text-dim">{t('{n} timed runs each', { n: r.sobel.timing.runs })}</span>}>
      <DataTable caption={t('Results by algorithm')}
        head={[t('Algorithm'), t('Median ms'), t('Mean ± SD ms'), t('Edge pixels'), t('Density'), ...(accuracy ? [t('Precision'), t('Recall'), 'F1'] : [])]}
        rows={ALGORITHMS.map((a) => {
          const { timing, edgePixels, density, accuracy: acc } = r[a]
          return [
            <div key="n">{label(a)}<span className="block text-xs font-normal text-dim">{describeSettings(a, settings, t)}</span></div>,
            ms(timing.median), `${ms(timing.mean)} ± ${ms(timing.sd)}`, int(edgePixels), pct(density),
            ...(accuracy ? [acc?.precision == null ? <span key="p" title={t('Undefined: no pixels were detected')}>{t('undefined')}</span> : score(acc.precision), score(acc?.recall), score(acc?.f1)] : []),
          ]
        })} />
      {!accuracy && <p className="mt-3 text-sm text-dim">{t('Precision, recall and F1 are not shown because no ground truth is loaded.')}</p>}
    </Panel>
  )
}

function Overlap({ r }: { r: Full }) {
  const pairs = useMemo(
    () => ([['sobel', 'prewitt'], ['sobel', 'canny'], ['prewitt', 'canny']] as const).map(([a, b]) => ({ a, b, j: jaccard(r[a].edges, r[b].edges) })),
    [r.sobel.edges, r.prewitt.edges, r.canny.edges], // eslint-disable-line
  )
  const n = (a: Algorithm) => ALGO_META[a].name
  return (
    <Panel title={t('Overlap between edge maps')}>
      <dl className="space-y-1.5 text-sm">
        {pairs.map((p) => <div key={p.a + p.b} className="flex justify-between gap-2"><dt>{listOf([n(p.a), n(p.b)])}</dt><dd className="font-mono text-[13px]">{p.j === null ? t('both empty') : pct(p.j * 100, 1)}</dd></div>)}
      </dl>
      <p className="mt-3 text-sm text-dim">{t('Shared edge pixels as a share of all edge pixels in either map (Jaccard index).')}</p>
    </Panel>
  )
}

/** The findings in words, with the pictures they describe. */
function Headline({ r }: { r: Full }) {
  const { lead, rest } = headline(r)
  const { image, base, data } = useInputImage()
  const pictures = useMemo(() => (base ? ALGORITHMS.map((a) => ({ a, img: resultToImageData(r[a], 'edges', base) })) : []),
    [base, r.sobel.edges, r.prewitt.edges, r.canny.edges]) // eslint-disable-line
  if (!image || !data) return null
  const box = { aspectRatio: `${image.width} / ${image.height}` }
  return (
    <section aria-label={t('Summary')} className="mb-6 grid items-center gap-x-10 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
      <div>
        <p className="text-xl leading-snug font-medium sm:text-2xl">{lead}</p>
        <p className="mt-2 max-w-[60ch] text-soft">{rest.join(' ')}</p>
      </div>
      <Link dir="ltr" to="/studio" title={t('Open in the studio')} className="grid grid-cols-4 gap-2 sm:gap-3">
        <span><span className="block overflow-hidden rounded bg-black" style={box}><PixelCanvas image={data} label={t('Input image')} /></span><span className="mt-1 block text-sm text-soft">{t('Input')}</span></span>
        {pictures.map(({ a, img }) => (
          <span key={a} className="min-w-0"><span className="block overflow-hidden rounded bg-black" style={box}><PixelCanvas image={img} label={t('{name} edge map', { name: ALGO_META[a].name })} /></span><span className="mt-1 flex items-center gap-1.5 text-sm text-soft"><AlgoMark a={a} />{ALGO_META[a].name}</span></span>
        ))}
      </Link>
    </section>
  )
}

function BenchmarkPanel() {
  const s = useWorkspace()
  const { benchmark: b, benchmarkProgress: progress } = s
  const outdated = b && b.key !== benchmarkKey(s)
  return (
    <Panel title={t('Performance against image size')} actions={
      <Button disabled={progress !== null} onClick={() => void s.runBenchmark()}><Gauge size={16} />{progress !== null ? t('Measuring {p}%', { p: Math.round(progress * 100) }) : b ? t('Run again') : t('Run benchmark')}</Button>
    }>
      {!b ? <p className="text-sm text-soft">{t('Times every detector 20 times at 25, 50, 75 and 100% of the image size, with the current settings.')}</p> : (
        <div className="space-y-5">
          {outdated && <Notice>{t('Settings have changed since this benchmark. Run it again to update.')}</Notice>}
          <AlgorithmLines data={b.points.map((p) => ({ mp: p.megapixels, ...each((a) => p.timings[a].median) }))} xKey="mp" xLabel={t('Megapixels')} yLabel={t('Median time, ms')} format={(v) => `${ms(v)} ms`} xFormat={(v) => v.toFixed(2)} />
          <DataTable caption={t('Benchmark timings')} head={[t('Size'), t('Algorithm'), t('Median ms'), t('Mean ms'), t('SD ms'), t('Min ms'), t('Max ms')]}
            rows={b.points.flatMap((p) => ALGORITHMS.map((a) => {
              const v = p.timings[a]
              return [<bdi key="s" dir="ltr">{p.width}×{p.height}</bdi>, <span key="a" className="inline-flex font-sans">{label(a)}</span>, ms(v.median), ms(v.mean), ms(v.sd), ms(v.min), ms(v.max)]
            }))} />
        </div>
      )}
    </Panel>
  )
}
