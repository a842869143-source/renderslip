// Generate the committed README assets. All inputs are local, including the live data behind the ticket.
import { chromium } from 'playwright'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { pairCard } from '../src/pairart.ts'
import { comparisonURL, comparisons } from '../src/comparisons.ts'
import { familyTitle, gpus, say } from '../src/core.ts'

const project = new URL('../', import.meta.url)
const css = await readFile(new URL('scripts/poster.css', project), 'utf-8')
const [a, b] = comparisons.find((c) => c.slug === '4060-laptop-10s').pair
for (const field of ['gpu', 'clip', 'family', 'width', 'height', 'src']) {
  if (a[field] !== b[field]) throw new Error('Poster needs two comparable records')
}
const [gpu, memory] = gpus[a.gpu]
const sample = process.argv.includes('--preview')
const mark = await readFile(new URL('public/icon.svg', project), 'utf8')
const toDataURL = async (path, mime) =>
  'data:' + mime + ';base64,' + (await readFile(new URL(path, project))).toString('base64')
const scene = await toDataURL('public/expedition.webp', 'image/webp')
const font = await toDataURL(
  'node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2',
  'font/woff2',
)
function layout(lang, theme, variant) {
  const t = (en, zh) => say(lang, en, zh)
  const clock = (r) => {
    const seconds = Math.round(r.time)
    return (
      Math.floor(seconds / 60) +
      '<small>' +
      t('m', '分') +
      '</small> ' +
      String(seconds % 60).padStart(2, '0') +
      '<small>' +
      t('s', '秒') +
      '</small>'
    )
  }
  const stub = [a, b]
    .map(
      (r) =>
        `<div class="reading"><label>${r.steps} ${t('steps', '步')}</label><strong>${clock(r)}</strong><div class="meter"><i style="width:${(r.time / Math.max(a.time, b.time)) * 100}%"></i></div></div>`,
    )
    .join('')
  const tagline = t('How long to render<br>10s of AI video?', '生成 10 秒 AI 视频<br>要等多久？')
  const action = t('Find a workflow', '按显卡查用时')
  return `<!DOCTYPE html><html lang="${lang}" class="${theme} ${variant}">
    <meta charset="utf-8">
    <style>@font-face { font-family: Manrope; font-weight: 200 800;src:url('${font}') }${css}</style>
    <main>
      <img class="scene" src="${scene}" alt="">
      <article>
        <h1>${mark}RenderSlip</h1>
        <p>${tagline}</p>
        <div class="cta">${action}<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></div>
      </article>
      <aside>
        <section>
          <header><svg viewBox="0 0 24 24" width="19" height="19" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke="currentColor"><rect x="5" y="5" height="14" width="14" rx="2"/><rect x="9" y="9" height="6" width="6" rx=".6"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/></svg>${gpu} <span>${memory} GB</span></header>
          <footer>${familyTitle(a)} <i></i> ${a.clip}${t('s', ' 秒')} <i></i> ${a.width} × ${a.height}</footer>
        </section>
        <div class="readings">${stub}</div>
      </aside>
    </main>`
}

const browser = await chromium.launch({
  channel:
    process.env.BROWSER_CHANNEL ||
    (existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'chrome' : undefined),
})
const output = new URL(sample ? '.temp/poster/' : 'docs/media/', project)
await mkdir(output, { recursive: true })
async function poster(lang, theme, variant) {
  const mobile = variant === 'narrow',
    cover = variant === 'cover'
  const width = cover ? 1200 : mobile ? 384 : 840
  const height = cover ? 630 : mobile ? 424 : 370
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 1,
    offline: true,
  })
  try {
    await page.setContent(layout(lang, theme, variant))
    await page.evaluate(async () => {
      await document.fonts.ready
      await document.querySelector('img').decode()
      if (!document.fonts.check('800 40px Manrope')) throw new Error('Missing Manrope font')
    })
    const name = [variant, lang, theme].join('-')
    if (sample || cover)
      await page.screenshot({
        path: sample ? fileURLToPath(new URL(name + '.png', output)) : 'public/cover.png',
        omitBackground: !cover,
      })
    else {
      const session = await page.context().newCDPSession(page)
      await session.send('Emulation.setDefaultBackgroundColorOverride', {
        color: { r: 0, g: 0, b: 0, a: 0 },
      })
      const { data } = await session.send('Page.captureScreenshot', {
        format: 'webp',
        quality: 97,
        clip: { x: 0, y: 0, width, height, scale: 2 },
      })
      await writeFile(new URL(name + '.webp', output), Buffer.from(data, 'base64'))
    }
  } finally {
    await page.close()
  }
}
try {
  const wan = comparisons.find((c) => c.slug === 'wan-fewer-steps').pair
  for (const lang of ['en', 'zh']) {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, offline: true })
    try {
      const svg = pairCard(wan, lang, comparisonURL(wan, lang))
      await page.setContent(
        '<!DOCTYPE html><html lang="' +
          lang +
          '"><meta charset="utf-8"><body style="margin:0">' +
          svg,
      )
      await page.evaluate(() => document.fonts.ready)
      await page.screenshot({ path: fileURLToPath(new URL('wan-' + lang + '.png', output)) })
    } finally {
      await page.close()
    }
  }
  // GitHub rewrites compound color queries. Keep the mobile art direction independent of theme.
  for (const lang of ['en', 'zh']) {
    await Promise.all([
      poster(lang, 'dark', 'narrow'),
      poster(lang, 'light', 'wide'),
      poster(lang, 'dark', 'wide'),
    ])
  }
  await poster('en', 'dark', 'cover')
} finally {
  await browser.close()
}
