import { encode } from 'uqr'
import {
  cardCredit,
  clipLabel,
  duration,
  familyTitle,
  loadNames,
  pick,
  ramOf,
  say,
  sizeOf,
  taskNames,
  timeLabel,
  variantTitle,
  vramOf,
} from './core.ts'
import { knownHardware } from './receipt.ts'
import type { Lang, Run } from './core.ts'

export const esc = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
export const font = 'Arial, DejaVu Sans, PingFang SC, Noto Sans SC, Microsoft YaHei, sans-serif'
const ink = '#1a2227'
export function qrData(url: string) {
  const code = encode(url, { ecc: 'M', border: 4 })
  let path = ''
  for (let y = 0; y < code.size; y++)
    for (let x = 0; x < code.size; x++) if (code.data[y][x]) path += 'M' + x + ' ' + y + 'h1v1h-1Z'
  return { size: code.size, path }
}
export const qrSVG = (url: string, side: number, x = 0, y = 0) => {
  const { size, path } = qrData(url)
  return (
    '<svg x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    side +
    '" height="' +
    side +
    '" viewBox="0 0 ' +
    size +
    ' ' +
    size +
    '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path fill="' +
    ink +
    '" d="' +
    path +
    '"/></svg>'
  )
}
// A film frame and the same punched ticket used on the finder. All paths stay
// outside the QR quiet zone, including when printed from the offline build.
export const backdrop = '#121a1e'
export function filmFrame() {
  const holes = Array.from(
    { length: 38 },
    (_, i) => '<rect x="' + (36 + i * 30) + '" y="12" rx="2.5" width="18" height="10"/>',
  ).join('')
  return `<defs>
    <linearGradient id="band" x2="1" y2="0.17"><stop stop-color="#25333a"/><stop offset="1" stop-color="#374c55"/></linearGradient>
    <g id="holes">${holes}</g>
  </defs>
  <rect width="1200" height="630" fill="${backdrop}"/>
  <g fill="#4d6068"><use href="#holes"/><use href="#holes" y="596"/></g>`
}
export function ticketMark(x: number, y: number) {
  return `<g transform="translate(${x} ${y}) rotate(-9) scale(1.34) translate(-20 -20)">
    <path d="M3 9a5 5 0 0 1 5-5h24a5 5 0 0 1 5 5v7a4 4 0 0 0 0 8v7a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5v-7a4 4 0 0 0 0-8Z" fill="#f25f2b"/>
    <path d="M27 7v26" stroke="#ffd9bc" stroke-width="2" stroke-dasharray="2 4"/>
    <path d="M13 13.8q0-1.5 1.3-.7L23 19q1.4 1 0 2l-8.7 5.9q-1.3.8-1.3-.7Z" fill="#ffffff"/>
  </g>`
}
// The card is pure SVG for social previews. PNG export rasterizes exactly the preview the user sees.
export function card(r: Run, lang: Lang, url: string, personal = false) {
  const t = (en: string, zh: string) => say(lang, en, zh)
  const [name, v] = knownHardware[r.gpu]
  const mem = v ? v + ' GB' : vramOf(r.gpu, lang)
  const time = timeLabel(r, lang),
    failed = r.outcome !== 'ok'
  const tint = failed ? '#af382f' : personal ? '#6d4679' : '#087456'
  const label = personal
    ? t('Self-reported · unreviewed', '个人自报 · 未审核')
    : t('Public report', '公开报告')
  const info = [familyTitle(r), variantTitle(r)].filter(Boolean).join(' / ')
  const by = personal ? t('Personal result', '个人实测') : cardCredit(r, lang)
  const content = [
    [failed ? t('Target size', '目标尺寸') : t('Output', '画面尺寸'), sizeOf(r)],
    [failed ? t('Target', '目标时长') : t('Clip', '成片时长'), clipLabel(r, lang)],
    [t('Steps', '采样步数'), String(r.steps ?? '—')],
    [t('System RAM', '系统内存'), ramOf(r)],
  ]
  const text = (
    x: number,
    y: number,
    s: string,
    sz: number,
    color = ink,
    weight = 600,
    anchor = 'start',
  ) =>
    '<text x="' +
    x +
    '" y="' +
    y +
    '" font-size="' +
    sz +
    '" font-weight="' +
    weight +
    '" fill="' +
    color +
    '" text-anchor="' +
    anchor +
    '">' +
    esc(s) +
    '</text>'
  const dims = content
    .map(
      ([l, s], i) =>
        text(104 + 201 * i, 410, l, 23, '#53616a', 400) +
        text(104 + 201 * i, 454, s, s.length > 13 ? 18 : s.length > 10 ? 23 : s.length > 8 ? 26 : 30),
    )
    .join('')
  const sub = [
    pick(lang, taskNames[r.task]),
    pick(lang, loadNames[r.load]),
    r.time
      ? duration(r.time, lang, true)
      : r.spent
        ? t('Stopped at ', '中止于 ') + duration(r.spent, lang)
        : '',
    r.basis === 'mean' ? t('Mean of ', '均值 ') + r.repeats + (lang === 'zh' ? ' 次' : '') : '',
  ]
    .filter(Boolean)
    .join('   /   ')
  const tear = Array.from({ length: 53 }, () => 'l10 7 10-7').join('')
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" font-family="' +
    font +
    '">' +
    filmFrame() +
    '<path fill="white" d="M70 106H1130V576H70Z"/><path fill="white" d="M70 575' +
    tear +
    'Z"/>' +
    '<path fill="url(#band)" d="M86 46h1028q16 0 16 16v71H70V62q0-16 16-16Z"/>' +
    ticketMark(126, 89) +
    text(165, 103, 'RenderSlip', 38, 'white', 700) +
    text(1096, 101, label, 27, 'white', 600, 'end') +
    text(104, 194, name + '   /   ' + mem, name.length > 21 ? 33 : 39) +
    text(104, 242, info, info.length > 40 ? 24 : 27, '#52606a', 400) +
    text(99, 326, time, time.length > 11 ? 62 : 77, tint, 700) +
    text(104, 364, sub, sub.length > 56 ? 19 : 22, '#505e67', 400) +
    dims +
    qrSVG(url, 242, 860, 181) +
    text(983, 454, t('Open this run', '扫码查看记录'), 21, ink, 600, 'middle') +
    '<path d="M70 493h1060" stroke="#c5cdd1" stroke-width="2" stroke-dasharray="10 8"/>' +
    '<path d="M70 477a16 16 0 0 1 0 32m1060 0a16 16 0 0 1 0-32" fill="' +
    backdrop +
    '"/>' +
    text(
      104,
      546,
      by + (r.src === 'roan' || r.src === 'genkit' ? ' · CC BY 4.0' : ''),
      24,
      ink,
      600,
    ) +
    text(
      1096,
      546,
      personal ? t('Not in the public dataset', '未进入公开数据集') : 'renderslip / ' + r.id,
      23,
      '#5c6870',
      400,
      'end',
    ) +
    '</svg>'
  )
}

export function badge(r: Run) {
  const ok = r.outcome === 'ok',
    prefix = 'RenderSlip',
    suffix =
      knownHardware[r.gpu][0] +
      ' / ' +
      familyTitle(r) +
      (r.clip ? ' ' + clipLabel(r, 'en') : '') +
      ' / ' +
      timeLabel(r, 'en') +
      (r.basis === 'mean' ? ' avg' : '')
  const w = 105 + suffix.length * 7.5
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    w +
    '" height="24" role="img" aria-label="' +
    esc(prefix + ' ' + suffix) +
    '"><rect width="100%" height="24" rx="5" fill="' +
    (ok ? '#08684f' : '#983620') +
    '"/><path d="M5 0h81v24H5q-5 0-5-5V5q0-5 5-5" fill="#1e2c32"/><g fill="white" font-size="12" font-family="' +
    font +
    '" text-anchor="middle"><text x="43" y="16">' +
    prefix +
    '</text><text x="' +
    (86 + w) / 2 +
    '" y="16">' +
    esc(suffix) +
    '</text></g></svg>'
  )
}
export const asImage = (svg: string) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
export async function saveCard(svg: string, filename: string) {
  const img = new Image()
  img.src = asImage(svg)
  await img.decode()
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 630
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas')
  ctx.drawImage(img, 0, 0)
  const png = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'))
  if (!png) throw new Error('png')
  saveBlob(png, filename + '.png')
}
