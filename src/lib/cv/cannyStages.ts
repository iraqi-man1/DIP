/**
 * A readable re-implementation of the stages inside cv.Canny (3x3 aperture). OpenCV only
 * returns the final map, so the teaching pages use this to show what happens in between.
 * tests/canny-stages.test.ts checks that its final map equals OpenCV's pixel for pixel.
 */
export interface CannyTrace {
  /** Gradient magnitude in raw Sobel units. */
  magnitude: Float64Array
  /** Magnitude where the pixel is a local maximum across the edge, otherwise 0. */
  thinned: Float64Array
  /** 0 = suppressed, 1 = weak, 2 = strong. */
  classes: Uint8Array
  edges: Uint8Array
}

const TAN_22_5 = 13573 // tan(22.5 deg) in OpenCV's Q15 fixed point

export function traceCanny(
  src: Uint8Array,
  width: number,
  height: number,
  low: number,
  high: number,
  l2: boolean,
): CannyTrace {
  const n = width * height
  const gx = new Int32Array(n)
  const gy = new Int32Array(n)
  const mag = new Float64Array(n) // squared for L2, as OpenCV compares it
  const at = (x: number, y: number) =>
    src[Math.min(height - 1, Math.max(0, y)) * width + Math.min(width - 1, Math.max(0, x))]!

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x
      const nw = at(x - 1, y - 1), ne = at(x + 1, y - 1), sw = at(x - 1, y + 1), se = at(x + 1, y + 1)
      const a = ne + 2 * at(x + 1, y) + se - nw - 2 * at(x - 1, y) - sw
      const b = sw + 2 * at(x, y + 1) + se - nw - 2 * at(x, y - 1) - ne
      gx[i] = a
      gy[i] = b
      mag[i] = l2 ? a * a + b * b : Math.abs(a) + Math.abs(b)
    }
  }

  const lo = Math.floor(l2 ? low * low : low)
  const hi = Math.floor(l2 ? high * high : high)
  const m = (x: number, y: number) => (x < 0 || y < 0 || x >= width || y >= height ? 0 : mag[y * width + x]!)

  const thinned = new Float64Array(n)
  const classes = new Uint8Array(n)
  const edges = new Uint8Array(n)
  const stack: number[] = []

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x
      const v = mag[i]!
      if (v === 0) continue
      const ax = Math.abs(gx[i]!)
      const ay = Math.abs(gy[i]!) * 32768
      const t22 = ax * TAN_22_5
      let peak: boolean
      if (ay < t22) peak = v > m(x - 1, y) && v >= m(x + 1, y)
      else if (ay > t22 + ax * 65536) peak = v > m(x, y - 1) && v >= m(x, y + 1)
      else {
        const s = (gx[i]! ^ gy[i]!) < 0 ? -1 : 1
        peak = v > m(x - s, y - 1) && v > m(x + s, y + 1)
      }
      if (!peak) continue
      thinned[i] = l2 ? Math.sqrt(v) : v
      if (v > hi) {
        classes[i] = 2
        edges[i] = 255
        stack.push(i)
      } else if (v > lo) classes[i] = 1
    }
  }

  // Hysteresis: grow from strong pixels through 8-connected weak pixels.
  while (stack.length) {
    const i = stack.pop()!
    const cx = i % width
    const cy = (i - cx) / width
    for (let y = Math.max(0, cy - 1); y <= Math.min(height - 1, cy + 1); y++) {
      for (let x = Math.max(0, cx - 1); x <= Math.min(width - 1, cx + 1); x++) {
        const j = y * width + x
        if (classes[j] === 1 && !edges[j]) {
          edges[j] = 255
          stack.push(j)
        }
      }
    }
  }

  const magnitude = l2 ? mag.map(Math.sqrt) : mag
  return { magnitude, thinned, classes, edges }
}
