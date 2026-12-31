import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { ar } from '@/lib/ar'
import { arabic, english } from '@/lib/i18n'

const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f) && !/(^|\/)ar\.ts$/.test(f))

/** Every literal passed to t() or msg(), including both sides of a conditional passed to t(). */
const keys = new Set<string>()
for (const f of files) {
  for (const m of readFileSync(join('src', f), 'utf8').matchAll(/\b(?:t|msg)\(\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")/g)) {
    keys.add(m[1]!.slice(1, -1).replace(/\\(.)/g, '$1'))
  }
}
const slots = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()

it('every interface text has an Arabic translation', () => {
  expect(keys.size).toBeGreaterThan(200)
  expect([...keys].filter((k) => !ar[k])).toEqual([])
})
it('no translation is left over from removed text', () => {
  expect(Object.keys(ar).filter((k) => !keys.has(k))).toEqual([])
})
it('translations keep the same placeholders', () => {
  for (const [k, v] of Object.entries(ar)) expect([k, slots(v)]).toEqual([k, slots(k)])
})
it('values are isolated from the surrounding Arabic', () => {
  expect(english('How {name} works', { name: 'Sobel' })).toBe('How Sobel works')
  expect(arabic('How {name} works', { name: 'Sobel' })).toContain('\u2066Sobel\u2069')
  expect(arabic('Next: {title}', { title: 'المقارنة' })).toContain('\u2068المقارنة\u2069')
})
it('dimensions cannot be reversed by right-to-left text', () => {
  // Any product such as 512×384 or {w}×{h} must sit inside a left-to-right isolate.
  for (const v of Object.values(ar)) expect(v.replace(/\u2066[^\u2069]*\u2069/g, '')).not.toMatch(/[\d}]×[\d{]/)
})
