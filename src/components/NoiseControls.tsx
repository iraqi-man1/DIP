import { Dices } from 'lucide-react'
import { useWorkspace } from '@/store/workspace'
import { Button, Segmented, Slider } from './ui/controls'

export function NoiseControls() {
  const noise = useWorkspace((s) => s.noise)
  const setNoise = useWorkspace((s) => s.setNoise)
  return (
    <div className="space-y-3.5">
      <Segmented label="Noise type" value={noise.type} onChange={(type) => setNoise({ type })}
        options={[{ value: 'none', label: 'None' }, { value: 'gaussian', label: 'Gaussian' }, { value: 'saltPepper', label: 'Salt and pepper' }]} />
      {noise.type === 'gaussian' && <Slider label="Standard deviation" min={1} max={100} value={noise.sigma} onChange={(sigma) => setNoise({ sigma })} hint="Grey levels" />}
      {noise.type === 'saltPepper' && <Slider label="Corrupted pixels" min={0.5} max={50} step={0.5} unit="%" value={Number((noise.density * 100).toFixed(1))} onChange={(v) => setNoise({ density: v / 100 })} hint="Half black, half white" />}
      {noise.type !== 'none' && (
        <div className="flex items-center justify-between text-sm text-soft">
          <span>Pattern seed <span className="font-mono text-ink">{noise.seed}</span></span>
          <Button variant="ghost" onClick={() => setNoise({ seed: noise.seed + 1 })}><Dices size={15} />New pattern</Button>
        </div>
      )}
    </div>
  )
}
