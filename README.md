# EdgeLab

An interactive tool for comparing the Sobel, Prewitt and Canny edge detectors, built for teaching and coursework in digital image processing. All processing runs in the browser with OpenCV.js 4.12. Images are never uploaded.

**Live site: [edgelab-edge-detection.netlify.app](https://edgelab-edge-detection.netlify.app)**

## Run it

```bash
npm install
npm run dev        # development server
npm test           # algorithm, metric and validation tests
npm run build      # type-check and build into dist/
npm run preview    # serve the production build
```

`dist/` is a static site. It uses relative paths and hash routing, so any static host or sub-folder works.

## What it does

| Page | Purpose |
| --- | --- |
| Overview | Introduction, with a live brightness profile of one image row |
| Studio | Upload, adjust and inspect: grid, side-by-side, before/after and agreement views, linked zoom, pixel lens, full-screen presentation, PNG and ZIP download |
| Comparison | Timing, edge pixels, density, ground-truth scores, benchmark by image size, PDF and CSV export |
| Noise test | Gaussian and salt and pepper noise, with a sweep over seven levels |
| History | Past experiments, stored in the browser, with restore |
| Learn | Theory, kernels, a worked convolution, and every pipeline stage computed live |

## Languages

The interface is available in English and Arabic, with a right-to-left layout for Arabic. It follows the browser language on the first visit, and the button in the header switches it. Interface text goes through `t()` in `src/lib/i18n.ts`, keyed by the English text, with translations in `src/lib/ar.ts`; tests fail if one is missing. The theory pages are `topics.tsx` and `topics.ar.tsx`. PDF and CSV exports are always in English.

## How results are calculated

**Thresholds.** Sobel and Prewitt responses are divided by the sum of the kernel's positive weights (4, 48 or 640 for Sobel 3×3, 5×5, 7×7; 3 for Prewitt). An ideal step of height *h* then responds with *h*, so a threshold means the same for each. Canny thresholds are passed to `cv.Canny` unchanged, in raw 3×3 Sobel units, which are four times larger. Sobel has a threshold because edge counts need a binary map.

**Time.** From greyscale input to binary edge map, including Canny's blur. Each detector is warmed up, then all three are timed in alternation, so a brief slowdown of the machine affects them equally. Results depend on the device and browser.

**Precision, recall, F1.** Calculated only when a ground truth is loaded; otherwise they are left out of the page, the CSV and the PDF. The file must match the image's dimensions and be a black and white edge map. A detection counts if it lies within the chosen distance of a true edge (default 1 px). At 0 px these are the ordinary per-pixel scores. This is distance-tolerant matching, not the one-to-one assignment used by the BSDS benchmark, so do not compare the two. Precision is reported as undefined if nothing is detected.

**Self-agreement (noise sweep).** F1 between a detector's output on the noisy image and on the clean one. It shows stability, not accuracy.

**Agreement map.** Each pixel marked by any detector is coloured by which detectors have an edge at it or directly beside it. The one-pixel allowance stops differences in line width from counting as disagreement.

**Summary sentences.** Median times within 8% of the fastest are reported as a tie, as are F1 scores equal to three decimals.

**Noise.** Seeded and reproducible. One sample per pixel is applied to all channels, so the stated level is what the detectors see.

Images longer than 1600 px on a side are reduced first, and the page says so. A ground truth is reduced to match.

## Code layout

```
src/lib/cv/       detectors, metrics, noise, engine, and the web worker around it
src/lib/image/    decoding, validation, ground truth, test chart, rendering
src/lib/export/   CSV, PDF, PNG and ZIP
src/store/        workspace state, live processing loop, history
src/components/   viewer, panels, charts, controls
src/pages/        one file per page; learn/ holds the theory
tests/            Vitest suites that run the real OpenCV build
```

`cannyStages.ts` re-implements Canny to expose its intermediate images. A test checks that it matches `cv.Canny` pixel for pixel.

## Sample images

Camera (Lav Varshney), Coffee (Rachel Michetti) and Cell (Paul Müller et al.) are CC0 images distributed with scikit-image. Barn (Cem Sagisman) is CC0 from Wikimedia Commons. The edge maps and step pictures on the overview come from the detectors; after changing a detector or a default, render them again with `UPDATE_IMAGES=1 npm test`. The test chart is generated in code, so its ground truth is exact.
