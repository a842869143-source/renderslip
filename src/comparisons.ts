import { publicSite, runIndex } from './core.ts'
import type { Lang, Run } from './core.ts'

export type Pair = [Run, Run]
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
export function caseFor([a, b]: Pair) {
  return comparisons.find((c) => c.pair[0].id === a.id && c.pair[1].id === b.id)
}
export function comparisonURL(pair: Pair, lang: Lang, base = publicSite) {
  const c = caseFor(pair)
  if (c) return base + 'c/' + c.slug + '/' + (lang === 'zh' ? '?lang=zh' : '')
  return base + '?compare=' + pair.map((r) => r.id).join('~') + '&lang=' + lang
}
