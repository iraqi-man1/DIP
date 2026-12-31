import { getLang, msg, t } from '@/lib/i18n'
import { useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bands } from '@/components/Bands'
import { ImageIntake } from '@/components/ImageIntake'
import { AlgoMark } from '@/components/ResultPanes'
import { Scanline } from '@/components/Scanline'
import { Tex } from '@/components/Tex'
import { usePageTitle } from '@/components/ui/controls'
import { WorkspaceStatus } from '@/components/WorkspaceStatus'
import { ALGO_META } from '@/lib/defaults'
import { EXAMPLE_F1, EXAMPLE_NOISE } from '@/lib/overviewFacts'
import { type Algorithm, ALGORITHMS } from '@/lib/types'
import { useWorkspace } from '@/store/workspace'

const CARDS: { a: Algorithm; summary: string; tex: string; facts: [string, string][] }[] = [
  {
    a: 'sobel', summary: msg('Measures the gradient and gives the centre row extra weight, which smooths a little noise.'),
    tex: String.raw`G_x=\begin{bmatrix}-1&0&1\\-2&0&2\\-1&0&1\end{bmatrix}*I`,
    facts: [[msg('Published'), '1968'], [msg('Edge width'), msg('About 2 px or more')], [msg('Settings'), msg('Kernel, direction, threshold')]],
  },
  {
    a: 'prewitt', summary: msg("The same idea with equal weights. The simplest of the three, and its result is usually close to Sobel's."),
    tex: String.raw`G_x=\begin{bmatrix}-1&0&1\\-1&0&1\\-1&0&1\end{bmatrix}*I`,
    facts: [[msg('Published'), '1970'], [msg('Edge width'), msg('About 2 px or more')], [msg('Settings'), msg('Direction, threshold')]],
  },
  {
    a: 'canny', summary: msg('Smooths first, thins every edge to one pixel, then keeps weak edges only if they join a strong one.'),
    tex: String.raw`\begin{gathered}\lVert\nabla(G_\sigma * I)\rVert\\ \text{thin}\to\text{link by }T_{low},\,T_{high}\end{gathered}`,
    facts: [[msg('Published'), '1986'], [msg('Edge width'), msg('1 px')], [msg('Settings'), msg('Blur, two thresholds')]],
  },
]

const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`

const STEPS = [
  { key: 'blur', title: msg('Smooth'), text: msg('A Gaussian blur removes fine noise.') },
  { key: 'gradient', title: msg('Measure'), text: msg('The gradient shows how fast brightness changes.') },
  { key: 'nms', title: msg('Thin'), text: msg('Only the crest of each ridge stays.') },
  { key: 'edges', title: msg('Link'), text: msg('Weak edges stay only if they join a strong one.') },
]

const CHOICES: [string, Algorithm, string][] = [
  [msg('You need gradient strength or direction for a later step'), 'sobel', msg('It gives both, quickly, at three kernel sizes.')],
  [msg('Your images are clean and you want the simplest baseline'), 'prewitt', msg('Equal weights are easy to compute and to explain.')],
  [msg('You need thin, connected outlines, or your images are noisy'), 'canny', msg('It smooths first and links edges, but has more settings to tune.')],
]

/** The Canny formula without English words, which KaTeX cannot set in Arabic. */
const CANNY_SYMBOLS = String.raw`\lVert\nabla(G_\sigma * I)\rVert,\quad T_{low}<T_{high}`

const TITLE = 'text-2xl sm:text-[2rem]'

/** Opens the studio as soon as an image chosen on this page is ready. */
function StartHere() {
  const image = useWorkspace((s) => s.image)
  const atStart = useRef(image)
  const navigate = useNavigate()
  useEffect(() => {
    if (image !== atStart.current) navigate('/studio')
  }, [image, navigate])
  return (
    <>
      <WorkspaceStatus />
      <ImageIntake heading={t('Try it on your own image')} />
    </>
  )
}

export function Dashboard() {
  usePageTitle('EdgeLab')
  return (
    <div className="mx-auto max-w-[1328px] px-4 pt-8 pb-20 md:px-6 md:pt-10">
      <header className="mb-4">
        <h1 className="text-[1.75rem] [font-stretch:100%] sm:text-5xl sm:[font-stretch:114%] lg:text-[3.5rem] lg:leading-[1.04]">{t('One photograph, three edge detectors')}</h1>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
          <p className="max-w-[60ch] text-soft">{t('EdgeLab runs Sobel, Prewitt and Canny on your image in the browser and measures how they differ in speed, density and accuracy.')}</p>
          <div className="flex flex-wrap gap-3">
            <Link to="/studio" className="inline-flex min-h-11 items-center rounded-md bg-accent px-5 font-medium text-ground transition-colors hover:bg-accent-strong">{t('Open the studio')}</Link>
            <Link to="/learn/edge-detection" className="inline-flex min-h-11 items-center rounded-md border border-line px-5 font-medium transition-colors hover:border-dim">{t('Learn the theory')}</Link>
          </div>
        </div>
      </header>
      <Bands />

      <section className="mt-24">
        <div className="mb-8 grid gap-x-14 gap-y-4 lg:grid-cols-[1fr_1.35fr]">
          <h2 className={TITLE}>{t('An edge is where brightness changes fast')}</h2>
          <p className="max-w-[66ch] text-soft">{t('Outlines, shadows and changes of material all show up as sudden steps in brightness. A threshold decides how big a step has to be. Set it low and texture appears as edges. Set it high and faint outlines vanish.')}</p>
        </div>
        <Scanline />
        <p className="mt-3 text-sm text-dim">{t('Move or drag over the photograph to scan another row.')}</p>
      </section>

      <section className="mt-24">
        <h2 className={TITLE}>{t('Look closer and the lines differ')}</h2>
        <p className="mt-3 mb-7 max-w-[62ch] text-soft">{t('This is the barn door, enlarged. Sobel and Prewitt draw thick, broken marks. Canny draws lines one pixel wide.')}</p>
        <div className="grid gap-4 lg:grid-cols-3">
          {CARDS.map(({ a, summary, tex, facts }) => (
            <article key={a} className="flex flex-col overflow-hidden rounded-lg border border-line bg-panel">
              <div className="aspect-[3/2] overflow-hidden bg-black">
                {/* Enlarged and unsmoothed, so that the width of each line can be seen. */}
                <img src={asset(`results/barn_${a}.png`)} width={1280} height={640} loading="lazy" alt={t('Barn door in the {name} edge map, enlarged', { name: ALGO_META[a].name })} className="size-full origin-[47%_58%] scale-[3.4] object-cover object-[60%_50%] [image-rendering:pixelated]" />
              </div>
              <div className="flex flex-1 flex-col p-5">
              <h3 className="flex items-center gap-2.5 text-xl"><AlgoMark a={a} />{ALGO_META[a].name}</h3>
              <p className="mt-2 text-[15px] text-soft lg:min-h-12">{t(summary)}</p>
              <div className="my-5 grid min-h-28 place-items-center rounded-md bg-ground px-2"><Tex block>{getLang() === 'ar' && a === 'canny' ? CANNY_SYMBOLS : tex}</Tex></div>
              <dl className="space-y-1.5 text-sm">
                {facts.map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt className="text-dim">{t(k)}</dt><dd className="text-end">{t(v)}</dd></div>)}
              </dl>
              <Link to={`/learn/${a}`} className="mt-auto inline-flex min-h-11 items-center gap-1.5 pt-4 font-medium text-accent underline-offset-4 hover:underline">{t('How {name} works', { name: ALGO_META[a].name })}</Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-24">
        <h2 className={TITLE}>{t('How Canny gets from grey to a thin line')}</h2>
        <p className="mt-3 mb-7 max-w-[62ch] text-soft">{t('Sobel and Prewitt stop after measuring the gradient and applying one threshold. Canny adds the steps on either side.')}</p>
        <ol className="grid grid-cols-2 gap-x-3 gap-y-7 lg:grid-cols-4">
          {STEPS.map((s) => (
            <li key={s.key}>
              <img src={asset(`results/step_${s.key}.png`)} width={320} height={320} loading="lazy" alt={t('Barn after the step "{step}"', { step: t(s.title) })}
                className={`aspect-square w-full rounded bg-black [image-rendering:pixelated] ${s.key === 'gradient' || s.key === 'nms' ? 'brightness-250' : ''}`} />
              <h3 className="mt-3 text-lg">{t(s.title)}</h3>
              <p className="text-sm text-soft">{t(s.text)}</p>
            </li>
          ))}
        </ol>
        <p className="mt-5 text-sm text-dim">{t('The two middle pictures are brightened for display.')}{' '}<Link to="/learn/canny" className="text-accent underline-offset-4 hover:underline">{t('See every step in detail')}</Link></p>
      </section>

      <section className="mt-24 grid gap-x-14 gap-y-8 lg:grid-cols-[1fr_1.35fr] lg:items-center">
        <div>
          <h2 className={TITLE}>{t('Add noise and they separate')}</h2>
          <p className="mt-3 max-w-[56ch] text-soft">{t('On a clean test chart all three find almost the same edges. With Gaussian noise of σ = {sigma}, Canny keeps its score while Sobel and Prewitt mark much of the noise as edges.', { sigma: EXAMPLE_NOISE.sigma })}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/noise" className="inline-flex min-h-11 items-center rounded-md border border-line px-5 font-medium transition-colors hover:border-dim">{t('Open the noise test')}</Link>
            <Link to="/compare" className="inline-flex min-h-11 items-center rounded-md border border-line px-5 font-medium transition-colors hover:border-dim">{t('See all measurements')}</Link>
          </div>
        </div>
        <figure>
          <dl className="space-y-5">
            {ALGORITHMS.map((a) => (
              <div key={a}>
                <dt className="mb-1.5 flex items-center gap-2 font-medium"><AlgoMark a={a} />{ALGO_META[a].name}</dt>
                {(['clean', 'noisy'] as const).map((k) => (
                  <dd key={k} className="grid grid-cols-[3.5rem_minmax(0,1fr)_2.75rem] rtl:grid-cols-[4.75rem_minmax(0,1fr)_2.75rem] items-center gap-3 py-0.5 text-sm">
                    <span className="text-soft">{k === 'clean' ? t('Clean') : t('Noisy')}</span>
                    <span className="h-3.5 bg-raised"><span className="block h-full rounded-e-xs" style={{ width: `${EXAMPLE_F1[a][k] * 100}%`, background: ALGO_META[a].color, opacity: k === 'clean' ? 0.5 : 1 }} /></span>
                    <span className="text-end font-mono">{EXAMPLE_F1[a][k].toFixed(2)}</span>
                  </dd>
                ))}
              </div>
            ))}
          </dl>
          <figcaption className="mt-4 text-sm text-dim">{t('F1 score from 0 to 1, against the exact edges of the built-in test chart, with default settings.')}</figcaption>
        </figure>
      </section>

      <section className="mt-24">
        <h2 className={TITLE}>{t('Which one should you use?')}</h2>
        <dl className="mt-7 divide-y divide-line border-y border-line">
          {CHOICES.map(([when, a, why]) => (
            <div key={a} className="grid gap-x-10 gap-y-1 py-5 md:grid-cols-[1.5fr_9rem_1.5fr] md:items-baseline">
              <dt className="text-lg">{t(when)}</dt>
              <dd className="flex items-center gap-2.5 text-lg font-semibold"><AlgoMark a={a} />{ALGO_META[a].name}</dd>
              <dd className="text-soft">{t(why)}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-24 grid gap-x-14 gap-y-8 lg:grid-cols-[1fr_1.35fr] lg:items-center">
        <div>
          <h2 className={TITLE}>{t('Take the results with you')}</h2>
          <p className="mt-3 max-w-[52ch] text-soft">{t('Export a PDF report with your settings, pictures, measurements and method. You can also save the numbers as CSV, or every picture in one ZIP file.')}</p>
          <p className="mt-3 max-w-[52ch] text-soft">{t('Precision, recall and F1 are reported only when you supply a ground-truth edge map.')}</p>
        </div>
        <figure>
          <div className="flex gap-3">
            {[1, 2].map((n) => <img key={n} src={asset(`results/report_${n}.webp`)} width={760} height={1075} loading="lazy" alt={n === 1 ? t('Report page with the settings table and four pictures') : t('Report page with the measurements table and bar charts')} className="w-1/2 min-w-0 rounded border border-line bg-white" />)}
          </div>
          <figcaption className="mt-3 text-sm text-dim">{t('Sample report for the built-in test chart with added noise.')}</figcaption>
        </figure>
      </section>

      <section className="mt-24">
        <StartHere />
      </section>

      <p className="mt-10 text-sm text-dim">{t('Barn photograph by Cem Sagisman,')}{' '}<a href="https://commons.wikimedia.org/wiki/File:Lyngen_Alps,_Norway_(Unsplash).jpg" className="underline underline-offset-4 hover:text-ink">{t('CC0, Wikimedia Commons')}</a>.</p>
    </div>
  )
}
