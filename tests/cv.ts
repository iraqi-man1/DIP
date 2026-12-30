import { type CV, loadOpenCv, type Mat } from '@/lib/cv/opencv'

let cached: Promise<{ cv: CV }> | null = null
export const getCv = async () => (await (cached ??= loadOpenCv())).cv

export function grayMat(cv: CV, w: number, h: number, f: (x: number, y: number) => number): Mat {
  const m = new cv.Mat(h, w, cv.CV_8U)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) m.data[y * w + x] = f(x, y)
  return m
}
