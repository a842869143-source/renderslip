import {
  gpus,
  devices,
  families,
  taskNames,
  loadNames,
  outcomeNames,
  runIndex,
  publicSite,
  repoURL,
} from './core.ts'
import type { Family, Task, Load, Result, Run, Lang, Device } from './core.ts'

// A personal slip has no text fields. Only enumerations and bounded numbers leave this module.
// Keep the wire format additive. Old links will continue to open on future releases.
export const extraDevices: Record<string, Device> = {
  '3060l': ['RTX 3060 Laptop', 6],
  '3060ti': ['RTX 3060 Ti', 8],
  '3070': ['RTX 3070', 8],
  '3070ti': ['RTX 3070 Ti', 8],
  '3080': ['RTX 3080', 10],
  '3080-12': ['RTX 3080', 12],
  '3080ti': ['RTX 3080 Ti', 12],
  '3090ti': ['RTX 3090 Ti', 24],
  '4050l': ['RTX 4050 Laptop', 6],
  '4060': ['RTX 4060', 8],
  '4060ti': ['RTX 4060 Ti', 8],
  '4060ti16': ['RTX 4060 Ti', 16],
  '4070l': ['RTX 4070 Laptop', 8],
  '4070s': ['RTX 4070 SUPER', 12],
  '4070ti': ['RTX 4070 Ti', 12],
  '4080': ['RTX 4080', 16],
  '4080l': ['RTX 4080 Laptop', 12],
  '5060': ['RTX 5060', 8],
  '5060ti8': ['RTX 5060 Ti', 8],
  '5070': ['RTX 5070', 12],
  '5080': ['RTX 5080', 16],
  '5080l': ['RTX 5080 Laptop', 16],
  '9070xt': ['RX 9070 XT', 16],
  a770: ['Intel Arc A770', 16],
}
export const knownHardware = { ...gpus, ...extraDevices }
export const personalGPU = [
  ...devices.filter((d) => gpus[d][2] !== 'cap'),
  ...Object.keys(extraDevices),
].sort((a, b) => knownHardware[a][0].localeCompare(knownHardware[b][0], 'en', { numeric: true }))
export const editions: Record<Family, string[]> = {
  h3: ['MiniMax H3', 'pi-H3 1.0', 'pi-H3 1.5', 'FastH3', 'HyperFlow H3 Flash', 'Sulphur 3'],
  wan: ['TI2V 5B', 'A14B'],
  ltx: ['LTX-Video 2B', 'LTX-2', 'LTX-2.3', 'LTX-2.5'],
  hy: ['HunyuanVideo', 'HunyuanVideo 1.5'],
}
export const modes = [
  'unspecified',
  'FP16',
  'BF16',
  'FP8',
  'INT8',
  'NVFP4',
  'GGUF',
  'Turbo',
  'LoRA',
  'Distilled',
  'INT8 + LoRA',
  'FP8 + LoRA',
] as const
export const engines = ['ComfyUI', 'ltx-pipelines', 'Diffusers', 'Other'] as const
export const timings = ['wall', 'exec', 'reported'] as const
type Mode = (typeof modes)[number]
type Engine = (typeof engines)[number]
type Timing = (typeof timings)[number]

export interface Draft {
  gpu: string
  ram: number
  family: Family
  edition: string
  task: Task
  mode: Mode
  engine: Engine
  width: number
  height: number
  clip: number
  frames: number
  fps: number
  steps: number
  outcome: Result
  seconds: number
  load: Load
  peak: number
  timing: Timing
  base: string
}
export const blank: Draft = {
  gpu: '',
  ram: 0,
  family: 'h3',
  edition: '',
  task: 't2v',
  mode: 'unspecified',
  engine: 'ComfyUI',
  width: 0,
  height: 0,
  clip: 0,
  frames: 0,
  fps: 0,
  steps: 0,
  outcome: 'ok',
  seconds: 0,
  load: 'unknown',
  peak: 0,
  timing: 'wall',
  base: '',
}
export type Field = keyof Draft
export const limits = {
  ram: 4096,
  width: 16384,
  height: 16384,
  clip: 3600,
  frames: 500000,
  fps: 480,
  steps: 10000,
  seconds: 604800,
  peak: 1024,
}
const integer = new Set(['frames', 'steps', 'width', 'height'])
const validNum = (x: unknown, k: keyof typeof limits): x is number =>
  typeof x === 'number' &&
  Number.isFinite(x) &&
  x >= 0 &&
  x <= limits[k] &&
  Math.round(x * 1000) / 1000 === x &&
  (!integer.has(k) || Number.isInteger(x))
export function validate(d: Draft) {
  const fields: Field[] = []
  for (const k of Object.keys(limits) as (keyof typeof limits)[])
    if (!validNum(d[k], k)) fields.push(k)
  if (!personalGPU.includes(d.gpu)) fields.push('gpu')
  for (const [k, vals] of Object.entries({
    task: Object.keys(taskNames),
    family: Object.keys(families),
    mode: modes,
    engine: engines,
    load: Object.keys(loadNames),
    outcome: Object.keys(outcomeNames),
    timing: timings,
  })) {
    const key = k as Field
    if (!(vals as readonly unknown[]).includes(d[key])) fields.push(key)
  }
  if (
    typeof d.edition !== 'string' ||
    (d.edition && (!Object.hasOwn(editions, d.family) || !editions[d.family].includes(d.edition)))
  )
    fields.push('edition')
  if (typeof d.base !== 'string' || (d.base && !runIndex.has(d.base))) fields.push('base')
  if (!d.width) fields.push('width')
  if (!d.height) fields.push('height')
  if (!d.clip) fields.push('clip')
  if (d.outcome === 'ok' && !d.seconds) fields.push('seconds')
  return [...new Set(fields)]
}
export function editionOf(r: Run) {
  if (r.family === 'ltx')
    return r.variant.includes('2.5') ? 'LTX-2.5' : r.variant.includes('2B') ? 'LTX-Video 2B' : ''
  if (r.family === 'hy') return r.variant.includes('1.5') ? 'HunyuanVideo 1.5' : 'HunyuanVideo'
  if (r.family === 'wan')
    return r.variant.includes('A14B') ? 'A14B' : r.variant.includes('5B') ? 'TI2V 5B' : ''
  if (r.src === 'flash') return 'HyperFlow H3 Flash'
  if (r.src === 'rdna') return 'Sulphur 3'
  return r.variant.startsWith('FastH3')
    ? 'FastH3'
    : r.variant.startsWith('pi-H3')
      ? 'pi-H3 1.0'
      : 'MiniMax H3'
}
export function challenge(r: Run): Draft {
  return { ...fromRun(r), gpu: '', ram: 0 }
}
export const requestURL = (r: Run, lang: Lang, base = publicSite) =>
  base + '?retest=' + r.id + '&lang=' + lang
export function fromRun(r: Run): Draft {
  return {
    ...blank,
    base: r.id,
    gpu: personalGPU.includes(r.gpu) ? r.gpu : '',
    ram: r.ram || 0,
    family: r.family,
    edition: editionOf(r),
    task: r.task,
    engine: r.engine.startsWith('ComfyUI') ? 'ComfyUI' : 'ltx-pipelines',
    width: r.width || 0,
    height: r.height || 0,
    clip: r.clip || 0,
    frames: r.frames || 0,
    fps: r.fps || 0,
    steps: r.steps || 0,
  }
}
// Do not stringify the input object directly. It might contain keys from a local JSON export.
export function projectDraft(input: Draft): Draft {
  const safe = { ...blank }
  for (const k of Object.keys(blank) as Field[]) Object.assign(safe, { [k]: input[k] })
  if (validate(safe).length) throw new Error('Invalid slip')
  return safe
}
export function toPersonal(input: Draft): Run {
  const d = projectDraft(input)
  return {
    id: 'personal',
    src: '',
    anchor: '',
    note: '',
    gpu: d.gpu,
    ram: d.ram || undefined,
    family: d.family,
    edition: d.edition,
    variant: d.mode === 'unspecified' ? '' : d.mode,
    task: d.task,
    engine: d.engine,
    width: d.width,
    height: d.height,
    clip: d.clip,
    frames: d.frames || undefined,
    fps: d.fps || undefined,
    steps: d.steps || undefined,
    outcome: d.outcome,
    load: d.load,
    vramPeak: d.peak ? d.peak + ' GB' : undefined,
    time: d.outcome === 'ok' ? d.seconds : undefined,
    spent: d.outcome !== 'ok' ? d.seconds || undefined : undefined,
    basis: d.outcome === 'ok' ? d.timing : 'none',
  }
}
const order: Field[] = [
  'gpu',
  'ram',
  'family',
  'task',
  'mode',
  'engine',
  'width',
  'height',
  'clip',
  'frames',
  'fps',
  'steps',
  'outcome',
  'seconds',
  'load',
  'peak',
  'timing',
  'base',
  'edition',
]
export function encodeSlip(input: Draft) {
  const d = projectDraft(input)
  return 's1=' + order.map((k) => encodeURIComponent(d[k])).join('~')
}
export function decodeSlip(hash: string): Draft | null {
  const value = hash.replace(/^#/, '')
  if (!value.startsWith('s1=') || value.length > 500) return null
  const parts = value.slice(3).split('~')
  if (parts.length === order.length - 1) parts.push('')
  if (parts.length !== order.length) return null
  try {
    const d = { ...blank }
    order.forEach((k, i) => {
      const s = decodeURIComponent(parts[i])
      if (typeof blank[k] === 'number' && !/^(?:0|[1-9]\d{0,5})(?:\.\d{1,3})?$/.test(s))
        throw new Error('number')
      Object.assign(d, { [k]: typeof blank[k] === 'number' ? Number(s) : s })
    })
    return projectDraft(d)
  } catch {
    return null
  }
}
export const personalURL = (d: Draft, lang: Lang, base = publicSite) =>
  base + (lang === 'zh' ? '?lang=zh' : '') + '#' + encodeSlip(d)
export const jsonSlip = (input: Draft) =>
  JSON.stringify({ schema: 'renderslip/v1', run: projectDraft(input) }, null, 2)
export function issueURL(input: Draft) {
  const d = projectDraft(input)
  const q = new URLSearchParams({
    title: '[Run] ' + knownHardware[d.gpu][0] + ' / ' + families[d.family] + ' / ' + d.outcome,
    body: [
      'Public evidence or reproduction link (required before indexing)',
      '',
      'Exact model version, changes, caching, and measurement method',
      '',
      'I confirm the output or failure and can share these facts under CC BY 4.0. [ ]',
      '',
      'Please remove sensitive data before posting. Do not attach raw history, logs, prompts or media.',
      '',
      '```json',
      jsonSlip(d),
      '```',
    ].join('\n'),
  })
  return repoURL + '/issues/new?' + q
}
export function requestedGPU(id: string) {
  if (!personalGPU.includes(id)) return ''
  const q = new URLSearchParams({
    title: '[Request] ' + knownHardware[id][0] + ' / ' + knownHardware[id][1] + ' GB',
    body: 'Which video model and input type?\n\nDesired output and time budget\n\nOptional public source\n',
  })
  return repoURL + '/issues/new?' + q
}
