/// <reference lib="webworker" />
import { Engine } from './engine'
import { loadOpenCv } from './opencv'
import type { WorkerRequest } from './protocol'

const scope = self as unknown as DedicatedWorkerGlobalScope
const ready = loadOpenCv().then(({ cv }) => new Engine(cv))

ready.then(
  () => scope.postMessage({ type: 'ready' }),
  (e: unknown) => scope.postMessage({ type: 'fatal', error: String(e) }),
)

/** Emscripten throws C++ exceptions as bare numbers, which mean nothing to a reader. */
function describe(e: unknown): string {
  if (typeof e === 'number') return 'OpenCV rejected this operation. The image may be too large for the available memory.'
  return e instanceof Error ? e.message : String(e)
}

scope.onmessage = async (event: MessageEvent<{ id: number; request: WorkerRequest }>) => {
  const { id, request } = event.data
  const progress = (done: number, total: number) => scope.postMessage({ type: 'progress', id, done, total })
  try {
    const engine = await ready
    let value: unknown = null
    switch (request.op) {
      case 'setImage': engine.setImage(request.image); break
      case 'setGroundTruth': engine.setGroundTruth(request.mask); break
      case 'run': value = engine.run(request); break
      case 'sampleRound': value = engine.sampleRound(request); break
      case 'benchmark': value = engine.benchmark(request, progress); break
      case 'sweep': value = engine.sweep(request, progress); break
      case 'stages': value = engine.stages(request.algorithm, request.settings); break
    }
    scope.postMessage({ type: 'result', id, value })
  } catch (e) {
    scope.postMessage({ type: 'error', id, error: describe(e) })
  }
}
