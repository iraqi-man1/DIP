import { useSyncExternalStore } from 'react'
import { ar } from './ar'

export type Lang = 'en' | 'ar'
export type Params = Record<string, string | number>
export type Translate = (text: string, params?: Params) => string

const KEY = 'edgelab.lang'
const listeners = new Set<() => void>()

// index.html sets the language before first paint. Without a document (tests), English is used.
let lang: Lang = typeof document !== 'undefined' && document.documentElement.lang === 'ar' ? 'ar' : 'en'

export const getLang = () => lang

export function setLang(next: Lang): void {
  lang = next
  document.documentElement.lang = next
  document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr'
  try {
    localStorage.setItem(KEY, next)
  } catch {
    // Storage may be blocked; the choice then lasts for this visit.
  }
  for (const f of listeners) f()
}

/** Used once, at the root, which remounts the pages when the language changes. */
export function useLang(): Lang {
  return useSyncExternalStore((f) => {
    listeners.add(f)
    return () => listeners.delete(f)
  }, getLang)
}

const fill = (text: string, params: Params | undefined, wrap: (v: string) => string) =>
  params ? text.replace(/\{(\w+)\}/g, (all, k: string) => (k in params ? wrap(String(params[k])) : all)) : text

export const english: Translate = (text, params) => fill(text, params, (v) => v)

/**
 * Isolates a value, so that Latin names and figures cannot reorder the Arabic around them.
 * Values without Arabic letters are forced left to right: 512×384 would otherwise show as 384×512.
 */
const isolate = (v: string) => `${/\p{Script=Arabic}/u.test(v) ? '\u2068' : '\u2066'}${v}\u2069`

export const arabic: Translate = (text, params) => fill(ar[text] ?? text, params, isolate)

/**
 * Translates interface text. The English text is the key, and {name} marks a value.
 * Call it while rendering, not in module constants; mark those with msg() instead.
 */
export const t: Translate = (text, params) => (lang === 'ar' ? arabic : english)(text, params)

export { msg } from './msg'

/** "A", "A and B" or "A, B and C". */
export const listOf = (items: string[]) =>
  items.length < 2 ? (items[0] ?? '') : t('{list} and {last}', { list: items.slice(0, -1).join(lang === 'ar' ? '، ' : ', '), last: items.at(-1)! })
