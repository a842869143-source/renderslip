import { blank, knownHardware, personalGPU, projectDraft } from './receipt.ts'
import type { Draft } from './receipt.ts'

export const fileLimit = 8 * 1024 * 1024
type Obj = Record<string, unknown>
const dict = (o: unknown): o is Obj => typeof o === 'object' && !!o && !Array.isArray(o)
const num = (x: unknown, limit = 604800) =>
  typeof x === 'number' && Number.isFinite(x) && x > 0 && x <= limit ? Math.round(x * 1000) / 1000 : 0
const int = (x: unknown, max: number) => (Number.isInteger(x) ? num(x, max) : 0)
const list = (o: unknown) => (Array.isArray(o) ? o : [])
export interface Imported {
  values: Partial<Draft>
  source: 'history' | 'benchmark' | 'slip'
  cached?: number
  noSampling?: boolean
  unconfirmed?: boolean
}
function gpuName(value: unknown, mb: unknown) {
  if (typeof value !== 'string') return ''
  const model = value
    .slice(0, 200)
    .replace(/^.*?NVIDIA GeForce /i, '')
    .replace(/ GPU.*$| :.*$/i, '')
    .trim()
  const candidates = personalGPU.filter(
    (k) => model.toLowerCase() === knownHardware[k][0].toLowerCase(),
  )
  return candidates.length === 1
    ? candidates[0]
    : candidates.find((k) => knownHardware[k][1] === Math.round(num(mb, 1048576) / 1024)) || ''
}
function history(data: Obj): Imported | null {
  if (!dict(data.status) || !Array.isArray(data.status.messages)) return null
  const messages = data.status.messages.filter((v) => Array.isArray(v) && dict(v[1]))
  const start = messages.find(([t]) => t === 'execution_start')?.[1]
  const end = messages.find(([t]) =>
    ['execution_success', 'execution_interrupted', 'execution_error'].includes(t),
  )
  if (!start || !end || start.prompt_id !== end[1].prompt_id) return null
  const [kind, last] = end
  const cached = messages.find(([t]) => t === 'execution_cached')?.[1]
  const nodes = list(cached?.nodes)
  const graph = list(data.prompt)[2]
  // Only accept a single unambiguous numeric setting. Never copy prompt strings, filenames or node titles.
  const entries = dict(graph)
    ? Object.entries(graph).filter(([, v]) => dict(v) && dict(v.inputs))
    : []
  const field = (key: string, max: number, allowed: RegExp) => {
    const values = entries.flatMap(([, node]) => {
      if (
        !dict(node) ||
        typeof node.class_type !== 'string' ||
        !allowed.test(node.class_type) ||
        !dict(node.inputs)
      )
        return []
      const x = int(node.inputs[key], max)
      return x ? [x] : []
    })
    return new Set(values).size === 1 ? values[0] : 0
  }
  const dimensions =
    /LatentVideo|ImageToVideo|TextToVideo|Empty.*Video|VideoLatent|Video.*Latent|H3.*Video/i
  const sampler = /Sampler|Scheduler/i
  const steps = field('steps', 10000, sampler),
    frames = field('length', 500000, dimensions)
  const fps =
    field('fps', 480, /CreateVideo|VideoCombine/i) || field('frame_rate', 480, /VideoCombine/i)
  const failed = kind === 'execution_error'
  const oom =
    failed &&
    typeof last.exception_type === 'string' &&
    /(^|\.)(?:OutOfMemoryError|CUDAOutOfMemoryError)$/.test(last.exception_type)
  const ok = kind === 'execution_success'
  const samplers = entries.filter(
    ([, n]) => dict(n) && typeof n.class_type === 'string' && /Sampler/i.test(n.class_type),
  )
  const skipped =
    samplers.length > 0 && samplers.every(([id]) => nodes.includes(id) || nodes.includes(Number(id)))
  const seconds =
    typeof start.timestamp === 'number' && typeof last.timestamp === 'number'
      ? num((last.timestamp - start.timestamp) / 1000)
      : 0
  return {
    source: 'history',
    cached: nodes.length,
    unconfirmed: ok,
    noSampling: ok && skipped,
    values: {
      timing: 'exec',
      seconds: ok && skipped ? 0 : seconds,
      steps,
      frames,
      fps,
      clip: frames && fps ? num(frames / fps, 3600) : 0,
      height: field('height', 16384, dimensions),
      width: field('width', 16384, dimensions),
      outcome: ok ? 'ok' : oom ? 'oom' : failed ? 'failed' : 'cancelled',
      engine: 'ComfyUI',
      load: 'unknown',
    },
  }
}
function benchmark(data: Obj): Imported | null {
  const b = data.benchmark_data,
    device = data.device_info
  if (!dict(b) || !dict(device) || !num(b.execution_elapsed_time)) return null
  const samples = list(data.sampling_data)
  const noSampling = samples.length === 0
  return {
    source: 'benchmark',
    noSampling,
    unconfirmed: true,
    values: {
      engine: 'ComfyUI',
      timing: 'exec',
      seconds: noSampling ? 0 : num(b.execution_elapsed_time),
      load: 'unknown',
      gpu: gpuName(device.name, device.total_vram),
      steps: samples.length === 1 && dict(samples[0]) ? int(samples[0].steps, 10000) : 0,
      outcome: 'ok',
    },
  }
}
export function parseFile(text: string): Imported[] {
  if (text.length > fileLimit) throw new Error('size')
  let data: unknown
  try {
    data = JSON.parse(text.replace(/^\uFEFF/, ''))
  } catch {
    throw new Error('format')
  }
  if (!dict(data)) throw new Error('format')
  if (data.schema === 'renderslip/v1') {
    if (!dict(data.run)) throw new Error('format')
    return [{ source: 'slip', values: projectDraft({ ...blank, ...data.run }) }]
  }
  const one = benchmark(data) || history(data)
  if (one) return [one]
  // History can contain many jobs. Show only safe fields and let the user pick a result.
  const all = Object.values(data)
    .filter(dict)
    .map(history)
    .filter((v): v is Imported => !!v)
  if (!all.length) throw new Error('format')
  return all.slice(-100).reverse()
}
