import type { Accuracy } from '../types'
import { type CV, type Mat, scoped } from './opencv'

/** Dilates a binary mask by a disc: a pixel is set if any mask pixel lies within `radius`. */
export function dilateDisc(cv: CV, mask: Mat, radius: number): Mat {
  if (radius <= 0) return mask.clone()
  return scoped((track) => {
    const n = 2 * radius + 1
    const disc: number[] = []
    for (let y = -radius; y <= radius; y++)
      for (let x = -radius; x <= radius; x++) disc.push(x * x + y * y <= radius * radius ? 1 : 0)
    const kernel = track(cv.matFromArray(n, n, cv.CV_8U, disc))
    const out = new cv.Mat()
    cv.dilate(mask, out, kernel)
    return out
  })
}

/**
 * Precision, recall and F1 of a binary edge map against a reference map.
 * Precision: share of detected pixels within `tolerance` px of a reference pixel.
 * Recall: share of reference pixels within `tolerance` px of a detected pixel.
 * At tolerance 0 these are the ordinary per-pixel definitions.
 */
export function compareToReference(cv: CV, detected: Mat, reference: Mat, tolerance: number): Accuracy {
  return scoped((track) => {
    const nDetected = cv.countNonZero(detected)
    const nReference = cv.countNonZero(reference)
    if (nReference === 0) throw new Error('The reference edge map contains no edge pixels.')
    if (nDetected === 0) return { precision: null, recall: 0, f1: 0 }
    const hit = track(new cv.Mat())
    cv.bitwise_and(detected, track(dilateDisc(cv, reference, tolerance)), hit)
    const precision = cv.countNonZero(hit) / nDetected
    cv.bitwise_and(reference, track(dilateDisc(cv, detected, tolerance)), hit)
    const recall = cv.countNonZero(hit) / nReference
    const f1 = precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall)
    return { precision, recall, f1 }
  })
}

/** Jaccard index (intersection over union) of two equally sized binary maps; null if both are empty. */
export function jaccard(a: Uint8Array, b: Uint8Array): number | null {
  let inter = 0
  let union = 0
  for (let i = 0; i < a.length; i++) {
    if (a[i] && b[i]) inter++
    if (a[i] || b[i]) union++
  }
  return union === 0 ? null : inter / union
}
