import { Bar, BarChart, CartesianGrid, LabelList, Legend, Line, LineChart, ResponsiveContainer, Tooltip, type TooltipContentProps, XAxis, YAxis } from 'recharts'
import { ALGO_META } from '@/lib/defaults'
import { type Algorithm, ALGORITHMS } from '@/lib/types'

const AXIS = { fill: 'var(--color-dim)', fontSize: 12 }
const GRID = 'var(--color-line)'
const reduceMotion = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

function Tip({ active, payload, label, format, heading }: TooltipContentProps & { format: (v: number) => string; heading?: (l: unknown) => string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-md border border-line bg-raised px-3 py-2 text-sm shadow-lg">
      <p className="mb-1 text-xs text-soft">{heading ? heading(label) : String(label)}</p>
      {payload.map((p) => (
        <p key={String(p.dataKey)} className="flex items-center gap-2">
          <span className="h-0.5 w-3" style={{ background: p.color ?? (p.payload as { fill?: string }).fill }} />
          <strong className="font-mono font-medium">{format(Number(p.value))}</strong>
          {payload.length > 1 && <span className="text-soft">{p.name}</span>}
        </p>
      ))}
    </div>
  )
}

/** One measure across the three detectors. The axis always starts at zero. */
export function AlgorithmBars({ title, unit, values, format, max }: {
  title: string
  unit: string
  values: Record<Algorithm, number>
  format: (v: number) => string
  max?: number
}) {
  const data = ALGORITHMS.map((a) => ({ name: ALGO_META[a].name, value: values[a], fill: ALGO_META[a].color }))
  return (
    <figure>
      <figcaption className="text-sm font-medium">{title} <span className="font-normal text-dim">{unit}</span></figcaption>
      <div dir="ltr" className="h-[150px]">
        <ResponsiveContainer>
          <BarChart data={data} layout="vertical" margin={{ top: 8, right: 64, bottom: 0, left: 0 }} barSize={20}>
            <XAxis type="number" domain={[0, max ?? 'auto']} hide />
            <YAxis type="category" dataKey="name" width={62} tick={{ ...AXIS, fill: 'var(--color-soft)' }} axisLine={{ stroke: GRID }} tickLine={false} />
            <Tooltip cursor={{ fill: 'var(--color-raised)' }} content={(p) => <Tip {...p} format={format} />} />
            <Bar dataKey="value" radius={[0, 4, 4, 0]} isAnimationActive={!reduceMotion} animationDuration={300}>
              <LabelList dataKey="value" position="right" formatter={(v) => format(Number(v))} fill="var(--color-ink)" fontSize={12} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </figure>
  )
}

/** Precision, recall and F1 side by side. Only rendered when a ground truth exists. */
export function AccuracyBars({ rows }: { rows: { metric: string; values: Record<Algorithm, number | null> }[] }) {
  const data = rows.map((r) => ({ metric: r.metric, ...r.values }))
  return (
    <div dir="ltr" className="h-[280px] max-sm:[&_.recharts-label-list]:hidden">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 20, right: 8, bottom: 0, left: -16 }} barGap={2} barCategoryGap="28%">
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis dataKey="metric" tick={{ ...AXIS, fill: 'var(--color-soft)' }} axisLine={{ stroke: GRID }} tickLine={false} />
          <YAxis domain={[0, 1]} ticks={[0, 0.25, 0.5, 0.75, 1]} tick={AXIS} axisLine={false} tickLine={false} />
          <Tooltip cursor={{ fill: 'var(--color-raised)' }} content={(p) => <Tip {...p} format={(v) => v.toFixed(3)} />} />
          <Legend formatter={(v) => <span className="text-sm text-soft">{v}</span>} itemSorter={null} iconType="square" iconSize={10} />
          {ALGORITHMS.map((a) => (
            <Bar key={a} dataKey={a} name={ALGO_META[a].name} fill={ALGO_META[a].color} radius={[4, 4, 0, 0]} maxBarSize={44} isAnimationActive={!reduceMotion} animationDuration={300}>
              <LabelList dataKey={a} position="top" formatter={(v) => (v == null ? '' : Number(v).toFixed(2))} fill="var(--color-soft)" fontSize={11} />
            </Bar>
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function AlgorithmLines({ data, xKey, xLabel, yLabel, format, xFormat, yDomain }: {
  data: Record<string, number | null>[]
  xKey: string
  xLabel: string
  yLabel: string
  format: (v: number) => string
  xFormat: (v: number) => string
  yDomain?: [number, number]
}) {
  return (
    <figure>
      <figcaption className="mb-1 text-sm text-soft">{yLabel}</figcaption>
      <div dir="ltr" className="h-[290px]">
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 10, right: 16, bottom: 22, left: -6 }}>
            <CartesianGrid vertical={false} stroke={GRID} />
            <XAxis dataKey={xKey} type="number" domain={[0, 'dataMax']} ticks={data.map((d) => d[xKey] as number)} interval="preserveStartEnd" tickFormatter={xFormat} tick={AXIS} axisLine={{ stroke: GRID }} tickLine={false}
              label={{ value: xLabel, position: 'insideBottom', offset: -14, fill: 'var(--color-soft)', fontSize: 12 }} />
            <YAxis domain={yDomain ?? [0, 'auto']} tick={AXIS} axisLine={false} tickLine={false} width={52} />
            <Tooltip cursor={{ stroke: 'var(--color-dim)' }} content={(p) => <Tip {...p} format={format} heading={(l) => `${xLabel}: ${xFormat(Number(l))}`} />} />
            <Legend verticalAlign="top" align="right" formatter={(v) => <span className="text-sm text-soft">{v}</span>} itemSorter={null} iconType="plainline" height={30} />
            {ALGORITHMS.map((a) => (
              <Line key={a} dataKey={a} name={ALGO_META[a].name} stroke={ALGO_META[a].color} strokeWidth={2} dot={{ r: 4, fill: ALGO_META[a].color, stroke: 'var(--color-panel)', strokeWidth: 2 }} activeDot={{ r: 6 }} isAnimationActive={!reduceMotion} animationDuration={300} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </figure>
  )
}
