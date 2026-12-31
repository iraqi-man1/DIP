export interface TestChart {
  width: number
  height: number
  rgba: Uint8ClampedArray
  mask: Uint8Array
}

const W = 512
const H = 384

type Shape = { inside: (x: number, y: number) => boolean; value: (background: number) => number }

const disc = (cx: number, cy: number, r: number) => (x: number, y: number) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r
const rect = (x0: number, y0: number, x1: number, y1: number) => (x: number, y: number) => x >= x0 && x < x1 && y >= y0 && y < y1

function triangle(ax: number, ay: number, bx: number, by: number, cx: number, cy: number) {
  const side = (px: number, py: number, qx: number, qy: number, x: number, y: number) => (qx - px) * (y - py) - (qy - py) * (x - px)
  return (x: number, y: number) => {
    const a = side(ax, ay, bx, by, x, y)
    const b = side(bx, by, cx, cy, x, y)
    const c = side(cx, cy, ax, ay, x, y)
    return (a >= 0 && b >= 0 && c >= 0) || (a <= 0 && b <= 0 && c <= 0)
  }
}

const shapes: Shape[] = [
  { inside: rect(36, 36, 156, 156), value: () => 38 },
  { inside: rect(66, 66, 126, 126), value: () => 214 },
  { inside: disc(256, 96, 60), value: () => 224 },
  { inside: disc(256, 96, 32), value: () => 52 },
  { inside: triangle(356, 156, 416, 36, 476, 156), value: () => 30 },
  // Bars of decreasing width test resolution.
  ...[12, 8, 6, 4, 3, 2].map((w, i) => ({ inside: rect(40 + i * 24, 204, 40 + i * 24 + w, 344), value: () => 220 })),
  // Slanted slab.
  { inside: (x: number, y: number) => y > 204 && y < 344 && x > 214 + (y - 204) * 0.35 && x < 254 + (y - 204) * 0.35, value: () => 46 },
  // Discs of falling contrast: 48, 24, 12 and 6 grey levels above the background.
  { inside: disc(368, 236, 30), value: (b) => b + 48 },
  { inside: disc(446, 236, 30), value: (b) => b + 24 },
  { inside: disc(368, 312, 30), value: (b) => b + 12 },
  { inside: disc(446, 312, 30), value: (b) => b + 6 },
]

/**
 * Synthetic chart whose edges are known exactly: the reference map marks every pixel whose
 * region differs from its right or lower neighbour. The background is a slow ramp, which has
 * a gradient but no edge.
 */
export function createTestChart(): TestChart {
  const region = new Uint8Array(W * H)
  const rgba = new Uint8ClampedArray(W * H * 4)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x
      let value = 96 + (32 * x) / W
      const background = value
      shapes.forEach((s, k) => {
        if (s.inside(x, y)) {
          region[i] = k + 1
          value = s.value(background)
        }
      })
      rgba[i * 4] = rgba[i * 4 + 1] = rgba[i * 4 + 2] = Math.round(value)
      rgba[i * 4 + 3] = 255
    }
  }
  const mask = new Uint8Array(W * H)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x
      if ((x + 1 < W && region[i] !== region[i + 1]) || (y + 1 < H && region[i] !== region[i + W])) mask[i] = 255
    }
  }
  return { width: W, height: H, rgba, mask }
}
