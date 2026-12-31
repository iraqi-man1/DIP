import type * as OpenCV from '@techstark/opencv-js'
import * as opencvModule from '@techstark/opencv-js'

export type CV = typeof OpenCV
export type Mat = OpenCV.Mat

/**
 * Waits for the WebAssembly runtime. This Emscripten module has a `then` method that resolves
 * with itself, so awaiting it, or returning it from an async function, never settles. It must
 * be imported statically, and `then` is removed once the runtime is up.
 */
export async function loadOpenCv(): Promise<{ cv: CV }> {
  const mod = opencvModule as unknown as { default?: unknown }
  const cv = (mod.default ?? mod) as CV & { onRuntimeInitialized?: () => void; then?: unknown }
  if (!cv.Mat) {
    await new Promise<void>((resolve) => {
      cv.onRuntimeInitialized = () => resolve()
    })
  }
  delete cv.then
  return { cv }
}

/** Runs `fn` with a tracker that frees every registered Mat afterwards, even on error. */
export function scoped<T>(fn: (track: <M extends { delete(): void }>(m: M) => M) => T): T {
  const owned: { delete(): void }[] = []
  try {
    return fn((m) => {
      owned.push(m)
      return m
    })
  } finally {
    for (const m of owned) m.delete()
  }
}
