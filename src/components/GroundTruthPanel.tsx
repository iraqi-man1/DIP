import { Trash2 } from 'lucide-react'
import { useMemo } from 'react'
import { int } from '@/lib/format'
import { grayToImageData } from '@/lib/image/render'
import { useWorkspace } from '@/store/workspace'
import { FileButton } from './ImageIntake'
import { Button, Notice, Panel, Segmented, Slider } from './ui/controls'
import { PixelCanvas } from './viewer'

export function GroundTruthPanel() {
  const { truth, image, tolerance, truthError, loadTruth, removeTruth, setPolarity, setTolerance } = useWorkspace()
  const picture = useMemo(() => (truth && image ? grayToImageData(truth.mask, image.width, image.height) : null), [truth, image])
  if (!image) return null
  return (
    <Panel title="Ground truth" actions={truth && <Button variant="ghost" onClick={removeTruth}><Trash2 size={15} />Remove</Button>}>
      <div className="space-y-4">
        {truthError && <Notice kind="error" onDismiss={() => useWorkspace.setState({ truthError: null })}>{truthError}</Notice>}
        {truth && picture ? (
          <>
            <div className="overflow-hidden rounded-md border border-line" style={{ aspectRatio: `${image.width} / ${image.height}` }}><PixelCanvas image={picture} label="Ground-truth edge map" /></div>
            <p className="text-sm break-words text-soft">{truth.name}, {int(truth.edgePixels)} edge pixels</p>
            {truth.source && (
              <Segmented label="Edges are drawn in" value={truth.resolved} onChange={setPolarity} options={[{ value: 'lightEdges', label: 'White' }, { value: 'darkEdges', label: 'Black' }]} />
            )}
            <Slider label="Match tolerance" min={0} max={5} unit="px" value={tolerance} onChange={setTolerance} hint="How far a detection may lie from the true edge and still count" />
          </>
        ) : (
          <>
            <p className="text-sm text-soft">
              Precision, recall and F1 need a reference. Upload a black and white edge map of {image.originalWidth}×{image.originalHeight} pixels, drawn for this image.
            </p>
            <FileButton label="Upload ground truth" onFile={(f) => void loadTruth(f)} />
          </>
        )}
      </div>
    </Panel>
  )
}
