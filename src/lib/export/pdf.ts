import { t } from '../i18n'
import type { WorkspaceState } from '@/store/workspace'
import { ALGO_META } from '../defaults'
import { db, int, ms, pct, score } from '../format'
import { grayToImageData, resultToImageData, rgbaToImageData, toCanvas } from '../image/render'
import { ALGORITHMS } from '../types'
import { describeNoise, describeSettings } from './describe'
import { baseName } from './download'

const PAGE_W = 210
const PAGE_H = 297
const M = 16
const INNER = PAGE_W - 2 * M

/** The built-in PDF fonts only cover Latin-1. */
const latin = (s: string) => s.replace(/[^\x20-\xff]/g, '?')

/** Builds the A4 report. Contains only values measured in this session. */
export async function buildPdf(s: WorkspaceState) {
  const { image } = s
  if (!image || !ALGORITHMS.every((a) => s.results[a])) throw new Error(t('Results are still being computed.'))
  const [{ jsPDF }, { autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  let y = M

  const need = (h: number) => {
    if (y + h > PAGE_H - M) {
      doc.addPage()
      y = M
    }
  }
  const heading = (t: string, keepWith = 30) => {
    need(keepWith)
    y += 4
    doc.setFont('helvetica', 'bold').setFontSize(12).setTextColor(16, 40, 60).text(t, M, y)
    y += 5
  }
  const para = (t: string) => {
    doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(60, 75, 90)
    const lines = doc.splitTextToSize(latin(t), INNER) as string[]
    need(lines.length * 4.2)
    doc.text(lines, M, y)
    y += lines.length * 4.2 + 1.5
  }
  const table = (head: string[], body: string[][]) => {
    autoTable(doc, {
      startY: y,
      head: [head],
      body: body.map((r) => r.map(latin)),
      margin: { left: M, right: M, bottom: M },
      theme: 'grid',
      styles: { font: 'helvetica', fontSize: 8, cellPadding: 1.8, textColor: [30, 45, 60], lineColor: [205, 215, 224], lineWidth: 0.15 },
      headStyles: { fillColor: [18, 63, 82], textColor: 255 },
    })
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 5
  }
  const bars = (title: string, rows: { label: string; value: number; text: string; rgb: [number, number, number] }[], max: number) => {
    need(8 + rows.length * 6.5)
    doc.setFont('helvetica', 'bold').setFontSize(8.5).setTextColor(30, 45, 60).text(title, M, y + 2)
    y += 5
    for (const r of rows) {
      doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(60, 75, 90).text(r.label, M, y + 3.2)
      doc.setFillColor(...r.rgb).rect(M + 30, y, Math.max(0.3, (INNER - 55) * (max ? r.value / max : 0)), 4, 'F')
      doc.text(r.text, M + 32 + (INNER - 55) * (max ? r.value / max : 0), y + 3.2)
      y += 6.5
    }
    y += 3
  }

  doc.setFont('helvetica', 'bold').setFontSize(19).setTextColor(16, 40, 60).text('Edge detection comparison report', M, y + 4)
  y += 11
  para(`EdgeLab, ${new Date().toLocaleString('en-GB')}. Detectors: Sobel, Prewitt and Canny, computed with OpenCV 4.12 (WebAssembly).`)

  heading('Experiment')
  const reduced = image.width !== image.originalWidth
  table(['Item', 'Value'], [
    ['Image', image.name],
    ['Working size', `${image.width} x ${image.height}${reduced ? ` (reduced from ${image.originalWidth} x ${image.originalHeight})` : ''}`],
    ['Added noise', describeNoise(s.noise) + (s.psnr !== null ? `, PSNR ${db(s.psnr)}` : '')],
    ['Ground truth', s.truth ? `${s.truth.name}, ${int(s.truth.edgePixels)} edge pixels, tolerance ${s.tolerance} px` : 'Not provided'],
    ...ALGORITHMS.map((a) => [`${ALGO_META[a].name} settings`, describeSettings(a, s.settings)]),
  ])

  const base = s.noisy ?? image.rgba
  const pictures: [string, ImageData][] = [
    [s.noisy ? 'Input with noise' : 'Input', rgbaToImageData(base, image.width, image.height)],
    ...ALGORITHMS.map((a): [string, ImageData] => [ALGO_META[a].name, resultToImageData(s.results[a]!, 'edges', base)]),
  ]
  if (s.truth) pictures.push(['Ground truth', grayToImageData(s.truth.mask, image.width, image.height)])
  const cellW = (INNER - 6) / 2
  const ratio = image.height / image.width
  const picH = Math.min(cellW * ratio, 80)
  const picW = picH / ratio
  heading('Images', picH + 20)
  pictures.forEach(([label, img], i) => {
    const col = i % 2
    if (col === 0) need(picH + 9)
    const x = M + col * (cellW + 6)
    doc.addImage(toCanvas(img, 900).toDataURL('image/png'), 'PNG', x, y, picW, picH)
    doc.setFont('helvetica', 'normal').setFontSize(8.5).setTextColor(60, 75, 90).text(label, x, y + picH + 4)
    if (col === 1 || i === pictures.length - 1) y += picH + 9
  })

  heading('Measurements', 45)
  const rows = ALGORITHMS.map((a) => s.results[a]!)
  table(
    ['Algorithm', 'Median ms', 'Mean ± SD ms', 'Edge pixels', 'Density', ...(s.truth ? ['Precision', 'Recall', 'F1'] : [])],
    rows.map((r) => [
      ALGO_META[r.algorithm].name, ms(r.timing.median), `${ms(r.timing.mean)} ± ${ms(r.timing.sd)}`, int(r.edgePixels), pct(r.density),
      ...(r.accuracy ? [score(r.accuracy.precision).replace('–', 'undefined'), score(r.accuracy.recall), score(r.accuracy.f1)] : []),
    ]),
  )
  if (!s.truth) para('Precision, recall and F1 are not reported because no ground-truth edge map was provided.')
  const bar = (title: string, f: (r: (typeof rows)[number]) => number, text: (v: number) => string, max?: number) =>
    bars(title, rows.map((r) => ({ label: ALGO_META[r.algorithm].name, value: f(r), text: text(f(r)), rgb: ALGO_META[r.algorithm].rgb })), max ?? Math.max(...rows.map(f)))
  bar('Median processing time (ms)', (r) => r.timing.median, ms)
  bar('Edge density (% of pixels)', (r) => r.density, (v) => pct(v))
  if (s.truth) bar('F1 score (0 to 1)', (r) => r.accuracy?.f1 ?? 0, (v) => v.toFixed(3), 1)

  if (s.benchmark) {
    heading('Time against image size', 50)
    table(['Size', 'Megapixels', ...ALGORITHMS.map((a) => `${ALGO_META[a].name} median ms`)],
      s.benchmark.points.map((p) => [`${p.width} x ${p.height}`, p.megapixels.toFixed(3), ...ALGORITHMS.map((a) => ms(p.timings[a].median))]))
  }
  if (s.sweep) {
    const gaussian = s.sweep.type === 'gaussian'
    heading('Noise robustness', 60)
    para(`Agreement (F1) between each detector's output on the noisy image and its own output on the clean image. This measures stability, not accuracy.`)
    table([gaussian ? 'Gaussian sigma' : 'Salt and pepper', 'PSNR', ...ALGORITHMS.map((a) => `${ALGO_META[a].name} agreement`), ...(s.sweep.points[0]?.cells.sobel.f1 != null ? ALGORITHMS.map((a) => `${ALGO_META[a].name} F1`) : [])],
      s.sweep.points.map((p) => [
        gaussian ? String(p.level) : pct(p.level * 100, 0), p.psnr === null ? 'clean' : db(p.psnr),
        ...ALGORITHMS.map((a) => p.cells[a].consistency.toFixed(3)),
        ...(p.cells.sobel.f1 != null ? ALGORITHMS.map((a) => score(p.cells[a].f1)) : []),
      ]))
  }

  heading('Method', 50)
  para('Time covers one detector from the greyscale input to its binary edge map, including Canny smoothing. Decoding, greyscale conversion and display are excluded. Values depend on the device and browser.')
  para('Sobel and Prewitt responses are divided by the sum of their positive kernel weights, so a threshold of T selects ideal steps taller than T grey levels. Canny thresholds are in the raw units of its internal 3x3 Sobel operator, four times larger.')
  if (s.truth) para(`Precision is the share of detected pixels within ${s.tolerance} px of a ground-truth edge. Recall is the share of ground-truth pixels within ${s.tolerance} px of a detection. F1 is their harmonic mean.`)

  const pages = doc.getNumberOfPages()
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i)
    doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(120, 135, 150).text(`EdgeLab   ${i} / ${pages}`, PAGE_W - M, PAGE_H - 8, { align: 'right' })
  }
  return doc
}

export async function downloadPdf(s: WorkspaceState): Promise<void> {
  const doc = await buildPdf(s)
  doc.save(`${baseName(s.image!.name)}_report.pdf`)
}
