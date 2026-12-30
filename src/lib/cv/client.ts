import type { BenchmarkPoint, RunResponse, StagesResponse, SweepPoint } from '../types'
import type { RoundSample } from './engine'
import type { WorkerReply, WorkerRequest } from './protocol'

type Progress = (done: number, total: number) => void
type Req<Op extends WorkerRequest['op']> = Omit<Extract<WorkerRequest, { op: Op }>, 'op'>

interface Pending {
  resolve: (v: unknown) => void
  reject: (e: Error) => void
  onProgress?: Progress
}

/** Promise API over the OpenCV worker, which processes requests strictly in order. */
export class EdgeClient {
  readonly ready: Promise<void>
  private readonly worker: Worker
  private readonly pending = new Map<number, Pending>()
  private nextId = 1
  private failure: Error | null = null

  constructor() {
    this.worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
    this.ready = new Promise((resolve, reject) => {
      const fail = (message: string) => {
        const error = new Error(message)
        this.failure = error
        reject(error)
        for (const p of this.pending.values()) p.reject(error)
        this.pending.clear()
      }
      this.worker.onerror = (e) => fail(e.message || 'The image-processing worker could not start.')
      this.worker.onmessage = (e: MessageEvent<WorkerReply>) => {
        const msg = e.data
        if (msg.type === 'ready') return resolve()
        if (msg.type === 'fatal') return fail(msg.error)
        const p = this.pending.get(msg.id)
        if (!p) return
        if (msg.type === 'progress') return p.onProgress?.(msg.done, msg.total)
        this.pending.delete(msg.id)
        if (msg.type === 'result') p.resolve(msg.value)
        else p.reject(new Error(msg.error))
      }
    })
    // Callers that await a request see the failure there.
    this.ready.catch(() => undefined)
  }

  setImage = (r: Req<'setImage'>) => this.send<void>({ op: 'setImage', ...r })
  setGroundTruth = (r: Req<'setGroundTruth'>) => this.send<void>({ op: 'setGroundTruth', ...r })
  run = (r: Req<'run'>) => this.send<RunResponse>({ op: 'run', ...r })
  sampleRound = (r: Req<'sampleRound'>) => this.send<RoundSample>({ op: 'sampleRound', ...r })
  benchmark = (r: Req<'benchmark'>, onProgress?: Progress) => this.send<BenchmarkPoint[]>({ op: 'benchmark', ...r }, onProgress)
  sweep = (r: Req<'sweep'>, onProgress?: Progress) => this.send<SweepPoint[]>({ op: 'sweep', ...r }, onProgress)
  stages = (r: Req<'stages'>) => this.send<StagesResponse>({ op: 'stages', ...r })

  private async send<T>(request: WorkerRequest, onProgress?: Progress): Promise<T> {
    if (this.failure) throw this.failure
    const id = this.nextId++
    return new Promise<T>((resolve, reject) => {
      this.pending.set(id, { resolve: resolve as (v: unknown) => void, reject, onProgress })
      this.worker.postMessage({ id, request })
    })
  }

  terminate(): void {
    this.worker.terminate()
  }
}

let shared: EdgeClient | null = null

/** The workspace's worker, created on first use. */
export function getClient(): EdgeClient {
  shared ??= new EdgeClient()
  return shared
}

let teaching: EdgeClient | null = null

/** A second worker for the learn pages, so demos never replace the image in the studio. */
export function getTeachingClient(): EdgeClient {
  teaching ??= new EdgeClient()
  return teaching
}
