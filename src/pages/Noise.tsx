import { Activity } from 'lucide-react'
import { useState } from 'react'
import { AlgorithmLines } from '@/components/charts/charts'
import { ImageIntake } from '@/components/ImageIntake'
import { NoiseControls, NoisePresets } from '@/components/NoiseControls'
import { AlgoMark, SideBySide, ViewerToolbar } from '@/components/ResultPanes'
import { Button, Notice, PageHead, Panel, Segmented } from '@/components/ui/controls'
import { DataTable } from '@/components/ui/Table'
import { ViewerProvider } from '@/components/viewer'
import { WorkspaceStatus } from '@/components/WorkspaceStatus'
import { ALGO_META } from '@/lib/defaults'
import { db, pct } from '@/lib/format'
import type { ResultView } from '@/lib/image/render'
import { ALGORITHMS, type SweepCell } from '@/lib/types'
import { sweepFinding } from '@/lib/summary'
import { t } from '@/lib/i18n'
import { sweepKey, useWorkspace } from '@/store/workspace'

type Metric = 'consistency' | 'density' | 'f1' | 'precision' | 'recall'

export function Noise() {
  const image = useWorkspace((s) => s.image)
  const psnr = useWorkspace((s) => s.psnr)
  const type = useWorkspace((s) => s.noise.type)
  const [view, setView] = useState<ResultView>('edges')
  return (
    <div className="mx-auto max-w-[1560px] px-4 py-6 md:px-6">
      <PageHead title={t('Noise test')}>{t('Add noise to the input and see which detector still finds the same edges. Detector settings come from the studio.')}</PageHead>
      <WorkspaceStatus />
      {!image ? <ImageIntake /> : (
        <div className="space-y-5">
          <div className="grid items-start gap-5 lg:grid-cols-[310px_minmax(0,1fr)]">
            <Panel title={t('Noise on the input')} className="order-2 lg:order-1">
              <NoisePresets />
              <NoiseControls />
              {type !== 'none' && psnr !== null && <p className="mt-4 border-t border-line pt-3 text-sm text-soft">{t('Signal quality (PSNR)')}{' '}<span className="float-end font-mono text-ink" dir="ltr">{db(psnr)}</span></p>}
            </Panel>
            <ViewerProvider key={image.id}>
              <div className="order-1 min-w-0 lg:order-2">
                <ViewerToolbar view={view} onView={setView} />
                <SideBySide view={view} />
              </div>
            </ViewerProvider>
          </div>
          <SweepPanel />
        </div>
      )}
    </div>
  )
}

function SweepPanel() {
  const s = useWorkspace()
  const { sweep, sweepProgress: progress, noise, truth } = s
  const [chosen, setType] = useState<'gaussian' | 'saltPepper'>(noise.type === 'saltPepper' ? 'saltPepper' : 'gaussian')
  const [metric, setMetric] = useState<Metric>('consistency')
  const scored = sweep?.points[0]?.cells.sobel.f1 != null
  const shown = !scored && metric !== 'density' ? 'consistency' : metric
  const gaussian = sweep?.type === 'gaussian'
  const level = (v: number) => (gaussian ? String(v) : pct(v * 100, 0))
  const cell = (c: SweepCell) => (shown === 'density' ? pct(c.density) : shown === 'consistency' ? `${c.consistency.toFixed(3)} ± ${c.consistencySd.toFixed(3)}` : c[shown] === null ? t('undefined') : c[shown]!.toFixed(3))
  const finding = sweep && sweepFinding(sweep.points, scored && shown !== 'consistency' ? 'f1' : 'consistency', (v) => (gaussian ? `σ = ${v}` : t('{p} corrupted pixels', { p: pct(v * 100, 0) })))
  const names: Record<Metric, string> = { consistency: t('Agreement with own clean result (F1)'), density: t('Edge density, % of pixels'), f1: t('F1 against ground truth'), precision: t('Precision against ground truth'), recall: t('Recall against ground truth') }
  const options: { value: Metric; label: string }[] = [
    { value: 'consistency', label: t('Self-agreement') }, { value: 'density', label: t('Edge density') },
    ...(scored ? ([{ value: 'f1', label: 'F1' }, { value: 'precision', label: t('Precision') }, { value: 'recall', label: t('Recall') }] as const) : []),
  ]
  return (
    <Panel title={t('Robustness across noise levels')} actions={
      <div className="flex flex-wrap items-center gap-2">
        <Segmented hideLabel label={t('Noise type to sweep')} value={chosen} onChange={setType} options={[{ value: 'gaussian', label: t('Gaussian') }, { value: 'saltPepper', label: t('Salt and pepper') }]} />
        <Button variant="primary" disabled={progress !== null} onClick={() => void s.runSweep(chosen)}><Activity size={16} />{progress !== null ? t('Running {p}%', { p: Math.round(progress * 100) }) : t('Run noise sweep')}</Button>
      </div>
    }>
      {!sweep ? (
        <p className="max-w-[75ch] text-sm text-soft">
          {t('Runs all three detectors at seven noise levels, with three random patterns each.')}{' '}
          {truth ? t('F1 is measured against your ground truth, and each detector is also compared with its own noise-free result.') : t('Without a ground truth, each detector is compared with its own noise-free result. That shows stability, not accuracy.')}
        </p>
      ) : (
        <div className="space-y-5">
          {sweep.key !== sweepKey(s) && <Notice>{t('Settings have changed since this sweep. Run it again to update.')}</Notice>}
          {finding && <p className="max-w-[70ch] text-lg leading-snug font-medium">{finding}</p>}
          <Segmented hideLabel label={t('Measure')} value={shown} onChange={setMetric} options={options} />
          <AlgorithmLines
            data={sweep.points.map((p) => ({ level: p.level, sobel: p.cells.sobel[shown], prewitt: p.cells.prewitt[shown], canny: p.cells.canny[shown] }))}
            xKey="level" xLabel={gaussian ? t('Gaussian standard deviation, grey levels') : t('Corrupted pixels')} yLabel={names[shown]}
            format={(v) => (shown === 'density' ? pct(v) : v.toFixed(3))} xFormat={level} yDomain={shown === 'density' ? undefined : [0, 1]} />
          <DataTable caption={names[shown]}
            head={[gaussian ? t('Sigma') : t('Corrupted'), 'PSNR', ...ALGORITHMS.map((a) => <span key={a} className="inline-flex items-center gap-2"><AlgoMark a={a} />{ALGO_META[a].name}</span>)]}
            rows={sweep.points.map((p) => [level(p.level), p.psnr === null ? t('clean') : db(p.psnr), ...ALGORITHMS.map((a) => cell(p.cells[a]))])} />
          {shown === 'consistency' && <p className="text-sm text-dim">{t('1 means the same edges as on the clean image. This measures stability, not accuracy: a detector can be consistent and still wrong. Each value is the mean over three noise patterns, ± one standard deviation.')}</p>}
        </div>
      )}
    </Panel>
  )
}
