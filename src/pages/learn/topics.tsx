import type { ReactNode } from 'react'
import { ConvolutionExplorer } from '@/components/ConvolutionExplorer'
import { StageStrip } from '@/components/StageStrip'
import { Tex } from '@/components/Tex'

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mt-10 space-y-4"><h2 className="text-xl sm:text-2xl">{title}</h2>{children}</section>
)
const Lead = ({ children }: { children: ReactNode }) => <p className="mt-4 text-lg">{children}</p>
const Formula = ({ tex, children }: { tex: string; children?: ReactNode }) => (
  <figure className="rounded-lg border border-line bg-panel px-4 py-5">
    <Tex block>{tex}</Tex>
    {children && <figcaption className="mt-3 text-center text-sm text-dim">{children}</figcaption>}
  </figure>
)
const ProsCons = ({ pros, cons }: { pros: string[]; cons: string[] }) => (
  <div className="grid gap-4 sm:grid-cols-2">
    {([['Advantages', pros, '+'], ['Disadvantages', cons, '−']] as const).map(([t, items, sign]) => (
      <div key={t} className="rounded-lg border border-line bg-panel p-4">
        <h3 className="text-base">{t}</h3>
        <ul className="mt-3 space-y-2 text-[15px] text-soft">
          {items.map((i) => <li key={i} className="flex gap-2.5"><span aria-hidden="true" className="font-mono text-accent">{sign}</span>{i}</li>)}
        </ul>
      </div>
    ))}
  </div>
)

export function EdgeDetection() {
  return (
    <>
      <Lead>An edge is a place where image brightness changes sharply over a short distance. Edge detection marks those places and discards everything else.</Lead>
      <Section title="Where edges come from">
        <p>Edges appear where one object ends and another begins, where a surface turns away from the light, where a shadow falls, and where paint or material changes. The detector cannot tell these apart. It only sees brightness.</p>
      </Section>
      <Section title="Edges as derivatives">
        <p>Treat the image as a function <Tex>{'I(x, y)'}</Tex> giving the brightness at each point. The rate of change in the two directions forms the <strong>gradient</strong>, a vector pointing towards the fastest increase in brightness.</p>
        <Formula tex={String.raw`\nabla I=\begin{bmatrix}G_x\\G_y\end{bmatrix}=\begin{bmatrix}\partial I/\partial x\\ \partial I/\partial y\end{bmatrix}`} />
        <p>Its length says how strong the edge is, and its angle says which way the edge faces. The edge itself runs at right angles to the gradient.</p>
        <Formula tex={String.raw`\lvert\nabla I\rvert=\sqrt{G_x^2+G_y^2}\qquad\theta=\operatorname{atan2}(G_y,\,G_x)`} />
      </Section>
      <Section title="Convolution kernels">
        <p>A digital image has no true derivative, only differences between neighbouring pixels. Those differences are computed by sliding a small grid of weights, the <strong>kernel</strong>, over the image. At each position the pixels under the kernel are multiplied by its weights and summed.</p>
        <Formula tex={String.raw`G(x,y)=\sum_{i=-1}^{1}\sum_{j=-1}^{1}K(i,j)\,I(x+i,\,y+j)`}>
          This form is strictly called correlation. True convolution flips the kernel first, which for these kernels only changes the sign.
        </Formula>
        <ConvolutionExplorer operator="sobel" />
      </Section>
      <Section title="The problem of noise">
        <p>Differentiation amplifies fine variation, and noise is all fine variation. Every practical detector therefore smooths as well as differentiates. More smoothing removes more noise but blurs real edges and shifts their position. Sobel, Prewitt and Canny differ mainly in how they strike that balance.</p>
      </Section>
    </>
  )
}

export function SobelPage() {
  return (
    <>
      <Lead>Sobel estimates the gradient with two 3×3 kernels that differentiate in one direction and smooth in the other.</Lead>
      <Section title="The kernels">
        <Formula tex={String.raw`K_x=\begin{bmatrix}-1&0&1\\-2&0&2\\-1&0&1\end{bmatrix}\qquad K_y=\begin{bmatrix}-1&-2&-1\\0&0&0\\1&2&1\end{bmatrix}`}><Tex>K_x</Tex> responds to vertical edges and <Tex>K_y</Tex> to horizontal ones.</Formula>
        <p>Each kernel is <strong>separable</strong>. It equals a smoothing vector times a difference vector, so two short passes replace one 3×3 pass.</p>
        <Formula tex={String.raw`K_x=\begin{bmatrix}1\\2\\1\end{bmatrix}\begin{bmatrix}-1&0&1\end{bmatrix}`} />
        <p>The weights 1, 2, 1 approximate a Gaussian. The centre row counts double, which suppresses noise while keeping the response centred.</p>
        <ConvolutionExplorer operator="sobel" />
      </Section>
      <Section title="Step by step">
        <p>These images are computed now, in your browser, with threshold 30.</p>
        <StageStrip algorithm="sobel" />
      </Section>
      <Section title="Kernel size and threshold">
        <p>Larger kernels average over a wider area. They resist noise better, but draw thicker edges and merge fine detail. EdgeLab offers 3×3, 5×5 and 7×7.</p>
        <p>Raw Sobel output grows with kernel size, so EdgeLab divides it by the sum of the positive weights (4, 48 or 640). A clean step of 80 grey levels then gives a response of 80 for every size, and a threshold of 30 always means the same thing.</p>
      </Section>
      <Section title="Advantages and disadvantages">
        <ProsCons pros={['Fast: a few additions and shifts per pixel', 'Some built-in noise smoothing', 'Gives edge direction as well as strength', 'Simple to implement in hardware']} cons={['Edges come out two or more pixels wide', 'One global threshold for the whole image', 'Diagonal edges are measured less accurately than horizontal or vertical ones', 'Weak against heavy noise']} />
      </Section>
    </>
  )
}

export function PrewittPage() {
  return (
    <>
      <Lead>Prewitt works like Sobel but gives all three rows the same weight. It is the plainest useful estimate of an image gradient.</Lead>
      <Section title="The kernels">
        <Formula tex={String.raw`K_x=\begin{bmatrix}-1&0&1\\-1&0&1\\-1&0&1\end{bmatrix}\qquad K_y=\begin{bmatrix}-1&-1&-1\\0&0&0\\1&1&1\end{bmatrix}`}>The horizontal kernel <Tex>K_x</Tex> takes differences along a row, so it finds vertical edges. <Tex>K_y</Tex> finds horizontal ones.</Formula>
        <Formula tex={String.raw`K_x=\begin{bmatrix}1\\1\\1\end{bmatrix}\begin{bmatrix}-1&0&1\end{bmatrix}`}>A plain average of three rows, combined with a difference.</Formula>
        <ConvolutionExplorer operator="prewitt" />
      </Section>
      <Section title="Step by step">
        <StageStrip algorithm="prewitt" />
      </Section>
      <Section title="How it differs from Sobel">
        <p>After normalisation, independent pixel noise of standard deviation <Tex>{String.raw`\sigma`}</Tex> passes through each kernel as follows.</p>
        <Formula tex={String.raw`\text{Prewitt: }\tfrac{\sqrt{6}}{3}\,\sigma\approx0.82\,\sigma\qquad\text{Sobel: }\tfrac{\sqrt{12}}{4}\,\sigma\approx0.87\,\sigma`} />
        <p>For purely random noise, the equal weights of Prewitt average slightly <strong>better</strong>. Sobel's centre weighting pays off elsewhere: it stays closer to the pixel being measured and its response depends less on edge direction. In practice the two maps look nearly the same. Compare their overlap on the comparison page.</p>
      </Section>
      <Section title="Advantages and disadvantages">
        <ProsCons pros={['The simplest weights: additions and subtractions only', 'As fast as Sobel in principle', 'Easy to work through by hand', 'Good results on clean, high-contrast images']} cons={['Thick edges, like Sobel', 'Response varies more with edge angle than Sobel', 'One global threshold', 'Usually defined only at 3×3, so smoothing cannot be tuned']} />
      </Section>
    </>
  )
}

export function CannyPage() {
  return (
    <>
      <Lead>Canny is a pipeline, not a single filter. It was designed to meet three goals: find the real edges, place them accurately, and mark each one only once.</Lead>
      <Section title="Step by step">
        <p>Select a step to see its output, computed now in your browser.</p>
        <StageStrip algorithm="canny" />
      </Section>
      <Section title="1. Gaussian smoothing">
        <p>The image is blurred to remove noise. A larger <Tex>{String.raw`\sigma`}</Tex> removes more, at the cost of fine detail.</p>
        <Formula tex={String.raw`G_\sigma(x,y)=\frac{1}{2\pi\sigma^2}\,e^{-\frac{x^2+y^2}{2\sigma^2}}`} />
      </Section>
      <Section title="2. Gradient">
        <p>Sobel kernels give the strength and direction at each pixel of the smoothed image. The L2 option uses the true length. L1 adds absolute values, which is cheaper and reads up to 41% higher on diagonals.</p>
        <Formula tex={String.raw`\text{L2: }\sqrt{G_x^2+G_y^2}\qquad\text{L1: }\lvert G_x\rvert+\lvert G_y\rvert`} />
      </Section>
      <Section title="3. Non-maximum suppression">
        <p>Each pixel is compared with its two neighbours along the gradient direction. If either is stronger, the pixel is set to zero. Only the crest of each ridge survives, which is why Canny edges are one pixel wide.</p>
      </Section>
      <Section title="4. Double threshold and hysteresis">
        <p>Two thresholds sort the survivors. Strong pixels are always kept. Weak pixels are kept only when a chain of neighbours links them to a strong one.</p>
        <Formula tex={String.raw`\text{pixel}=\begin{cases}\text{strong}&M>T_{high}\\\text{weak}&T_{low}<M\le T_{high}\\\text{discarded}&M\le T_{low}\end{cases}`}>Canny recommended an upper threshold two to three times the lower one.</Formula>
        <p>This lets a contour continue through a faint stretch without letting isolated noise in, which a single threshold cannot do.</p>
      </Section>
      <Section title="Advantages and disadvantages">
        <ProsCons pros={['Thin, well-placed edges', 'Connected contours', 'Best noise resistance of the three when the blur suits the image', 'Smoothing and sensitivity can both be tuned']} cons={['Three or more settings that depend on the image', 'More computation', 'Smoothing rounds corners and can merge close edges', 'Contours often break at junctions']} />
      </Section>
    </>
  )
}

export function ChoosingPage() {
  const rows = [
    ['Smoothing', 'Weighted 1-2-1, or a larger kernel', 'Three-row average', 'Gaussian, adjustable'],
    ['Edge width', 'Two or more pixels', 'Two or more pixels', 'One pixel'],
    ['Thresholds', 'One', 'One', 'Two, with linking'],
    ['Noise resistance', 'Low to moderate', 'Low to moderate', 'High when tuned'],
    ['Relative cost', 'Low', 'Low', 'Higher'],
    ['Good for', 'Gradient maps, real-time filters', 'Teaching, clean images', 'Contours, measurement'],
  ]
  return (
    <>
      <Lead>No detector is best everywhere. The right one depends on the noise in your images, the time you have, and what happens to the edges next.</Lead>
      <Section title="At a glance">
        <div className="overflow-x-auto rounded-lg border border-line bg-panel" tabIndex={0} role="region" aria-label="Comparison of the three detectors">
          <table className="w-full min-w-[640px] text-left text-[15px]">
            <thead><tr className="border-b border-line">{['', 'Sobel', 'Prewitt', 'Canny'].map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
            <tbody>{rows.map(([h, ...c]) => <tr key={h} className="border-b border-line/60 last:border-0"><th scope="row" className="px-4 py-3 font-medium text-soft">{h}</th>{c.map((v, i) => <td key={i} className="px-4 py-3 text-soft">{v}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </Section>
      <Section title="Which to use">
        <p><strong>Sobel</strong> when you need gradient strength or direction as input to another step, or when speed matters most.</p>
        <p><strong>Prewitt</strong> when images are clean and simplicity matters, or as a baseline to compare against.</p>
        <p><strong>Canny</strong> when you need thin, connected outlines, or when the images are noisy and you can tune the settings.</p>
      </Section>
      <Section title="Judging a result fairly">
        <p>Accuracy needs a <strong>ground truth</strong>: an edge map drawn by hand or known by construction. With one, each detected pixel is either right or wrong.</p>
        <Formula tex={String.raw`P=\frac{TP}{TP+FP}\qquad R=\frac{TP}{TP+FN}\qquad F_1=\frac{2PR}{P+R}`}>Precision: how many detections are real. Recall: how many real edges were found.</Formula>
        <p>A detection one pixel off is usually good enough, so EdgeLab accepts a small distance, which you can set to zero. With no ground truth, these scores cannot be calculated and EdgeLab does not show them.</p>
        <p>Scores also depend on the thresholds. A poorly tuned Canny can lose to a well tuned Sobel, so adjust each detector before drawing conclusions.</p>
      </Section>
    </>
  )
}

export function Applications() {
  const items: [string, string, string][] = [
    ['Medical imaging', 'Outlining organs, vessels and tumours in CT, MRI and X-ray images before measuring them.', 'Canny, for thin closed contours'],
    ['Driver assistance', 'Finding lane markings and road borders, often followed by a Hough transform to fit lines.', 'Canny or Sobel X'],
    ['Industrial inspection', 'Checking dimensions and spotting scratches or cracks on a production line.', 'Sobel, for speed under controlled light'],
    ['Document scanning', 'Finding the page outline to crop and straighten a photograph of a document.', 'Canny'],
    ['Remote sensing', 'Tracing coastlines, field boundaries and roads in satellite images.', 'Canny, with a blur matched to the resolution'],
    ['Robotics', 'Locating objects and obstacles for grasping and navigation.', 'Sobel or Canny, depending on the time available'],
    ['Autofocus', 'Total gradient strength peaks when an image is sharp, so a camera can search for it.', 'Sobel magnitude, with no threshold'],
  ]
  return (
    <>
      <Lead>Edge detection is rarely the end goal. It is an early step that makes a later one easier.</Lead>
      <dl className="mt-8 divide-y divide-line border-y border-line">
        {items.map(([t, d, m]) => (
          <div key={t} className="grid gap-x-8 gap-y-1 py-5 md:grid-cols-[180px_minmax(0,1fr)_220px]">
            <dt className="font-medium">{t}</dt><dd className="text-soft">{d}</dd><dd className="text-sm text-dim">Common choice: {m}</dd>
          </div>
        ))}
      </dl>
      <Section title="Classical methods and neural networks">
        <p>Learned detectors such as HED (2015) match human-drawn contours better, because they use context to ignore texture. They need training data and far more computation. The classical methods remain common where speed, predictability or limited hardware matter, and gradient filters like these also emerge in the first layers of trained networks.</p>
      </Section>
    </>
  )
}
