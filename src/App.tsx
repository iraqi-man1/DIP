import { t, useLang } from '@/lib/i18n'
import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ErrorBoundary } from './components/ErrorBoundary'
import { Shell } from './components/Shell'
import { Spinner } from './components/ui/controls'
import { Dashboard } from './pages/Dashboard'

const Studio = lazy(() => import('./pages/Studio').then((m) => ({ default: m.Studio })))
const Compare = lazy(() => import('./pages/Compare').then((m) => ({ default: m.Compare })))
const Noise = lazy(() => import('./pages/Noise').then((m) => ({ default: m.Noise })))
const History = lazy(() => import('./pages/History').then((m) => ({ default: m.History })))
const Learn = lazy(() => import('./pages/learn/Learn').then((m) => ({ default: m.Learn })))

export function App() {
  const { pathname } = useLocation()
  const lang = useLang()
  useEffect(() => {
    // Braces matter: newer browsers return a promise here, which React would call as a cleanup.
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return (
    <Shell key={lang}>
      <ErrorBoundary key={pathname}>
        <Suspense fallback={<div className="grid min-h-[60vh] place-items-center"><Spinner label={t('Loading page')} /></div>}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/studio" element={<Studio />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/noise" element={<Noise />} />
            <Route path="/history" element={<History />} />
            <Route path="/learn" element={<Navigate to="/learn/edge-detection" replace />} />
            <Route path="/learn/:topic" element={<Learn />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </Shell>
  )
}
