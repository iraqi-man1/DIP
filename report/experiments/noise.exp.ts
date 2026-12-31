import { expect, it } from 'vitest'
import { EXAMPLE_F1 } from '@/lib/overviewFacts'
import { getCv } from '~tests/cv'
import { aggregate, chart, chartGray, GAUSS, noiseOf, runVariant, SALT, save, savePng, score, SEEDS, truthMat, VARIANTS } from './common'

for (const [type, levels] of [['gaussian', GAUSS], ['saltPepper', SALT]] as const)
  it.concurrent(`noise sweep ${type}`, async () => {
    const cv = await getCv()
    const truth = truthMat(cv)
    const out = levels.map((level) => {
      const seeds = level === 0 ? [1] : SEEDS
      const rows = Object.fromEntries(VARIANTS.map((v) => [v, [] as ReturnType<typeof score>[]]))
      for (const seed of seeds) {
        const gray = chartGray(cv, noiseOf(type, level, seed))
        if (seed === 1 && (level === 0 || level === 20 || level === 0.05)) savePng(`chart_${type}_${level}`, gray.data, chart.width, chart.height)
        for (const v of VARIANTS) {
          const e = runVariant(cv, gray, v)
          rows[v]!.push(score(cv, e, truth))
          if (seed === 1 && (level === 0 || level === 20 || level === 0.05)) savePng(`chart_${type}_${level}_${v}`, e.data, chart.width, chart.height)
          e.delete()
        }
        gray.delete()
      }
      // Same seed and settings as the example stored in the site: must reproduce its numbers.
      for (const a of ['sobel', 'prewitt', 'canny'] as const) {
        if (level === 0) expect(rows[a]![0]!.f1.toFixed(2)).toBe(EXAMPLE_F1[a].clean.toFixed(2))
        if (type === 'gaussian' && level === 20) expect(rows[a]![0]!.f1.toFixed(2)).toBe(EXAMPLE_F1[a].noisy.toFixed(2))
      }
      return { level, ...Object.fromEntries(VARIANTS.map((v) => [v, aggregate(rows[v]!)])) }
    })
    save(`noise_${type}`, out)
  })
