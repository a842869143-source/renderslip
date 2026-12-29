import catalog from '../data/catalog.json' with { type: 'json' }
import rows from '../data/runs.json' with { type: 'json' }

export type Lang = 'en' | 'zh'
export type Family = 'h3' | 'ltx' | 'wan' | 'hy'
export type Task = 't2v' | 'i2v' | 'flf' | 'ref' | 'other'
export type Result = 'ok' | 'invalid' | 'oom' | 'stall' | 'failed' | 'cancelled'
export type Load = 'warm' | 'cold' | 'unknown'
export type Basis = 'wall' | 'exec' | 'approx' | 'mean' | 'reported' | 'none'
export type Device = [string, number | null, ('shared' | 'cap')?]
export interface Source {
  author: string
  repo?: string
  sha?: string
  file?: string
  url?: string
  license?: string
}

export interface Run {
  id: string
  src: string
  line?: number
  anchor: string
  author?: string
  authorProfile?: string
  gpu: string
  ram?: number
  ramUnit?: string
  family: Family
  variant: string
  edition?: string
  task: Task
  engine: string
  width?: number
  height?: number
  sizeNote?: string
  frames?: number
  fps?: number
  clip?: number
  steps?: number
  load: Load
  outcome: Result
  time?: number
  spent?: number
  basis: Basis
  repeats?: number
  range?: [number, number]
  vramPeak?: string
  ramPeak?: string
  minutes?: number
  example?: string
  externalExample?: string
  sample?: string
  note: string
}

export const project = 'a842869143-source/renderslip'
export const repoURL = 'https://github.com/' + project
export const publicSite = 'https://a842869143-source.github.io/renderslip/'
export const sources: Record<string, Source> = catalog.sources
export const gpus = catalog.gpus as unknown as Record<string, Device>
export const families = catalog.families
export const notes: Record<string, string[]> = catalog.notes
export const asOf = catalog.date
export const runs = rows as Run[]
export const runIndex = new Map(runs.map((r) => [r.id, r]))
export const unknown = '—'
export const say = (lang: Lang, en: string, zh: string) => (lang === 'zh' ? zh : en)
export const pick = (lang: Lang, pair: string[]) => pair[lang === 'zh' ? 1 : 0]
export const taskNames = {
  t2v: ['Text to video', '文生视频'],
  i2v: ['Image to video', '图生视频'],
  flf: ['First & last frames', '首尾帧'],
  ref: ['Reference to video', '参考生视频'],
  other: ['Input unspecified', '输入未注明'],
}
export const outcomeNames = {
  ok: ['Completed', '已完成'],
  oom: ['Out of memory', '显存不足'],
  stall: ['Stalled', '运行停滞'],
  invalid: ['Bad output', '无效输出'],
  failed: ['Failed', '运行失败'],
  cancelled: ['Cancelled', '手动中止'],
}
export const loadNames = {
  cold: ['Cold start', '冷启动'],
  warm: ['Warm run', '热运行'],
  unknown: ['Load unknown', '冷热未知'],
}
export const basisNames = {
  wall: ['End to end', '全程用时'],
  exec: ['Prompt execution', '提示执行用时'],
  approx: ['Approximate', '约数'],
  mean: ['Mean', '平均用时'],
  reported: ['Author timing', '作者计时'],
  none: ['No completion time', '无完成用时'],
}
export const familyTitle = (r: Run) =>
  r.edition
    ? r.family === 'wan'
      ? 'Wan 2.2 ' + r.edition
      : r.edition
    : r.src === 'flash'
      ? 'HyperFlow H3 Flash'
      : r.src === 'rdna'
        ? 'Sulphur 3'
        : r.family === 'ltx' && r.variant.startsWith('2.5')
          ? 'LTX-2.5'
          : r.family === 'ltx' && r.variant.startsWith('Video')
            ? 'LTX-Video'
            : r.family === 'hy' && r.variant.startsWith('1.5')
              ? 'HunyuanVideo 1.5'
              : families[r.family]
export const variantTitle = (r: Run) => r.variant.replace(/^(?:2\.5|2\.2|1\.5|Video) /, '').trim()
export const sizeOf = (r: Run) =>
  r.width && r.height ? r.width + ' × ' + r.height : r.sizeNote || unknown
export const ramOf = (r: Run) => (r.ram ? r.ram + ' ' + (r.ramUnit || 'GB') : unknown)
export const ramClasses = [8, 16, 24, 32, 48, 64, 96, 128, 192, 256, 512]
export const devices = Object.keys(gpus).sort(
  (a, b) =>
    (gpus[a][1] ?? 999) - (gpus[b][1] ?? 999) ||
    gpus[a][0].localeCompare(gpus[b][0], 'en', { numeric: true }),
)
export const vramSizes = [
  ...new Set(devices.map((id) => gpus[id][1]).filter((x): x is number => x !== null)),
]
export function vramOf(id: string, lang: Lang) {
  const [, v, kind] = gpus[id]
  if (kind === 'shared') return say(lang, 'Unified', '统一内存')
  if (kind === 'cap') return say(lang, '8188 MiB cap', '限额 8188 MiB')
  return v + ' GB'
}
export function duration(t: number | undefined, lang: Lang, exact = false) {
  if (t === undefined) return unknown
  if (exact) return t + say(lang, ' s', ' 秒')
  if (t < 60) return (Math.round(t * 10) / 10 || t) + say(lang, 's', ' 秒')
  const rounded = Math.round(t),
    h = Math.floor(rounded / 3600),
    m = Math.floor((rounded % 3600) / 60),
    s = rounded % 60
  return [
    h ? h + say(lang, 'h', ' 小时') : '',
    m ? m + say(lang, 'm', ' 分') : '',
    s ? s + say(lang, 's', ' 秒') : '',
  ]
    .filter(Boolean)
    .join(' ')
}
export function clipLabel(r: Run, lang: Lang) {
  if (r.clip !== undefined) return +r.clip.toFixed(3) + say(lang, 's', ' 秒')
  return r.frames ? r.frames + say(lang, ' frames', ' 帧') : unknown
}
export const timeLabel = (r: Run, lang: Lang) =>
  r.outcome === 'ok'
    ? r.time === undefined
      ? say(lang, 'Untimed', '未计时')
      : (r.basis === 'approx' ? '≈ ' : '') + duration(r.time, lang)
    : pick(lang, outcomeNames[r.outcome])
export function refLink(r: Run, file?: string) {
  const source = sources[r.src]
  if (!source) return ''
  if (source.url) return source.url
  return (
    'https://github.com/' +
    source.repo +
    '/blob/' +
    source.sha +
    '/' +
    (file ?? source.file) +
    (file ? '' : '#L' + r.line)
  )
}
export const workflowLink = (r: Run) => r.externalExample || (r.example ? refLink(r, r.example) : '')
export const authorOf = (r: Run) => r.author || sources[r.src]?.author || ''
// Static English images are rendered on machines without CJK fonts. In that case
// credit the author's public profile. The original name remains on the source page.
export const cardCredit = (r: Run, lang: Lang) =>
  lang === 'en' && r.authorProfile ? r.authorProfile : authorOf(r)
export const runURL = (r: Run, lang: Lang, base = publicSite) =>
  base + 'r/' + r.id + '/' + (lang === 'zh' ? '?lang=zh' : '')
export const badgeURL = (r: Run, base = publicSite) => base + 'badges/' + r.id + '.svg'

export interface Filters {
  gpu: string
  ram: number
  clip: number
  budget: number
  task: Task | 'all'
  model: Family | 'all'
  pixels: number
  load: Load | 'all'
  engine: 'all' | 'comfy' | 'ltx'
  orientation: 'all' | 'portrait' | 'landscape' | 'square'
  examples: boolean
  samples: boolean
}
export const empty: Filters = {
  gpu: 'all',
  ram: 0,
  clip: 0,
  budget: 0,
  model: 'all',
  task: 'all',
  pixels: 0,
  load: 'all',
  engine: 'all',
  orientation: 'all',
  examples: false,
  samples: false,
}
export const initial: Filters = { ...empty, gpu: '4060l', ram: 32, clip: 10, budget: 15 }
export const presets: [string, Filters][] = [
  ['4060l', initial],
  ['3060', { ...empty, gpu: '3060', clip: 8, budget: 7 }],
  ['4090l', { ...empty, gpu: '4090l', clip: 10, budget: 2 }],
  ['5090', { ...empty, gpu: '5090', model: 'ltx', clip: 5, budget: 20, pixels: 2160 }],
]
export function hardwareMatch(r: Run, gpu: string) {
  if (gpu === 'all') return true
  if (gpu.startsWith('vram-')) return gpus[r.gpu][1] === Number(gpu.slice(5))
  return r.gpu === gpu
}
export const shortSide = (r: Run) => (r.width && r.height ? Math.min(r.width, r.height) : 0)
export function matches(r: Run, f: Filters) {
  if (!hardwareMatch(r, f.gpu)) return false
  if (f.model !== 'all' && r.family !== f.model) return false
  if (f.task !== 'all' && r.task !== f.task) return false
  if (f.load !== 'all' && r.load !== f.load) return false
  if (f.engine !== 'all' && (r.engine.startsWith('ComfyUI') ? 'comfy' : 'ltx') !== f.engine)
    return false
  if (f.orientation !== 'all') {
    if (!r.width || !r.height) return false
    if (
      (r.width > r.height ? 'landscape' : r.width === r.height ? 'square' : 'portrait') !==
      f.orientation
    )
      return false
  }
  if (f.pixels > shortSide(r)) return false
  if (f.examples && !workflowLink(r)) return false
  if (f.samples && !r.sample) return false
  return true
}
export type Flag = 'fit' | 'over' | 'short' | 'ram' | 'unknown' | 'failed'
export function flags(r: Run, f: Filters): Flag[] {
  if (r.outcome !== 'ok') return ['failed']
  const issues: Flag[] = []
  // Time and memory limits are never inferred from another device or linearly scaled.
  if (f.ram && r.ram && r.ram > f.ram) issues.push('ram')
  if (f.clip && r.clip !== undefined && r.clip < f.clip) issues.push('short')
  if (f.budget && r.time !== undefined && r.time > f.budget * 60) issues.push('over')
  if (!r.time || (f.ram && !r.ram) || (f.clip && !r.clip)) issues.push('unknown')
  return issues.length ? issues : ['fit']
}
export const flagNames = {
  fit: ['Within target', '符合目标'],
  over: ['Over budget', '超预算'],
  short: ['Too short', '时长不足'],
  ram: ['More RAM', '主存更高'],
  unknown: ['Missing data', '数据不足'],
  failed: ['Not completed', '未完成'],
}
export const order = ['fit', 'over', 'short', 'ram', 'unknown', 'failed'] as const
export function score(r: Run, f: Filters) {
  const list = flags(r, f)
  return { run: r, flags: list, flag: list[0] }
}
export type Scored = ReturnType<typeof score>
export type Sort = 'target' | 'time' | 'length' | 'pixels'
export function search(f: Filters, sort: Sort = 'target', pool = runs) {
  return pool
    .filter((r) => matches(r, f))
    .map((r) => score(r, f))
    .sort((a, b) => {
      const ra = a.run,
        rb = b.run
      const rank = order.indexOf(a.flag) - order.indexOf(b.flag)
      const wait = (ra.time ?? Infinity) - (rb.time ?? Infinity)
      const px = shortSide(rb) - shortSide(ra)
      const length = (rb.clip || 0) - (ra.clip || 0)
      const metric =
        sort === 'time' ? wait : sort === 'length' ? length : sort === 'pixels' ? px : rank
      return (
        metric ||
        rank ||
        a.flags.length - b.flags.length ||
        wait ||
        px ||
        length ||
        ra.id.localeCompare(rb.id)
      )
    })
}
// Counterfactual filters always point to an actual timed completion on the same GPU.
// Never recommend relaxing RAM on the basis of a missing value, or treating an OOM as slow.
export function alternatives(f: Filters, pool = runs) {
  const answer: { change: 'budget' | 'clip' | 'pixels' | 'ram'; target: number; run: Run }[] = []
  if (!Object.hasOwn(gpus, f.gpu) || search(f, 'target', pool).some((v) => v.flag === 'fit'))
    return answer
  for (const change of ['budget', 'clip', 'pixels', 'ram'] as const) {
    if (!f[change]) continue
    const options = search({ ...f, [change]: 0 }, 'target', pool)
      .filter((v) => v.flag === 'fit')
      .map(({ run }) => ({
        change,
        run,
        target:
          change === 'budget'
            ? Math.ceil(run.time! / 60)
            : change === 'pixels'
              ? shortSide(run)
              : (run[change] ?? 0),
      }))
      .filter(
        (s) => s.target > 0 && s.target !== f[change] && (change !== 'budget' || s.target <= 1440),
      )
      .sort((a, b) =>
        change === 'budget' || change === 'ram' ? a.target - b.target : b.target - a.target,
      )
    if (options[0]) answer.push(options[0])
  }
  return answer
}

export function missing(r: Run, f: Filters, lang: Lang) {
  return [
    !r.time ? say(lang, 'render time', '用时') : '',
    f.ram && !r.ram ? say(lang, 'system RAM', '主存') : '',
    f.clip && !r.clip ? say(lang, 'clip length', '时长') : '',
  ]
    .filter(Boolean)
    .join(say(lang, ', ', '、'))
}
export function queryFor(f: Filters) {
  const q = new URLSearchParams()
  for (const k of Object.keys(f) as (keyof Filters)[]) if (f[k] !== empty[k]) q.set(k, String(f[k]))
  if (f.gpu === 'all') q.set('gpu', 'all')
  return q
}
const has = (v: object, k: string) => Object.hasOwn(v, k)
export function readQuery(q: URLSearchParams, defaults = initial): Filters {
  const pick = (k: string, values: readonly string[], d: string) =>
    values.includes(q.get(k) ?? '') ? q.get(k)! : d
  const num = (k: string, limit: number, d = 0) =>
    q.has(k) && /^\d{1,4}(?:\.\d{1,3})?$/.test(q.get(k)!) && Number(q.get(k)) <= limit
      ? Number(q.get(k))
      : d
  if (!Object.keys(empty).some((k) => q.has(k))) return { ...defaults }
  return {
    gpu: pick('gpu', ['all', ...devices, ...vramSizes.map((n) => 'vram-' + n)], 'all'),
    ram: num('ram', 4096),
    clip: num('clip', 600),
    budget: num('budget', 1440),
    pixels: num('pixels', 8192),
    model: has(families, q.get('model') || '') ? (q.get('model') as Family) : 'all',
    task: has(taskNames, q.get('task') || '') ? (q.get('task') as Task) : 'all',
    load: pick('load', ['warm', 'cold', 'unknown'], 'all') as Filters['load'],
    engine: pick('engine', ['comfy', 'ltx'], 'all') as Filters['engine'],
    orientation: pick(
      'orientation',
      ['portrait', 'landscape', 'square'],
      'all',
    ) as Filters['orientation'],
    examples: q.get('examples') === 'true',
    samples: q.get('samples') === 'true',
  }
}
