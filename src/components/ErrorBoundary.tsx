import { t } from '@/lib/i18n'
import { Component, type ReactNode } from 'react'

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="mx-auto max-w-xl px-4 py-24">
        <h1 className="text-2xl">{t('This page stopped working')}</h1>
        <p className="mt-3 text-soft">{this.state.error.message}</p>
        <button className="mt-6 rounded-md bg-accent px-4 py-2 font-medium text-ground" onClick={() => location.reload()}>{t('Reload the page')}</button>
      </div>
    )
  }
}
