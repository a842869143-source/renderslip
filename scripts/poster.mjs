// Generate the committed README assets. All inputs are local, including the live data behind the ticket.
import { goal, plan } from '../src/budget.ts'
import { chromium } from 'playwright'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { pairCard } from '../src/pairart.ts'
import { comparisonURL, comparisons } from '../src/comparisons.ts'
import { duration, familyTitle, gpus, runs, say } from '../src/core.ts'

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
function siteMarkup() {
  const clock = (r) => {
    const seconds = Math.round(r.time)
    return (
      Math.floor(seconds / 60) +
      '<small>m</small> ' +
      String(seconds % 60).padStart(2, '0') +
      '<small>s</small>'
    )
  }
  const stub = [a, b]
    .map(
      (r) =>
        `<div class="reading"><label>${r.steps} steps</label><strong>${clock(r)}</strong><div class="meter"><i style="width:${(r.time / Math.max(a.time, b.time)) * 100}%"></i></div></div>`,
    )
    .join('')
  return `<!DOCTYPE html><html lang="en" class="dark cover">
    <meta charset="utf-8">
    <style>@font-face { font-family: Manrope; font-weight: 200 800;src:url('${font}') }${css}</style>
    <main>
      <img class="scene" src="${scene}" alt="">
      <article>
        <h1>${mark}RenderSlip</h1>
        <p>How long to render<br>10s of AI video?</p>
      </article>
      <aside>
        <section>
          <header><svg viewBox="0 0 24 24" width="19" height="19" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke="currentColor"><rect x="5" y="5" height="14" width="14" rx="2"/><rect x="9" y="9" height="6" width="6" rx=".6"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/></svg>${gpu} <span>${memory} GB</span></header>
          <footer>${familyTitle(a)} <i></i> ${a.clip}s <i></i> ${a.width} × ${a.height}</footer>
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

// A separate 2:1 graphic for GitHub's repository link preview.
async function social(lang = 'en', theme = 'dark') {
  const badge = await toDataURL('scripts/art/tickets.webp', 'image/webp')
  const style = await readFile(new URL('scripts/showcase.css', project), 'utf8')
  const t = (en, zh) => say(lang, en, zh)
  const total = runs.length
  const setups = new Set(runs.map((r) => r.gpu)).size
  const page = await browser.newPage({ viewport: { width: 1280, height: 640 }, offline: true })
  try {
    await page.setContent(`<!DOCTYPE html><html lang="${lang}" class="social ${theme}"><meta charset="utf-8">
      <style>@font-face{font-family:Manrope;font-weight:200 800;src:url(${font})}${style}</style>
      <section>
        <img src="${badge}" class="art" alt="">
        <article>
          <h1>RenderSlip</h1>
          <p>${t('AI video benchmarks for your GPU', '按显卡查 AI 视频生成用时')}</p>
          <div class="rail">${'<i></i>'.repeat(58)}</div>
          <div class="totals">
            <span><b>${total}</b> ${t('public runs', '条公开实测')}</span>
            <span><b>${setups}</b> ${t('GPU setups', '种显卡配置')}</span>
          </div>
        </article>
      </section>`)
    await page.evaluate(async () => {
      await document.fonts.ready
      await document.querySelector('img').decode()
    })
    const name = sample ? ['social', lang, theme].join('-') : 'social-preview'
    const image = await page.screenshot({ path: fileURLToPath(new URL(name + '.png', output)) })
    if (image.length >= 1000000) throw Error("GitHub's social preview must be smaller than 1 MB")
  } finally {
    await page.close()
  }
}

async function siteCover() {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, offline: true })
  try {
    await page.setContent(siteMarkup())
    await page.evaluate(async () => {
      await document.fonts.ready
      await document.querySelector('img').decode()
    })
    await page.screenshot({
      path: sample ? fileURLToPath(new URL('cover-en-dark.png', output)) : 'public/cover.png',
    })
  } finally {
    await page.close()
  }
}

// One link per case. The first comparison keeps the original wide/narrow
// filenames so copies that link to those assets continue to resolve.
const tickets = [
  [
    '4060-laptop-10s',
    '',
    [
      `A ${Math.round(a.clip)}-second clip on ${memory} GB`,
      `${memory} GB 显存生成 ${Math.round(a.clip)} 秒视频`,
    ],
    ['Same prompt, seed and models.', '两次使用相同的提示词、种子和模型。'],
  ],
  [
    'wan-fewer-steps',
    'wan-',
    ['Fewer steps took longer', '4 步反而比 8 步慢'],
    ['LoRA and guidance also changed.', 'LoRA 和引导设置也有变化。'],
  ],
  [
    '5090-cold-warm',
    'warm-',
    ['A faster second run', '第二次运行快了多少？'],
    ['Weights stayed loaded. The seed changed.', '复用已加载的权重，种子也变了。'],
  ],
]
const ticketStyles = await readFile(new URL('scripts/tickets.css', project), 'utf8')
async function timingCard([slug, prefix, title, detail], lang, theme, mobile) {
  const t = (en, zh) => say(lang, en, zh)
  const pair = comparisons.find((item) => item.slug === slug).pair
  const [a, b] = pair
  if (
    a.gpu !== b.gpu ||
    a.family !== b.family ||
    a.clip !== b.clip ||
    pair.some((r) => r.outcome !== 'ok' || !r.time)
  )
    throw Error('Recheck ' + slug)
  const longest = Math.max(a.time, b.time)
  const readings = pair
    .map((r, i) => {
      const label =
        slug === '5090-cold-warm'
          ? i
            ? t('Repeat', '再次运行')
            : t('First run', '首次运行')
          : r.steps + t(' steps', ' 步')
      const time = r.time < 60 ? r.time + t('s', ' 秒') : duration(r.time, lang)
      return `<dt>${label}</dt><dd class="track"><span style="width:${(r.time * 100) / longest}%"></span></dd><b>${time}</b>`
    })
    .join('')
  const number = String(tickets.findIndex((group) => group[0] === slug) + 1).padStart(2, '0')
  const width = mobile ? 384 : 840,
    height = mobile ? 184 : 124
  const name = prefix + [mobile ? 'narrow' : 'wide', lang, theme].join('-')
  const markup = `<!DOCTYPE html><html lang="${lang}" class="${theme} ${mobile ? 'narrow' : 'wide'}">
   <meta charset="utf-8">
   <style>@font-face{font-family:Manrope;font-weight:200 800;src:url(${font})}${ticketStyles}</style>
   <section>
    <aside>${number}</aside>
    <article>
     <small>${gpus[a.gpu][0]}<span>·</span>${familyTitle(a)}</small>
     <h2>${t(...title)}</h2><p>${t(...detail)}</p>
    </article>
    <dl>${readings}</dl>
    <div><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 19 5M6 5h13v13"/></svg></div>
   </section>`
  await renderPanel(name, markup, width, height)
}

// The README plot is a projection of the same evidence as the interactive guide.
async function guideBanner(lang, mobile) {
  const t = (en, zh) => say(lang, en, zh)
  const minutes = [10, 11, 12, 13, 14, 15]
  const counts = minutes.map((budget) => plan({ ...goal, budget }).matched.length)
  const first = counts[0],
    last = counts.at(-1)
  if (first !== 3 || last !== 8 || plan(goal).tighter !== 14)
    throw Error('Update the budget example in both READMEs before refreshing artwork')
  const bars = minutes
    .map(
      (m, i) =>
        `<li style="--height:${(100 * counts[i]) / last}%"><i><b>${counts[i]}</b></i>${m}</li>`,
    )
    .join('')
  const landscape = await toDataURL('public/basecamp.webp', 'image/webp')
  const styles = await readFile(new URL('scripts/guide-banner.css', project), 'utf8')
  const markup = `<!DOCTYPE html><html lang="${lang}"><meta charset="utf-8">
 <style>@font-face{font-family:Manrope;font-weight:200 800;src:url(${font})}${styles}</style>
 <section>
 <article><img src="${landscape}" alt="">
 <small>${t('10s+ clip · GPU setups', '至少 10 秒 · 达标配置数')}</small>
 <strong>${first}<svg width="42" height="30" viewBox="0 0 42 30" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 15H39M27 3L39 15 27 27"/></svg>${last}</strong>
 <a>${t('Find GPUs', '按目标选显卡')} <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16 16 4M5 4h11v11"/></svg></a>
 </article>
 <aside><header>${t('Matching GPU setups', '达标显卡配置')}<span>${t('Budget in min', '时间预算 / 分钟')}</span></header>
 <ol>${bars}</ol></aside>
 </section>`
  const name = 'budget-' + (mobile ? 'narrow' : 'wide') + '-' + lang
  await renderPanel(name, markup, mobile ? 384 : 840, mobile ? 326 : 222)
}

async function renderPanel(name, markup, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, offline: true })
  try {
    await page.setContent(markup)
    await page.evaluate(() => document.fonts.ready)
    const overflow = await page.evaluate(() =>
      [...document.querySelectorAll('article,dl,dt,small,b,h2,p,section')]
        .filter((el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
        .map((el) => el.tagName),
    )
    if (overflow.length) throw Error(name + ' overflow in ' + overflow.join(', '))
    if (sample)
      await page.screenshot({
        path: fileURLToPath(new URL(name + '.png', output)),
        omitBackground: true,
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

async function renderExisting() {
  await social()
  if (sample) {
    await social('en', 'light')
    await social('zh', 'dark')
  }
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
    for (const ticket of tickets) {
      await Promise.all([
        timingCard(ticket, lang, 'dark', true),
        timingCard(ticket, lang, 'light', false),
        timingCard(ticket, lang, 'dark', false),
      ])
    }
  }
  await siteCover()
}

try {
  for (const lang of ['en', 'zh']) {
    await Promise.all([guideBanner(lang, false), guideBanner(lang, true)])
  }
  if (!process.argv.includes('--guide')) await renderExisting()
} finally {
  await browser.close()
}
