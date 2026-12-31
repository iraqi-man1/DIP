import { getLang, msg, t } from '@/lib/i18n'
import type { ComponentType } from 'react'
import { Link, Navigate, NavLink, useParams } from 'react-router-dom'
import { usePageTitle } from '@/components/ui/controls'
import * as english from './topics'
import * as arabicTopics from './topics.ar'

const TOPICS: { slug: string; title: string; body: keyof typeof english }[] = [
  { slug: 'edge-detection', title: msg('What is edge detection?'), body: 'EdgeDetection' },
  { slug: 'sobel', title: msg('How Sobel works'), body: 'SobelPage' },
  { slug: 'prewitt', title: msg('How Prewitt works'), body: 'PrewittPage' },
  { slug: 'canny', title: msg('How Canny works'), body: 'CannyPage' },
  { slug: 'choosing', title: msg('Strengths and weaknesses'), body: 'ChoosingPage' },
  { slug: 'applications', title: msg('Real-world applications'), body: 'Applications' },
]

export function Learn() {
  const { topic } = useParams()
  const index = TOPICS.findIndex((x) => x.slug === topic)
  usePageTitle(t(TOPICS[index]?.title ?? 'Learn'))
  if (index < 0) return <Navigate to="/learn/edge-detection" replace />
  const { title, body } = TOPICS[index]!
  const Body: ComponentType = (getLang() === 'ar' ? arabicTopics : english)[body]
  const next = TOPICS[index + 1]
  return (
    <div className="mx-auto grid max-w-[1240px] gap-x-12 gap-y-6 grid-cols-[minmax(0,1fr)] px-4 py-8 md:px-6 lg:grid-cols-[220px_minmax(0,1fr)]">
      <nav aria-label={t('Topics')} className="min-w-0 self-start lg:sticky lg:top-22">
        <ul className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:pb-0">
          {TOPICS.map((entry) => (
            <li key={entry.slug} className="shrink-0">
              <NavLink to={`/learn/${entry.slug}`} className={({ isActive }) => `block rounded-md px-3 py-2 text-sm transition-colors ${isActive ? 'bg-raised text-ink' : 'text-soft hover:text-ink'}`}>{t(entry.title)}</NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <article className="prose-lab min-w-0">
        <h1 className="text-3xl sm:text-4xl">{t(title)}</h1>
        <Body />
        <div className="mt-12 border-t border-line pt-6">
          {next
            ? <Link to={`/learn/${next.slug}`} className="inline-flex items-center gap-2 text-lg font-medium text-accent underline-offset-4 hover:underline">{t('Next: {title}', { title: t(next.title) })}</Link>
            : <Link to="/studio" className="inline-flex items-center gap-2 text-lg font-medium text-accent underline-offset-4 hover:underline">{t('Try it in the studio')}</Link>}
        </div>
      </article>
    </div>
  )
}
