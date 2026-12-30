export type Theme = 'dark' | 'light'

const KEY = 'edgelab.theme'

export const currentTheme = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

/** index.html applies the stored theme before first paint; this handles later changes. */
export function setTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#eef3f7' : '#0b1622')
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    // Storage may be blocked; the theme then lasts for this visit.
  }
}
