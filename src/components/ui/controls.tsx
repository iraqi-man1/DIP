import { AlertTriangle, Info, LoaderCircle, X } from 'lucide-react'
import { t } from '@/lib/i18n'
import { type ButtonHTMLAttributes, type CSSProperties, type ReactNode, useEffect, useId, useState } from 'react'

export function Button({ variant = 'quiet', className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'quiet' | 'ghost' }) {
  const look = {
    primary: 'bg-accent text-ground hover:bg-accent-strong',
    quiet: 'border border-line bg-raised text-ink hover:border-dim',
    ghost: 'text-soft hover:bg-raised hover:text-ink',
  }[variant]
  return <button type="button" {...rest} className={`inline-flex min-h-9 items-center justify-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-45 ${look} ${className}`} />
}

export function Panel({ title, actions, children, className = '' }: { title?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 rounded-lg border border-line bg-panel ${className}`}>
      {title && (
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5">
          <h2 className="text-base">{title}</h2>
          {actions}
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  )
}

interface SliderProps {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  hint?: string
  tint?: string
  disabled?: boolean
  onChange: (v: number) => void
}

/** Range input paired with a number field, so values can be dragged or typed. */
export function Slider({ label, value, min, max, step = 1, unit, hint, tint, disabled, onChange }: SliderProps) {
  const id = useId()
  const [draft, setDraft] = useState<string | null>(null)
  const commit = () => {
    if (draft === null) return
    const n = Number(draft)
    if (draft.trim() && Number.isFinite(n)) onChange(Number((Math.round(Math.min(max, Math.max(min, n)) / step) * step).toFixed(4)))
    setDraft(null)
  }
  const style = { '--fill': `${(100 * (value - min)) / (max - min)}%`, '--tint': tint } as CSSProperties
  return (
    <div className={disabled ? 'opacity-50' : ''}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm text-soft">{label}</label>
        <span className="flex items-center gap-1 text-dim">
          <input
            dir="ltr" aria-label={t('{label}, exact value', { label })} inputMode="decimal" disabled={disabled}
            className="w-14 rounded border border-line bg-ground px-1.5 py-0.5 text-right font-mono text-[13px] text-ink"
            value={draft ?? String(value)}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => e.key === 'Enter' && commit()}
          />
          {unit && <span className="text-xs">{unit}</span>}
        </span>
      </div>
      <input id={id} type="range" className="range" style={style} min={min} max={max} step={step} value={value} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} />
      {hint && <p className="text-xs text-dim">{hint}</p>}
    </div>
  )
}

export function Segmented<T extends string | number>({ label, options, value, onChange, hideLabel }: {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
  hideLabel?: boolean
}) {
  const name = useId()
  return (
    <fieldset className="min-w-0">
      <legend className={hideLabel ? 'sr-only' : 'mb-1 text-sm text-soft'}>{label}</legend>
      <div className="flex w-fit max-w-full flex-wrap rounded-md border border-line bg-ground p-0.5">
        {options.map((o) => (
          <label key={o.value} className={`cursor-pointer rounded px-2.5 py-1 text-sm transition-colors has-focus-visible:outline-2 has-focus-visible:outline-accent ${o.value === value ? 'bg-raised text-ink' : 'text-dim hover:text-ink'}`}>
            <input type="radio" className="sr-only" name={name} checked={o.value === value} onChange={() => onChange(o.value)} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-sm text-soft">
      <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-accent" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}{hint && <span className="block text-xs text-dim">{hint}</span>}</span>
    </label>
  )
}

export function Notice({ kind = 'info', children, onDismiss }: { kind?: 'info' | 'error'; children: ReactNode; onDismiss?: () => void }) {
  const Icon = kind === 'error' ? AlertTriangle : Info
  return (
    <div role={kind === 'error' ? 'alert' : undefined} className={`flex animate-rise items-start gap-2.5 rounded-md border px-3 py-2.5 text-sm ${kind === 'error' ? 'border-danger/50 bg-danger/10 text-ink' : 'border-line bg-raised text-soft'}`}>
      <Icon size={16} className={`mt-0.5 shrink-0 ${kind === 'error' ? 'text-danger' : 'text-accent'}`} aria-hidden="true" />
      <div className="min-w-0 flex-1 break-words">{children}</div>
      {onDismiss && <button aria-label={t('Dismiss')} className="p-0.5 text-dim hover:text-ink" onClick={onDismiss}><X size={16} /></button>}
    </div>
  )
}

export function Spinner({ label, size = 18 }: { label: string; size?: number }) {
  return (
    <span role="status" className="inline-flex items-center gap-2 text-sm text-soft">
      <LoaderCircle size={size} className="animate-spin text-accent" aria-hidden="true" />
      {label}
    </span>
  )
}

/** Runs an export, showing progress on the button and any failure beside it. */
export function useAction() {
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const run = async (name: string, fn: () => void | Promise<void>) => {
    setBusy(name)
    setError(null)
    try {
      await fn()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(null)
    }
  }
  return { busy, error, run, clear: () => setError(null) }
}

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title === 'EdgeLab' ? title : `${title} | EdgeLab`
  }, [title])
}

export function PageHead({ title, children, actions }: { title: string; children?: ReactNode; actions?: ReactNode }) {
  usePageTitle(title)
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl">{title}</h1>
        {children && <p className="mt-2 max-w-[68ch] text-soft">{children}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}
