import { Link } from 'react-router-dom'
import { AlgoMark } from '@/components/ResultPanes'
import { Scanline } from '@/components/Scanline'
import { Tex } from '@/components/Tex'
import { usePageTitle } from '@/components/ui/controls'
import { ALGO_META } from '@/lib/defaults'
import { EXAMPLE_F1, EXAMPLE_NOISE } from '@/lib/overviewFacts'
import { type Algorithm, ALGORITHMS } from '@/lib/types'

const CARDS: { a: Algorithm; summary: string; tex: string; facts: [string, string][] }[] = [
  {
    a: 'sobel', summary: 'Measures the gradient and gives the centre row extra weight, which smooths a little noise.',
    tex: String.raw`G_x=\begin{bmatrix}-1&0&1\\-2&0&2\\-1&0&1\end{bmatrix}*I`,
    facts: [['Published', '1968'], ['Edge width', 'About 2 px or more'], ['Settings', 'Kernel, direction, threshold']],
  },
  {
    a: 'prewitt', summary: "The same idea with equal weights. The simplest of the three, and its result is usually close to Sobel's.",
    tex: String.raw`G_x=\begin{bmatrix}-1&0&1\\-1&0&1\\-1&0&1\end{bmatrix}*I`,
    facts: [['Published', '1970'], ['Edge width', 'About 2 px or more'], ['Settings', 'Direction, threshold']],
  },
  {
    a: 'canny', summary: 'Smooths first, thins every edge to one pixel, then keeps weak edges only if they join a strong one.',
    tex: String.raw`\begin{gathered}\lVert\nabla(G_\sigma * I)\rVert\\ \text{thin}\to\text{link by }T_{low},\,T_{high}\end{gathered}`,
    facts: [['Published', '1986'], ['Edge width', '1 px'], ['Settings', 'Blur, two thresholds']],
  },
]

export function Dashboard() {
  usePageTitle('EdgeLab')
  return (
    <div className="mx-auto max-w-[1320px] px-4 pt-10 pb-16 md:px-6 md:pt-14">
      <div className="mb-8 md:mb-10">
        <h1 className="text-[1.7rem] [font-stretch:100%] sm:text-5xl sm:[font-stretch:116%] lg:text-[3.6rem] lg:leading-[1.04]">An edge is where brightness changes fast</h1>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
          <p className="max-w-[58ch] text-soft">EdgeLab runs Sobel, Prewitt and Canny side by side on your own images and measures how they differ in speed, density and accuracy.</p>
          <div className="flex flex-wrap gap-3">
            <Link to="/studio" className="inline-flex min-h-11 items-center gap-2 rounded-md bg-accent px-5 font-medium text-ground transition-colors hover:bg-accent-strong">Open the image studio</Link>
            <Link to="/learn/edge-detection" className="inline-flex min-h-11 items-center rounded-md border border-line px-5 font-medium transition-colors hover:border-dim">Learn how it works</Link>
          </div>
        </div>
      </div>

      <Scanline />
      <p className="mt-3 text-sm text-dim">Move or drag over the photograph to scan another row.</p>

      <section className="mt-16 grid gap-8 lg:grid-cols-[1fr_1.6fr]">
        <h2 className="text-2xl sm:text-3xl">What edge detection does</h2>
        <div className="max-w-[68ch] space-y-4 text-soft">
          <p>Object outlines, shadows and changes of material all show up as sudden steps in brightness. An edge detector finds those steps and throws the rest away, turning a photograph into a line drawing a program can reason about.</p>
          <p>A threshold decides how big a step has to be. Set it low and texture and noise appear as edges. Set it high and faint outlines vanish. The three methods here handle that trade-off differently.</p>
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl sm:text-3xl">Same photograph, three answers</h2>
        <p className="mt-2 mb-6 max-w-[62ch] text-soft">Look at the lines around the camera. Sobel and Prewitt draw them thick. Canny draws them one pixel wide.</p>
        <div className="grid gap-4 lg:grid-cols-3">
          {CARDS.map(({ a, summary, tex, facts }) => (
            <article key={a} className="flex flex-col overflow-hidden rounded-lg border border-line bg-panel">
              <div className="aspect-[3/2] overflow-hidden bg-black">
                {/* Enlarged around the camera, unsmoothed, so that the width of each line can be seen. */}
                <img src={`${import.meta.env.BASE_URL}results/camera_${a}.png`} width={512} height={512} loading="lazy" alt={`${ALGO_META[a].name} edge map of the photographer's head and camera`} className="size-full origin-[52%_32%] scale-[2] object-cover object-[50%_22%] [image-rendering:pixelated]" />
              </div>
              <div className="flex flex-1 flex-col p-5">
              <h3 className="flex items-center gap-2.5 text-xl"><AlgoMark a={a} />{ALGO_META[a].name}</h3>
              <p className="mt-2 text-[15px] text-soft lg:min-h-12">{summary}</p>
              <div className="my-5 grid min-h-28 place-items-center rounded-md bg-ground px-2"><Tex block>{tex}</Tex></div>
              <dl className="space-y-1.5 text-sm">
                {facts.map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt className="text-dim">{k}</dt><dd className="text-right">{v}</dd></div>)}
              </dl>
              <Link to={`/learn/${a}`} className="mt-auto inline-flex min-h-11 items-center gap-1.5 pt-4 font-medium text-accent underline-offset-4 hover:underline">How {ALGO_META[a].name} works</Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-16 grid gap-x-14 gap-y-8 border-t border-line pt-12 lg:grid-cols-[1fr_1.35fr] lg:items-center">
        <div>
          <h2 className="text-2xl sm:text-3xl">Add noise and they separate</h2>
          <p className="mt-3 max-w-[56ch] text-soft">On a clean test chart all three find almost the same edges. With Gaussian noise of σ = {EXAMPLE_NOISE.sigma}, Canny keeps its score while Sobel and Prewitt mark much of the noise as edges.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/noise" className="inline-flex min-h-11 items-center rounded-md bg-accent px-5 font-medium text-ground transition-colors hover:bg-accent-strong">Test your own image</Link>
            <Link to="/compare" className="inline-flex min-h-11 items-center rounded-md border border-line px-5 font-medium transition-colors hover:border-dim">See all measurements</Link>
          </div>
        </div>
        <figure>
          <dl className="space-y-5">
            {ALGORITHMS.map((a) => (
              <div key={a}>
                <dt className="mb-1.5 flex items-center gap-2 font-medium"><AlgoMark a={a} />{ALGO_META[a].name}</dt>
                {(['clean', 'noisy'] as const).map((k) => (
                  <dd key={k} className="grid grid-cols-[3.5rem_minmax(0,1fr)_2.75rem] items-center gap-3 py-0.5 text-sm">
                    <span className="text-soft">{k === 'clean' ? 'Clean' : 'Noisy'}</span>
                    <span className="h-3.5 bg-raised"><span className="block h-full rounded-r-xs" style={{ width: `${EXAMPLE_F1[a][k] * 100}%`, background: ALGO_META[a].color, opacity: k === 'clean' ? 0.5 : 1 }} /></span>
                    <span className="text-right font-mono">{EXAMPLE_F1[a][k].toFixed(2)}</span>
                  </dd>
                ))}
              </div>
            ))}
          </dl>
          <figcaption className="mt-4 text-sm text-dim">F1 score from 0 to 1, against the exact edges of the built-in test chart, with default settings.</figcaption>
        </figure>
      </section>
    </div>
  )
}
