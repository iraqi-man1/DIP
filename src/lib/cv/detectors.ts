import type { Algorithm, CannyParams, PrewittParams, Settings, SobelParams } from '../types'
import { type CV, type Mat, scoped } from './opencv'

/**
 * Sum of the positive weights of the OpenCV Sobel kernel for each aperture. Dividing by it
 * makes an ideal step of height h respond with exactly h, so one threshold has the same
 * meaning for every kernel size and for Prewitt.
 */
export const SOBEL_GAIN: Record<SobelParams['kernelSize'], number> = { 3: 4, 5: 48, 7: 640 }
export const PREWITT_GAIN = 3

/** Euclidean gradient magnitude, or the absolute response when one direction is disabled. */
function combine(cv: CV, gx: Mat | null, gy: Mat | null, like: Mat): Mat {
  const mag = new cv.Mat()
  if (gx && gy) {
    cv.magnitude(gx, gy, mag)
  } else if (gx || gy) {
    const g = (gx ?? gy)!
    const zero = cv.Mat.zeros(g.rows, g.cols, cv.CV_32F)
    cv.absdiff(g, zero, mag)
    zero.delete()
  } else {
    mag.delete()
    return cv.Mat.zeros(like.rows, like.cols, cv.CV_32F)
  }
  return mag
}

export function sobelGradients(cv: CV, gray: Mat, p: SobelParams): { gx: Mat | null; gy: Mat | null } {
  const scale = 1 / SOBEL_GAIN[p.kernelSize]
  const run = (dx: number, dy: number) => {
    const g = new cv.Mat()
    cv.Sobel(gray, g, cv.CV_32F, dx, dy, p.kernelSize, scale, 0, cv.BORDER_REPLICATE)
    return g
  }
  return { gx: p.useX ? run(1, 0) : null, gy: p.useY ? run(0, 1) : null }
}

/** Prewitt has no dedicated OpenCV function, so it runs as a separable custom filter. */
export function prewittGradients(cv: CV, gray: Mat, p: PrewittParams): { gx: Mat | null; gy: Mat | null } {
  return scoped((track) => {
    const derivative = track(cv.matFromArray(1, 3, cv.CV_32F, [-1, 0, 1]))
    const average = track(cv.matFromArray(1, 3, cv.CV_32F, [1, 1, 1].map((v) => v / PREWITT_GAIN)))
    const run = (kx: Mat, ky: Mat) => {
      const g = new cv.Mat()
      cv.sepFilter2D(gray, g, cv.CV_32F, kx, ky, new cv.Point(-1, -1), 0, cv.BORDER_REPLICATE)
      return g
    }
    return {
      gx: p.useHorizontal ? run(derivative, average) : null,
      gy: p.useVertical ? run(average, derivative) : null,
    }
  })
}

export function cannyBlur(cv: CV, gray: Mat, p: CannyParams): Mat {
  const out = new cv.Mat()
  if (p.blurSize === 0) gray.copyTo(out)
  else {
    const size = new cv.Size(p.blurSize, p.blurSize)
    cv.GaussianBlur(gray, out, size, p.sigma, p.sigma, cv.BORDER_REPLICATE)
  }
  return out
}

/** Gradient magnitude as CV_32F in grey levels. For Canny this is its smoothed 3x3 Sobel stage. */
export function magnitudeOf(cv: CV, gray: Mat, algorithm: Algorithm, s: Settings): Mat {
  return scoped((track) => {
    let src = gray
    let g: { gx: Mat | null; gy: Mat | null }
    if (algorithm === 'prewitt') g = prewittGradients(cv, gray, s.prewitt)
    else if (algorithm === 'sobel') g = sobelGradients(cv, gray, s.sobel)
    else {
      src = track(cannyBlur(cv, gray, s.canny))
      g = sobelGradients(cv, src, { kernelSize: 3, useX: true, useY: true, threshold: 0 })
    }
    if (g.gx) track(g.gx)
    if (g.gy) track(g.gy)
    return combine(cv, g.gx, g.gy, src)
  })
}

/** Greyscale CV_8U in, binary (0/255) CV_8U edge map out. The caller owns the result. */
export function detect(cv: CV, gray: Mat, algorithm: Algorithm, s: Settings): Mat {
  if (algorithm === 'canny') {
    return scoped((track) => {
      const { low, high, l2Gradient } = s.canny
      const src = track(cannyBlur(cv, gray, s.canny))
      const edges = new cv.Mat()
      cv.Canny(src, edges, Math.min(low, high), Math.max(low, high), 3, l2Gradient)
      return edges
    })
  }
  return scoped((track) => {
    const mag = track(magnitudeOf(cv, gray, algorithm, s))
    const mask = track(new cv.Mat())
    cv.threshold(mag, mask, s[algorithm].threshold, 255, cv.THRESH_BINARY)
    const edges = new cv.Mat()
    mask.convertTo(edges, cv.CV_8U)
    return edges
  })
}
