import {
  asOf,
  authorOf,
  basisNames,
  familyTitle,
  gpus,
  loadNames,
  outcomeNames,
  pick,
  ramOf,
  refLink,
  runIndex,
  runURL,
  say,
  sources,
  taskNames,
  vramOf,
  workflowLink,
} from './core.ts'
import type { Lang, Run } from './core.ts'

function cell(value: string | number | undefined) {
  if (value === undefined) return ''
  if (typeof value === 'number') return String(value)
  // Quote every string and treat possible formulas as literal text in spreadsheets.
  const literal = /^[\t\r\n]|^\s*[=+\-@]/.test(value) ? "'" + value : value
  return '"' + literal.replaceAll('"', '""') + '"'
}

export function recordsCSV(rows: Run[], lang: Lang) {
  const t = (en: string, zh: string) => say(lang, en, zh)
  const header = [
    t('Record', '记录'),
    t('GPU', '显卡'),
    t('VRAM', '显存'),
    t('RAM', '主存'),
    t('Model', '模型'),
    t('Variant', '配置'),
    t('Runtime', '运行环境'),
    t('Input', '输入'),
    t('Width (px)', '宽度（像素）'),
    t('Height (px)', '高度（像素）'),
    t('Size note', '尺寸备注'),
    t('Clip (s)', '成片时长（秒）'),
    t('Target if failed (s)', '未完成时的目标时长（秒）'),
    t('Frames', '帧数'),
    t('FPS', '帧率'),
    t('Steps', '步数'),
    t('Load', '冷热'),
    t('Result', '结果'),
    t('Render time (s)', '完成用时（秒）'),
    t('Stopped after (s)', '停止前用时（秒）'),
    t('Timing', '计时口径'),
    t('Trials', '次数'),
    t('Min (s)', '最小值（秒）'),
    t('Max (s)', '最大值（秒）'),
    t('Peak VRAM', '显存峰值'),
    t('Peak RAM', '主存峰值'),
    t('Author', '作者'),
    t('Source', '来源'),
    t('License', '许可'),
    t('Workflow or guide', '工作流或教程'),
    t('Sample', '样片'),
    t('Run URL', '实测链接'),
    t('Catalog date', '实测库日期'),
  ]
  const data = rows.map((r) => {
    if (runIndex.get(r.id) !== r) throw new Error('Only public records can be exported')
    const ok = r.outcome === 'ok'
    return [
      r.id,
      gpus[r.gpu][0],
      vramOf(r.gpu, lang),
      ramOf(r),
      familyTitle(r),
      r.variant,
      r.engine,
      pick(lang, taskNames[r.task]),
      r.width,
      r.height,
      r.sizeNote,
      ok ? r.clip : undefined,
      ok ? undefined : r.clip,
      r.frames,
      r.fps,
      r.steps,
      pick(lang, loadNames[r.load]),
      pick(lang, outcomeNames[r.outcome]),
      ok ? r.time : undefined,
      ok ? undefined : r.spent,
      pick(lang, basisNames[r.basis]),
      r.repeats,
      r.range?.[0],
      r.range?.[1],
      r.vramPeak,
      r.ramPeak,
      authorOf(r),
      refLink(r),
      sources[r.src].license,
      workflowLink(r),
      r.sample ? refLink(r, r.sample) : '',
      runURL(r, lang),
      asOf,
    ]
  })
  return '\ufeff' + [header, ...data].map((row) => row.map(cell).join(',')).join('\r\n') + '\r\n'
}
