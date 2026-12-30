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
