import { t } from '@/lib/i18n'
import { createContext, type ReactNode, use, useCallback, useEffect, useMemo, useRef, useState } from 'react'

interface View {
  scale: number
  /** Offset of the visible window, in units of the pane size. */
  ox: number
  oy: number
}

/** Pointer position in image pixels, and on screen for anything that follows it. */
interface Cursor {
  x: number
  y: number
  clientX: number
  clientY: number
}

interface Viewer {
  view: View
  cursor: Cursor | null
  setCursor: (c: Cursor | null) => void
  zoomAt: (factor: number, px?: number, py?: number) => void
  pan: (dx: number, dy: number) => void
  fit: () => void
}

export const MAX_ZOOM = 32
const Context = createContext<Viewer | null>(null)

/** Shares zoom, pan and pointer position, so linked panes always show the same region. */
export function ViewerProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<View>({ scale: 1, ox: 0, oy: 0 })
  const [cursor, setCursor] = useState<Viewer['cursor']>(null)
  const value = useMemo<Viewer>(() => {
    const clamp = (v: View): View => ({
      scale: v.scale,
      ox: Math.min(v.scale - 1, Math.max(0, v.ox)),
      oy: Math.min(v.scale - 1, Math.max(0, v.oy)),
    })
    return {
      view, cursor, setCursor,
      zoomAt: (factor, px = 0.5, py = 0.5) =>
        setView((v) => {
          const scale = Math.min(MAX_ZOOM, Math.max(1, v.scale * factor))
          const k = scale / v.scale
          return clamp({ scale, ox: (v.ox + px) * k - px, oy: (v.oy + py) * k - py })
        }),
      pan: (dx, dy) => setView((v) => clamp({ ...v, ox: v.ox - dx, oy: v.oy - dy })),
      fit: () => setView({ scale: 1, ox: 0, oy: 0 }),
    }
  }, [view, cursor])
  return <Context value={value}>{children}</Context>
}

export function useViewer(): Viewer {
  const v = use(Context)
  if (!v) throw new Error('useViewer needs a ViewerProvider')
  return v
}

export function PixelCanvas({ image, className = '', label }: { image: ImageData; className?: string; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!
    if (c.width !== image.width || c.height !== image.height) {
      c.width = image.width
      c.height = image.height
    }
    c.getContext('2d')!.putImageData(image, 0, 0)
  }, [image])
  return <canvas ref={ref} role="img" aria-label={label} className={`block h-full w-full ${className}`} />
}

/** One zoomable surface. Children are drawn in image space and follow the shared view. */
export function ViewSurface({ width, height, children, label, onDragHandle }: {
  width: number
  height: number
  children: ReactNode
  label: string
  /** When set, dragging reports the horizontal position instead of panning. */
  onDragHandle?: (fraction: number) => void
}) {
  const { view, cursor, setCursor, zoomAt, pan } = useViewer()
  const ref = useRef<HTMLDivElement>(null)
  const pointers = useRef(new Map<number, { x: number; y: number }>())

  const local = useCallback((x: number, y: number) => {
    const r = ref.current!.getBoundingClientRect()
    return { px: (x - r.left) / r.width, py: (y - r.top) / r.height, w: r.width, h: r.height }
  }, [])

  // React attaches wheel listeners passively, which would prevent cancelling page zoom.
  useEffect(() => {
    const el = ref.current!
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      const { px, py } = local(e.clientX, e.clientY)
      zoomAt(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * 0.01), px, py)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [local, zoomAt])

  const x = cursor && ((cursor.x + 0.5) / width) * view.scale - view.ox
  const y = cursor && ((cursor.y + 0.5) / height) * view.scale - view.oy

  return (
    <div
      ref={ref} tabIndex={0} role="group" dir="ltr" aria-label={t('{label}. Plus and minus zoom, arrow keys pan.', { label })}
      className={`relative w-full touch-pan-y overflow-hidden bg-black select-none ${view.scale > 1 ? 'cursor-grab touch-none active:cursor-grabbing' : 'cursor-crosshair'}`}
      style={{ aspectRatio: `${width} / ${height}` }}
      onPointerDown={(e) => {
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
        ref.current!.setPointerCapture(e.pointerId)
        if (onDragHandle && view.scale === 1) onDragHandle(local(e.clientX, e.clientY).px)
      }}
      onPointerMove={(e) => {
        const at = local(e.clientX, e.clientY)
        const ix = Math.floor(((at.px + view.ox) / view.scale) * width)
        const iy = Math.floor(((at.py + view.oy) / view.scale) * height)
        setCursor(ix >= 0 && iy >= 0 && ix < width && iy < height ? { x: ix, y: iy, clientX: e.clientX, clientY: e.clientY } : null)
        const prev = pointers.current.get(e.pointerId)
        if (!prev) return
        const all = pointers.current
        if (all.size === 2) {
          const other = [...all].find(([id]) => id !== e.pointerId)![1]
          const before = Math.hypot(prev.x - other.x, prev.y - other.y)
          const after = Math.hypot(e.clientX - other.x, e.clientY - other.y)
          const mid = local((e.clientX + other.x) / 2, (e.clientY + other.y) / 2)
          if (before > 0) zoomAt(after / before, mid.px, mid.py)
        } else if (onDragHandle && view.scale === 1) onDragHandle(at.px)
        else pan((e.clientX - prev.x) / at.w, (e.clientY - prev.y) / at.h)
        all.set(e.pointerId, { x: e.clientX, y: e.clientY })
      }}
      onPointerUp={(e) => pointers.current.delete(e.pointerId)}
      onPointerCancel={(e) => pointers.current.delete(e.pointerId)}
      onPointerLeave={() => setCursor(null)}
      onDoubleClick={(e) => {
        if (onDragHandle) return
        const { px, py } = local(e.clientX, e.clientY)
        zoomAt(2, px, py)
      }}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return
        const step = 0.15
        if (e.key === '+' || e.key === '=') zoomAt(1.5)
        else if (e.key === '-') zoomAt(1 / 1.5)
        else if (view.scale > 1 && e.key === 'ArrowLeft') pan(step, 0)
        else if (view.scale > 1 && e.key === 'ArrowRight') pan(-step, 0)
        else if (view.scale > 1 && e.key === 'ArrowUp') pan(0, step)
        else if (view.scale > 1 && e.key === 'ArrowDown') pan(0, -step)
        else return
        e.preventDefault()
      }}
    >
      <div className="absolute inset-0 origin-top-left" style={{
        transform: `translate(${-view.ox * 100}%, ${-view.oy * 100}%) scale(${view.scale})`,
        imageRendering: view.scale > 2 ? 'pixelated' : 'auto',
      }}>
        {children}
      </div>
      {x !== null && y !== null && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-y-0 w-px bg-accent/60" style={{ left: `${x * 100}%` }} />
          <div className="absolute inset-x-0 h-px bg-accent/60" style={{ top: `${y * 100}%` }} />
        </div>
      )}
    </div>
  )
}
