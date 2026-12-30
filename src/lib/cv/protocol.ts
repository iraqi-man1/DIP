import type { Algorithm, NoiseSettings, Settings } from '../types'
import type { ImageInput, RoundSample } from './engine'

export type WorkerRequest =
  | { op: 'setImage'; image: ImageInput }
  | { op: 'setGroundTruth'; mask: Uint8Array | null }
  | { op: 'run'; algorithms: Algorithm[]; settings: Settings; noise: NoiseSettings; tolerance: number; repeats: number }
  | { op: 'sampleRound'; settings: Settings; noise: NoiseSettings; round: number; batches: RoundSample['batches'] | null }
  | { op: 'benchmark'; settings: Settings; noise: NoiseSettings; scales: number[]; repeats: number }
  | { op: 'sweep'; type: 'gaussian' | 'saltPepper'; levels: number[]; trials: number; settings: Settings; tolerance: number; seed: number }
  | { op: 'stages'; algorithm: Algorithm; settings: Settings }

export type WorkerReply =
  | { type: 'ready' }
  | { type: 'fatal'; error: string }
  | { type: 'progress'; id: number; done: number; total: number }
  | { type: 'result'; id: number; value: unknown }
  | { type: 'error'; id: number; error: string }
