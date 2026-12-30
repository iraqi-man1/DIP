import { describe, expect, it } from 'vitest'
import { addNoise, psnr } from '@/lib/cv/noise'
import { mean, sampleSd } from '@/lib/cv/stats'
import { buildGroundTruth, downscaleMask } from '@/lib/image/groundTruth'
import { sniffImageType } from '@/lib/image/load'
import { createTestChart } from '@/lib/image/testChart'

const flat = (n: number) => new Uint8ClampedArray(n * 4).fill(128)
const red = (p: Uint8ClampedArray) => Array.from({ length: p.length / 4 }, (_, i) => p[i * 4]!)
const base = { sigma: 20, density: 0.1, seed: 3 }

describe('noise', () => {
  it('Gaussian noise has the requested mean and standard deviation', () => {
    const v = red(addNoise(flat(100_000), { ...base, type: 'gaussian' }))
    expect(mean(v)).toBeCloseTo(128, 0)
    expect(Math.abs(sampleSd(v) - 20)).toBeLessThan(0.3)
  })
  it('salt and pepper corrupts the requested share, half black and half white', () => {
    const v = red(addNoise(flat(100_000), { ...base, type: 'saltPepper' }))
    expect(v.filter((x) => x === 0).length / v.length).toBeCloseTo(0.05, 2)
    expect(v.filter((x) => x === 255).length / v.length).toBeCloseTo(0.05, 2)
  })
  it('is reproducible per seed and leaves the input and alpha alone', () => {
    const src = flat(500)
    const a = addNoise(src, { ...base, type: 'gaussian' })
    expect(addNoise(src, { ...base, type: 'gaussian' })).toEqual(a)
    expect(addNoise(src, { ...base, type: 'gaussian', seed: 4 })).not.toEqual(a)
    expect(src).toEqual(flat(500))
    expect(a[3]).toBe(128)
  })
  it('PSNR matches its definition', () => {
    expect(psnr(Uint8Array.of(10, 10), Uint8Array.of(10, 10))).toBeNull()
    expect(psnr(Uint8Array.of(0), Uint8Array.of(255))).toBe(0)
  })
})

describe('ground truth validation', () => {
  const map = (edge: number, bg: number) => Uint8Array.from({ length: 100 }, (_, i) => (i < 10 ? edge : bg))
  it('accepts either polarity', () => {
    expect(buildGroundTruth(map(255, 0), 'auto')).toMatchObject({ polarity: 'lightEdges', edgePixels: 10 })
    expect(buildGroundTruth(map(0, 255), 'auto')).toMatchObject({ polarity: 'darkEdges', edgePixels: 10 })
  })
  it('rejects photographs, blank images and the wrong polarity', () => {
    expect(() => buildGroundTruth(Uint8Array.from({ length: 256 }, (_, i) => i), 'auto')).toThrow(/does not look like an edge map/)
    expect(() => buildGroundTruth(new Uint8Array(100), 'auto')).toThrow(/no edge pixels/)
    expect(() => buildGroundTruth(map(255, 0), 'darkEdges')).toThrow(/polarity/)
  })
  it('keeps one-pixel edges when reducing', () => {
    const m = new Uint8Array(64)
    m[9] = 255
    expect([...downscaleMask(m, 8, 8, 4, 4)].filter(Boolean)).toHaveLength(1)
  })
})

it('recognises files by signature', () => {
  expect(sniffImageType(Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))).toBe('png')
  expect(sniffImageType(Uint8Array.of(0xff, 0xd8, 0xff, 0xe0))).toBe('jpeg')
  expect(sniffImageType(Uint8Array.of(0x47, 0x49, 0x46))).toBeNull()
})

it('every edge in the test chart separates pixels of different intensity', () => {
  const { width: w, rgba, mask } = createTestChart()
  mask.forEach((v, i) => {
    if (v) expect(Math.max(Math.abs(rgba[i * 4]! - rgba[(i + 1) * 4]!), Math.abs(rgba[i * 4]! - rgba[(i + w) * 4]!))).toBeGreaterThanOrEqual(5)
  })
})
