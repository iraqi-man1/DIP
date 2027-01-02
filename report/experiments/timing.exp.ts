import { cpus } from 'node:os'
import { it } from 'vitest'
import { Engine } from '@/lib/cv/engine'
import { DEFAULT_NOISE, DEFAULT_SETTINGS } from '@/lib/defaults'
import { getCv } from '~tests/cv'
import { loadPhoto, save } from './common'

// Run alone (TIMING=1), so that no other experiment competes for the processor.
it.runIf(process.env.TIMING)('time against image size', async () => {
  const engine = new Engine(await getCv())
  engine.setImage(loadPhoto('camera'))
  const points = engine.benchmark({ settings: DEFAULT_SETTINGS, noise: DEFAULT_NOISE, scales: [0.25, 0.5, 1, 2, 4], repeats: 50 })
  save('timing', { cpu: cpus()[0]!.model, cores: cpus().length, node: process.version, points })
})
