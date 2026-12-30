import { FileArchive, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FileButton, ImageIntake, SampleButtons, useImageDrop } from '@/components/ImageIntake'
import { NoiseControls } from '@/components/NoiseControls'
import { ParameterPanel } from '@/components/ParameterPanel'
import { BeforeAfter, OneRow, SideBySide, ViewerToolbar } from '@/components/ResultPanes'
import { Button, Notice, PageHead, Segmented, Spinner, useAction } from '@/components/ui/controls'
import { ViewerProvider } from '@/components/viewer'
import { WorkspaceStatus } from '@/components/WorkspaceStatus'
import { downloadAll } from '@/lib/export/download'
import type { ResultView } from '@/lib/image/render'
import { useWorkspace } from '@/store/workspace'

type Layout = 'grid' | 'row' | 'slider'

export function Studio() {
  const { image, loadFile, reset, loadingImage, results } = useWorkspace()
  const [view, setView] = useState<ResultView>('edges')
  const [layout, setLayout] = useState<Layout>('grid')
  const { over, handlers } = useImageDrop()
  const action = useAction()
  const complete = Object.keys(results).length === 3

  return (
    <div className="mx-auto max-w-[1560px] px-4 py-6 md:px-6">
      <PageHead title="Image studio" actions={image && (
        <>
          <Button onClick={() => reset()}><RotateCcw size={15} />Reset all settings</Button>
          <Button variant="primary" disabled={!complete || action.busy !== null} onClick={() => void action.run('zip', () => downloadAll(useWorkspace.getState()))}>
            <FileArchive size={16} />{action.busy ? 'Preparing' : 'Download all'}
          </Button>
        </>
      )} />
      <WorkspaceStatus />
      {action.error && <div className="mb-4"><Notice kind="error" onDismiss={action.clear}>{action.error}</Notice></div>}
      {!image ? <ImageIntake /> : (
        <div className="grid items-start gap-5 lg:grid-cols-[310px_minmax(0,1fr)]">
          <div className="order-2 space-y-4 lg:sticky lg:top-[4.5rem] lg:order-1 lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto">
            <section className="space-y-3 rounded-lg border border-line bg-panel p-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="min-w-0 truncate text-base" title={image.name}>{image.name}</h2>
                {loadingImage ? <Spinner label="Opening" size={15} /> : <FileButton label="Replace" onFile={(f) => void loadFile(f)} />}
              </div>
              <SampleButtons />
            </section>
            <ParameterPanel />
            <section className="rounded-lg border border-line bg-panel p-4">
              <h2 className="mb-3 text-base">Noise</h2>
              <NoiseControls />
            </section>
          </div>
          <div {...handlers} className="relative order-1 min-w-0 lg:order-2">
            <ViewerProvider key={image.id}>
              <ViewerToolbar view={view} onView={setView}>
                <Segmented hideLabel label="Layout" value={layout} onChange={setLayout}
                  options={[{ value: 'grid', label: 'Grid' }, { value: 'row', label: 'Side by side' }, { value: 'slider', label: 'Before / after' }]} />
              </ViewerToolbar>
              {layout === 'grid' ? <SideBySide view={view} /> : layout === 'row' ? <OneRow view={view} /> : <BeforeAfter view={view} />}
            </ViewerProvider>
            <p className="mt-3 text-sm text-dim">
              Pinch, double-click, or hold Ctrl or ⌘ and scroll to zoom. All panes move together. <Link to="/compare" className="text-accent underline-offset-4 hover:underline">See the measurements</Link>
            </p>
            {over && <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center rounded-lg border-2 border-dashed border-accent bg-ground/85 text-xl font-medium">Drop to replace the image</div>}
          </div>
        </div>
      )}
    </div>
  )
}
