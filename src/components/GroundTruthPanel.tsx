import { Trash2 } from 'lucide-react'
import { useMemo } from 'react'
import { int } from '@/lib/format'
import { grayToImageData } from '@/lib/image/render'
import { useWorkspace } from '@/store/workspace'
import { FileButton } from './ImageIntake'
import { Button, Notice, Panel, Segmented, Slider } from './ui/controls'
import { t } from '@/lib/i18n'
import { PixelCanvas } from './viewer'

export function GroundTruthPanel() {
  const { truth, image, tolerance, truthError, loadTruth, removeTruth, setPolarity, setTolerance } = useWorkspace()
  const picture = useMemo(() => (truth && image ? grayToImageData(truth.mask, image.width, image.height) : null), [truth, image])
  if (!image) return null
  return (
    <Panel title={t('Ground truth')} actions={truth && <Button variant="ghost" onClick={removeTruth}><Trash2 size={15} />{t('Remove')}</Button>}>
      <div className="space-y-4">
        {truthError && <Notice kind="error" onDismiss={() => useWorkspace.setState({ truthError: null })}>{truthError}</Notice>}
        {truth && picture ? (
          <>
            <div className="overflow-hidden rounded-md border border-line" style={{ aspectRatio: `${image.width} / ${image.height}` }}><PixelCanvas image={picture} label={t('Ground-truth edge map')} /></div>
            <p className="text-sm break-words text-soft">{t('{name}, {n} edge pixels', { name: t(truth.name), n: int(truth.edgePixels) })}</p>
            {truth.source && (
              <Segmented label={t('Edges are drawn in')} value={truth.resolved} onChange={setPolarity} options={[{ value: 'lightEdges', label: t('White') }, { value: 'darkEdges', label: t('Black') }]} />
            )}
            <Slider label={t('Match tolerance')} min={0} max={5} unit={t('px')} value={tolerance} onChange={setTolerance} hint={t('How far a detection may lie from the true edge and still count')} />
          </>
        ) : (
          <>
            <p className="text-sm text-soft">
              {t('Precision, recall and F1 need a reference. Upload a black and white edge map of {w}×{h} pixels, drawn for this image.', { w: image.originalWidth, h: image.originalHeight })}
            </p>
            <FileButton label={t('Upload ground truth')} onFile={(f) => void loadTruth(f)} />
          </>
        )}
      </div>
    </Panel>
  )
}
