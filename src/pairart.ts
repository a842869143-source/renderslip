import { qrSVG, esc, font, filmFrame, ticketMark, backdrop } from './art.ts'
import { caseFor } from './comparisons.ts'
import type { Pair, Selection } from './comparisons.ts'
import {
  cardCredit,
  clipLabel,
  familyTitle,
  gpus,
  vramOf,
  basisNames,
  loadNames,
  pick,
  say,
  sizeOf,
  sources,
  timeLabel,
  variantTitle,
} from './core.ts'
import type { Lang } from './core.ts'
import { knownHardware } from './receipt.ts'

const ink = '#172126',
  muted = '#51606a',
  firstTone = '#bf410f',
  secondTone = '#436571'
const label = (
  x: number,
  y: number,
  s: string,
  size: number,
  max: number,
  color = ink,
  bold = false,
  end: boolean | 'center' = false,
) => {
  const width = [...s].reduce(
    (n, c) =>
      n +
      (/[^\x00-\xff]/.test(c)
        ? 1.04
        : /[MW@]/.test(c)
          ? 0.94
          : /[\s.·,il()]/.test(c)
            ? 0.33
            : /[A-Z]/.test(c)
              ? 0.74
              : 0.61),
    0,
  )
  const fitted = Math.min(size, Math.floor(max / Math.max(width, 1)))
  return (
    '<text x="' +
    x +
    '" y="' +
    y +
    '" text-anchor="' +
    (end === 'center' ? 'middle' : end ? 'end' : 'start') +
    '" font-size="' +
    fitted +
    '" font-weight="' +
    (bold ? 700 : 400) +
    '" fill="' +
    color +
    '">' +
    esc(s) +
    '</text>'
  )
}

export function pairCard(pair: Pair, lang: Lang, url: string) {
  const t = (en: string, zh: string) => say(lang, en, zh)
  const c = caseFor(pair)
  const personal = pair[1].id === 'personal'
  const title = c
    ? pick(lang, c.title)
    : personal
      ? t('Retest · unreviewed', '个人复测 · 未审核')
      : t('Two recorded runs', '两组实测记录')
  const [first, second] = pair
  const longest =
    first.outcome === 'ok' && second.outcome === 'ok' && first.time && second.time
      ? Math.max(first.time, second.time)
      : 0
  const side = pair
    .map((r, i) => {
      const x = i ? 487 : 87
      const color = r.outcome !== 'ok' ? '#ae3421' : i ? secondTone : firstTone
      const [name, mem] = knownHardware[r.gpu]
      const machine = name + (mem ? ' / ' + mem + ' GB' : '')
      const dims = [sizeOf(r), clipLabel(r, lang)].join('  ·  ')
      const settings = [
        r.steps
          ? r.steps + t(r.steps === 1 ? ' step' : ' steps', ' 步')
          : t('Steps unknown', '步数未知'),
        pick(lang, loadNames[r.load]),
      ].join('  ·  ')
      const by =
        r.id === 'personal'
          ? t('Self-report', '个人自报')
          : cardCredit(r, lang) + (sources[r.src]?.license ? ' · CC BY 4.0' : '')
      const measurement = timeLabel(r, lang) + (r.basis === 'mean' ? t(' avg', ' 均值') : '')
      return (
        '<rect x="' +
        x +
        '" y="156" width="41" height="37" rx="9" fill="' +
        color +
        '"/>' +
        label(x + 11, 183, i ? 'B' : 'A', 24, 25, 'white', true) +
        label(x + 55, 183, machine, 22, 307, ink, true) +
        label(x, 240, familyTitle(r), 32, 370, ink, true) +
        label(x, 276, variantTitle(r) || r.engine, 21, 373, muted) +
        label(x, 342, measurement, 58, 370, color, true) +
        (longest && r.time
          ? `<rect x="${x}" y="360" width="339" height="8" rx="4" fill="#edf0f2"/><rect x="${x}" y="360" width="${(339 * r.time) / longest}" height="8" rx="4" fill="${color}"/>`
          : '') +
        label(x, 409, dims, 24, 365, ink, true) +
        label(x, 447, settings, 22, 365, muted) +
        label(x, 485, by, 19, 365, muted)
      )
    })
    .join('')
  const footer = c
    ? pick(lang, c.note)
    : personal
      ? t(
          'Self-report and public reference. Check both sets of settings.',
          '个人自报与公开参考记录，请分别核对参数。',
        )
      : pair.some((r) => r.outcome !== 'ok')
        ? t('Failed attempts show target size and length.', '失败记录显示目标尺寸和时长。')
        : t(
            'These are individual reports. Conditions may differ.',
            '各次测试条件可能不同，耗时只对应记录中的机器和设置。',
          )
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" font-family="' +
    font +
    '">' +
    filmFrame() +
    '<rect x="45" y="34" width="1110" height="562" rx="20" fill="white"/>' +
    '<path fill="url(#band)" d="M65 34H1135q20 0 20 20v64H45V54q0-20 20-20Z"/>' +
    ticketMark(110, 75) +
    label(146, 88, 'RenderSlip', 35, 246, 'white', true) +
    label(1110, 88, title, 30, 704, 'white', true, true) +
    '<path stroke="#e3e7ea" stroke-width="2" d="M465 156v333"/><path stroke="#b3c2cb" stroke-width="2" stroke-dasharray="8 6" d="M866 118v400"/>' +
    side +
    qrSVG(url, 224, 896, 188) +
    label(1008, 446, t('Open comparison', '扫码查看对比'), 21, 216, ink, true, 'center') +
    '<path d="M45 519H1155" stroke="#c6cdd1" stroke-width="2" stroke-dasharray="10 8"/>' +
    '<path d="M45 504a15 15 0 0 1 0 30M1155 504a15 15 0 0 0 0 30" fill="' +
    backdrop +
    '"/>' +
    label(87, 566, footer, 21, 1030, muted) +
    '</svg>'
  )
}
export function comparisonCard(group: Selection, lang: Lang, url: string, reference = 0) {
  if (group.length === 2) return pairCard(group, lang, url)
  const t = (en: string, zh: string) => say(lang, en, zh)
  const rows = group
    .map((r, i) => {
      const h = 394 / group.length
      const y = Math.round(118 + h * (i + 0.5))
      const credit = cardCredit(r, lang) + (sources[r.src]?.license ? ' · CC BY 4.0' : '')
      const ok = r.outcome === 'ok'
      const timing =
        ok && r.time ? pick(lang, basisNames[r.basis]) : t('No finish time', '无完成用时')
      const device = gpus[r.gpu][0] + ' / ' + vramOf(r.gpu, lang)
      const settings =
        familyTitle(r) +
        (r.steps ? ' · ' + r.steps + t(r.steps === 1 ? ' step' : ' steps', ' 步') : '')
      const output = (ok ? '' : t('Target ', '目标 ')) + clipLabel(r, lang) + ' · ' + sizeOf(r)
      return (
        (i === 0 ? '' : '<path stroke="#dde3e6" d="M78 ' + Math.round(y - h / 2) + 'h755"/>') +
        '<rect x="78" y="' +
        (y - 20) +
        '" width="40" height="40" rx="10" fill="' +
        (i === reference ? firstTone : '#e8eef0') +
        '"/>' +
        label(98, y + 8, 'ABCD'[i], 22, 34, i === reference ? 'white' : ink, true, 'center') +
        label(134, y - 3, device, 23, 284, ink, true) +
        label(134, y + 27, credit, 18, 284, muted) +
        label(432, y - 3, settings, 22, 220, ink, true) +
        label(432, y + 27, output, 18, 220, muted) +
        label(
          836,
          y - 3,
          timeLabel(r, lang),
          26,
          170,
          !ok ? '#ad3631' : r.time ? firstTone : muted,
          true,
          true,
        ) +
        label(836, y + 27, timing, 18, 168, muted, false, true)
      )
    })
    .join('')
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" font-family="' +
    font +
    '">' +
    filmFrame() +
    '<rect x="45" y="34" width="1110" height="562" rx="20" fill="white"/>' +
    '<path fill="url(#band)" d="M65 34H1135q20 0 20 20v64H45V54q0-20 20-20Z"/>' +
    ticketMark(110, 75) +
    label(146, 88, 'RenderSlip', 35, 246, 'white', true) +
    label(
      1110,
      88,
      t(group.length + ' AI video runs', group.length + ' 条 AI 视频实测对比'),
      30,
      704,
      'white',
      true,
      true,
    ) +
    rows +
    '<path stroke="#b3c2cb" stroke-width="2" stroke-dasharray="8 6" d="M866 118v400M45 518H1155"/>' +
    '<path d="M45 503a15 15 0 0 1 0 30M1155 503a15 15 0 0 0 0 30" fill="' +
    backdrop +
    '"/>' +
    qrSVG(url, 232, 894, 176) +
    label(1010, 444, t('Compare settings', '扫码查看完整对比'), 21, 220, ink, true, 'center') +
    label(
      80,
      566,
      t(
        'Reference ' + 'ABCD'[reference] + '. Conditions vary. Scan for settings and sources.',
        '以 ' + 'ABCD'[reference] + ' 为参照。各条实测条件可能不同，扫码核对参数和来源。',
      ),
      21,
      1040,
      muted,
    ) +
    '</svg>'
  )
}
