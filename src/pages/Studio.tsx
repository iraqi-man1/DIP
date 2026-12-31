import { FileArchive, Presentation as PresentIcon, RotateCcw, ScanSearch } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AgreementView } from '@/components/AgreementView'
import { FileButton, ImageIntake, SampleButtons, useImageDrop } from '@/components/ImageIntake'
import { Lens } from '@/components/Lens'
import { NoiseControls } from '@/components/NoiseControls'
import { ParameterPanel } from '@/components/ParameterPanel'
import { Presentation } from '@/components/Presentation'
import { BeforeAfter, OneRow, SideBySide, ViewerToolbar } from '@/components/ResultPanes'
import { Button, Notice, PageHead, Segmented, Spinner, useAction } from '@/components/ui/controls'
import { ViewerProvider } from '@/components/viewer'
import { WorkspaceStatus } from '@/components/WorkspaceStatus'
import { downloadAll } from '@/lib/export/download'
import type { ResultView } from '@/lib/image/render'
import { t } from '@/lib/i18n'
import { useWorkspace } from '@/store/workspace'

type Layout = 'grid' | 'row' | 'slider' | 'agreement'

export function Studio() {
  const { image, loadFile, reset, loadingImage, results } = useWorkspace()
  const [view, setView] = useState<ResultView>('edges')
  const [layout, setLayout] = useState<Layout>('grid')
  const [lens, setLens] = useState(false)
  const [presenting, setPresenting] = useState(false)
  const { over, handlers } = useImageDrop()
  const action = useAction()
  const complete = Object.keys(results).length === 3

  return (
    <div className="mx-auto max-w-[1560px] px-4 py-5 md:px-6">
      {/* The title gives up its space once there are pictures to show. */}
      <div className={image ? 'sr-only' : undefined}><PageHead title={t('Image studio')} /></div>
      <WorkspaceStatus />
      {action.error && <div className="mb-4"><Notice kind="error" onDismiss={action.clear}>{action.error}</Notice></div>}
      {!image ? <ImageIntake /> : (
        <div className="grid items-start gap-5 lg:grid-cols-[310px_minmax(0,1fr)]">
          <div className="order-2 space-y-4 lg:sticky lg:top-[4.5rem] lg:order-1 lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto">
            <section className="space-y-3 rounded-lg border border-line bg-panel p-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="min-w-0 truncate text-base" title={t(image.name)}>{t(image.name)}</h2>
                {loadingImage ? <Spinner label={t('Opening')} size={15} /> : <FileButton label={t('Replace')} onFile={(f) => void loadFile(f)} />}
              </div>
              <SampleButtons />
              <div className="flex flex-wrap gap-2 border-t border-line pt-3">
                <Button variant="primary" disabled={!complete || action.busy !== null} onClick={() => void action.run('zip', () => downloadAll(useWorkspace.getState()))}>
                  <FileArchive size={16} />{action.busy ? t('Preparing') : t('Download all')}
                </Button>
                <Button onClick={() => reset()}><RotateCcw size={15} />{t('Reset all')}</Button>
              </div>
            </section>
            <ParameterPanel />
            <section className="rounded-lg border border-line bg-panel p-4">
              <h2 className="mb-3 text-base">{t('Noise')}</h2>
              <NoiseControls />
            </section>
          </div>
          <div {...handlers} className="relative order-1 min-w-0 lg:order-2">
            <ViewerProvider key={image.id}>
              <ViewerToolbar view={view} onView={setView} hideView={layout === 'agreement'} tools={
                <>
                  <Button variant={lens ? 'quiet' : 'ghost'} aria-pressed={lens} onClick={() => setLens(!lens)}><ScanSearch size={16} />{t('Lens')}</Button>
                  <Button disabled={!complete} onClick={() => setPresenting(true)}><PresentIcon size={16} />{t('Present')}</Button>
                </>
              }>
                <Segmented hideLabel label={t('Layout')} value={layout} onChange={setLayout}
                  options={[{ value: 'grid', label: t('Grid') }, { value: 'row', label: t('Side by side') }, { value: 'slider', label: t('Before / after') }, { value: 'agreement', label: t('Agreement') }]} />
              </ViewerToolbar>
              {layout === 'grid' ? <SideBySide view={view} /> : layout === 'row' ? <OneRow view={view} /> : layout === 'slider' ? <BeforeAfter view={view} /> : <AgreementView />}
              {lens && <Lens view={view} />}
            </ViewerProvider>
            <p className="mt-3 text-sm text-dim">
              {t('Pinch, double-click, or hold Ctrl or ⌘ and scroll to zoom. All panes move together.')}{' '}<Link to="/compare" className="text-accent underline-offset-4 hover:underline">{t('See the measurements')}</Link>
            </p>
            {over && <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center rounded-lg border-2 border-dashed border-accent bg-ground/85 text-xl font-medium">{t('Drop to replace the image')}</div>}
          </div>
        </div>
      )}
      {presenting && <Presentation initialView={view} onClose={() => setPresenting(false)} />}
    </div>
  )
}
