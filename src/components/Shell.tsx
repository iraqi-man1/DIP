import { Menu, Moon, Sun, X } from 'lucide-react'
import { type ReactNode, useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { currentTheme, setTheme } from '@/lib/theme'

const LINKS = [
  { to: '/', label: 'Overview' },
  { to: '/studio', label: 'Studio' },
  { to: '/compare', label: 'Comparison' },
  { to: '/noise', label: 'Noise test' },
  { to: '/history', label: 'History' },
  { to: '/learn', label: 'Learn' },
]

export function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [theme, setThemeState] = useState(currentTheme)
  const { pathname } = useLocation()
  const next = theme === 'dark' ? 'light' : 'dark'
  useEffect(() => setOpen(false), [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }} className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-accent focus:p-3 focus:text-ground">Skip to content</a>
      <header className="sticky top-0 z-40 border-b border-line bg-ground">
        <div className="mx-auto flex h-14 max-w-[1560px] items-center gap-3 px-4 md:gap-8 md:px-6">
          <Link to="/" className="flex items-center gap-2.5 text-lg font-semibold [font-stretch:115%]">
            <svg viewBox="0 0 32 20" className="h-5 w-8" aria-hidden="true">
              <path d="M2 16h9c4 0 4-12 8-12h11" fill="none" stroke="var(--color-accent)" strokeWidth="3" strokeLinecap="round" />
            </svg>
            EdgeLab
          </Link>
          <nav aria-label="Main" className={`${open ? 'flex' : 'hidden'} absolute inset-x-0 top-14 flex-col border-b border-line bg-ground p-2 md:static md:flex md:flex-row md:gap-1 md:border-0 md:p-0`}>
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'}
                className={({ isActive }) => `rounded-md px-3 py-2.5 text-[15px] transition-colors md:py-1.5 ${isActive ? 'bg-raised text-ink' : 'text-soft hover:text-ink'}`}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <button className="ml-auto rounded-md p-2 text-soft transition-colors hover:bg-raised hover:text-ink" aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`}
            onClick={() => { setTheme(next); setThemeState(next) }}>
            {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          <button className="p-2 md:hidden" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="flex-1 outline-none">{children}</main>
      <footer className="border-t border-line px-4 py-6 md:px-6">
        <p className="mx-auto max-w-[1560px] text-sm text-dim">Images are processed in this browser with OpenCV.js and are never uploaded.</p>
      </footer>
    </div>
  )
}
