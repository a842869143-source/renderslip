import { publicSite, runIndex } from './core.ts'
import type { Lang, Run } from './core.ts'

export type Pair = [Run, Run]
export type Selection = Pair | [Run, Run, Run] | [Run, Run, Run, Run]
export const maxSelection = 4

export function asSelection(rows: Run[]): Selection | undefined {
  if (rows.length < 2 || rows.length > maxSelection || new Set(rows).size !== rows.length)
    return undefined
  return rows.every((r) => runIndex.get(r.id) === r) ? (rows as Selection) : undefined
}

export function parseSelection(text: string): Selection | undefined {
  const ids = text.split('~', maxSelection + 1)
  if (ids.length > maxSelection) return undefined
  const rows: Run[] = []
  for (const id of ids) {
    const r = runIndex.get(id)
    if (!r) return undefined
    rows.push(r)
  }
  return asSelection(rows)
}

export function toggleRun(rows: Run[], r: Run) {
  if (rows.includes(r)) return rows.filter((item) => item !== r)
  return rows.length >= maxSelection ? rows : [...rows, r]
}
function story(
  slug: string,
  a: string,
  b: string,
  en: string,
  zh: string,
  noteEn: string,
  noteZh: string,
) {
  const pair: Pair = [runIndex.get(a)!, runIndex.get(b)!]
  if (pair.some((v) => !v) || a === b) throw new Error('Missing report for ' + slug)
  return { slug, pair, title: [en, zh], note: [noteEn, noteZh] }
}

// Stable, curated case studies get pre-rendered social cards. Any two other records can
// still be compared, linked and exported on demand without contacting a server.
export const comparisons = [
  story(
    '4060-laptop-10s',
    'h3lab-draft',
    'h3lab-final',
    'A 10s video on 8 GB. How long?',
    '8 GB 显存生成 10 秒视频，要等多久？',
    'Both used 243 frames at 24 fps. Compare the clips before picking a step count.',
    '两次均为 243 帧、24 fps。耗时只说明等待成本，选步数前可以对照两段样片。',
  ),
  story(
    'wan-fewer-steps',
    'wan24-dual',
    'wan24-lora',
    'Four steps took longer than eight',
    '为什么 4 步比 8 步更慢？',
    'The 4-step run also changed LoRA and guidance. Several settings differ.',
    '4 步方案同时换了 LoRA 和引导设置。这组记录无法单独判断步数对耗时的影响。',
  ),
  story(
    '5090-cold-warm',
    'chris-first',
    'chris-repeat',
    'First run or warmed up?',
    '第一次跑和热运行差多少？',
    'The second run reused loaded models and changed the seed.',
    '第二次复用已加载的模型并更换了种子。两次计时条件不同。',
  ),
]
export function caseFor(group: Selection) {
  if (group.length !== 2) return undefined
  const [a, b] = group
  return comparisons.find((c) => c.pair[0].id === a.id && c.pair[1].id === b.id)
}
export function comparisonURL(group: Selection, lang: Lang, base = publicSite, reference = 0) {
  const c = caseFor(group)
  if (c) return base + 'c/' + c.slug + '/' + (lang === 'zh' ? '?lang=zh' : '')
  const ref =
    group.length > 2 && reference > 0 && group[reference] ? '&ref=' + group[reference].id : ''
  return base + '?compare=' + group.map((r) => r.id).join('~') + '&lang=' + lang + ref
}
