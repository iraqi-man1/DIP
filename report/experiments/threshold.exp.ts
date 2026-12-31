import { it } from 'vitest'
import { getCv } from '~tests/cv'
import { aggregate, chartGray, noiseOf, runVariant, save, score, SEEDS, truthMat, VARIANTS } from './common'

// Grey levels: 2 to 100 in steps of 2, then to 300 in steps of 10.
const THRESHOLDS = [...Array.from({ length: 50 }, (_, i) => 2 + 2 * i), ...Array.from({ length: 20 }, (_, i) => 110 + 10 * i)]
// Thresholds are chosen on 10 noise patterns and scored on 10 others, so the tuned score is not
// flattered by choosing and testing on the same data. The clean chart has only one pattern.
const TUNE = SEEDS.slice(0, 10)
const TEST = SEEDS.slice(10)

for (const [name, type, level] of [['clean', 'gaussian', 0], ['gaussian20', 'gaussian', 20], ['gaussian40', 'gaussian', 40], ['salt5', 'saltPepper', 0.05]] as const)
  it(`threshold sweep ${name}`, async () => {
    const cv = await getCv()
    const truth = truthMat(cv)
    const evalAt = (v: (typeof VARIANTS)[number], t: number, grays: any[]) =>
      aggregate(grays.map((g) => { const e = runVariant(cv, g, v, t); const s = score(cv, e, truth); e.delete(); return s }))
    const tune = (level ? TUNE : [1]).map((s) => chartGray(cv, noiseOf(type, level, s)))
    const test = (level ? TEST : [1]).map((s) => chartGray(cv, noiseOf(type, level, s)))
    save(`threshold_${name}`, Object.fromEntries(VARIANTS.map((v) => {
      const curve = THRESHOLDS.map((t) => ({ t, ...evalAt(v, t, tune) }))
      const best = curve.reduce((a, b) => ((b.f1.mean ?? 0) > (a.f1.mean ?? 0) ? b : a)).t
      return [v, { best, test: evalAt(v, best, test), curve: curve.map((c) => ({ t: c.t, f1: c.f1.mean, p: c.p.mean, r: c.r.mean })) }]
    })))
  })
