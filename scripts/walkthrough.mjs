// Capture a real selection in the offline build. The same first frame is the
// fallback for people who prefer reduced motion. No recording needs network access.
import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import { readFile, writeFile, mkdir, stat, copyFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { comparisons } from '../src/comparisons.ts'
import { say } from '../src/core.ts'

const preview = process.argv.includes('--preview')
const temp = new URL('../.temp/showcase/', import.meta.url)
const asset = (name) => new URL('../docs/media/' + name, import.meta.url)
const read = (name) => readFile(new URL(name, import.meta.url))
const [styles, ticket, font] = await Promise.all([
  read('showcase.css'),
  read('art/tickets.webp'),
  read('../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2'),
])
const [draft, final] = comparisons.find((c) => c.slug === '4060-laptop-10s').pair
const browser = await chromium.launch({
  channel:
    process.env.BROWSER_CHANNEL ||
    (existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'chrome' : undefined),
})
await mkdir(temp, { recursive: true })

function sheet(lang, theme, mobile) {
  const t = (a, b) => say(lang, a, b)
  const title = mobile
    ? t('AI video benchmarks<br>for your GPU', '按显卡查询<br>AI 视频生成用时')
    : t('AI video benchmarks for your GPU', '按显卡查 AI 视频生成用时')
  const file = new URL('../dist/renderslip.html', import.meta.url)
  file.searchParams.set('lang', lang)
  return `<!DOCTYPE html><html lang="${lang}" class="${theme} ${mobile ? 'mobile' : 'desktop'}">
 <meta charset="utf-8"><style>
 @font-face {font-family:Manrope;font-weight:200 800;src:url(data:font/woff2;base64,${font.toString('base64')})}
 ${styles}
 </style>
 <section>
   <div class="rail">${'<i></i>'.repeat(51)}</div>
   <img class="art" src="data:image/webp;base64,${ticket.toString('base64')}" alt="">
   <article><h1>RenderSlip</h1><p>${title}</p></article>
   <main><iframe width="${mobile ? 400 : 976}" height="1100" src="${file}"></iframe></main>
   <svg class="pointer" width="22" height="25" viewBox="0 0 25 29">
     <path d="M2 2 22 17l-9 1-5 8Z" fill="#19191d" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>
   </svg>
   <div class="tap"></div>
 </section>`
}

// Keep both rows and the budget in the recording even when a font changes their height.
async function fit(page, frame) {
  await frame.addStyleTag({ content: 'html{scrollbar-width:none}.mast{visibility:hidden}' })
  await frame.evaluate(() => document.fonts.ready)
  const crop = await frame.evaluate((id) => {
    const control = document.querySelector('.controls').getBoundingClientRect()
    const bottom = document.querySelector('[data-id="' + id + '"]').getBoundingClientRect().bottom
    const budget = document.querySelector('.ticket .budget')?.getBoundingClientRect().bottom || 0
    const top = Math.round(control.y - control.x)
    return { top, height: Math.ceil(Math.max(bottom, budget) - top), width: innerWidth }
  }, final.id)
  const height = await page.evaluate(({ height, width }) => {
    const box = document.querySelector('main')
    const scale = box.clientWidth / width
    const iframe = document.querySelector('iframe')
    iframe.height = height
    iframe.style.transform = 'scale(' + scale + ')'
    return innerHeight - box.clientHeight + Math.floor(height * scale)
  }, crop)
  await page.setViewportSize({ ...page.viewportSize(), height })
  await frame.evaluate((y) => scrollTo(0, y), crop.top)
}

const density = 2
// Keep the artwork pixel-identical between frames. Recapturing the whole stage
// makes tiny browser compositing differences cost a full new WebP keyframe.
function encode(path, stage, rect) {
  const ffmpeg = spawn(
    'ffmpeg',
    [
      '-loglevel',
      'error',
      '-y',
      '-loop',
      '1',
      '-framerate',
      '18',
      '-i',
      stage,
      '-f',
      'image2pipe',
      '-framerate',
      '18',
      '-vcodec',
      'png',
      '-i',
      'pipe:0',
      '-filter_complex',
      `[0:v][1:v]overlay=${rect.x * density}:${rect.y * density}:format=rgb:shortest=1`,
      '-an',
      '-pix_fmt',
      'bgra',
      '-c:v',
      'libwebp_anim',
      '-loop',
      '0',
      '-quality',
      '94',
      '-compression_level',
      '4',
      path,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'], windowsHide: true },
  )
  const closed = once(ffmpeg, 'close')
  return {
    async add(buffer, count) {
      for (let i = 0; i < count; i++)
        if (!ffmpeg.stdin.write(buffer)) await once(ffmpeg.stdin, 'drain')
    },
    async finish() {
      ffmpeg.stdin.end()
      if ((await closed)[0] !== 0) throw new Error('WebP encoding failed')
    },
  }
}

async function capture(lang, theme, mobile = false) {
  const name = 'demo-' + lang + '-' + (mobile ? 'phone' : theme)
  const markup = new URL(name + '.html', temp)
  await writeFile(markup, sheet(lang, theme, mobile))
  const page = await browser.newPage({
    offline: true,
    viewport: { width: mobile ? 400 : 920, height: 700 },
    locale: lang,
    deviceScaleFactor: preview ? 1 : density,
    colorScheme: theme,
    reducedMotion: 'reduce',
  })
  page.setDefaultTimeout(6500)
  try {
    await page.goto(markup.href)
    await page.evaluate(async () => {
      await document.fonts.ready
      await document.querySelector('img').decode()
    })
    const frame = await (await page.locator('iframe').elementHandle()).contentFrame()
    const row = (r) => '[data-id="' + r.id + '"]'
    const active = (r) => frame.locator(row(r) + '.active').waitFor()
    await active(draft)
    await fit(page, frame)
    const png = (clip) => page.screenshot({ omitBackground: true, animations: 'disabled', clip })
    const clip = await page.locator('main').boundingBox()
    const stage = new URL(name + '-frame.png', temp)
    if (!preview) await writeFile(stage, await png())
    const media = new URL(name + '.webp', temp)
    const movie = preview ? null : encode(fileURLToPath(media), fileURLToPath(stage), clip)
    const hold = async (n = 1) => {
      if (movie) await movie.add(await png(clip), n)
    }
    const still = async (label) => {
      if (preview) await writeFile(new URL(name + '-' + label + '.png', temp), await png())
    }
    await still('start')
    if (!preview && theme === 'dark') {
      const session = await page.context().newCDPSession(page)
      await session.send('Emulation.setDefaultBackgroundColorOverride', {
        color: { r: 0, g: 0, b: 0, a: 0 },
      })
      const { data } = await session.send('Page.captureScreenshot', {
        format: 'webp',
        quality: 96,
        clip: { x: 0, y: 0, ...page.viewportSize(), scale: density },
      })
      await writeFile(asset(name + '-still.webp'), Buffer.from(data, 'base64'))
    }
    const target = async (selector) => {
      const b = await frame.locator(selector).first().boundingBox()
      const onTime = selector.endsWith(' .wall') && !mobile
      return [b.x + b.width * (onTime ? 0.78 : 0.52), b.y + b.height * (onTime ? 0.66 : 0.52)]
    }
    const point = async ([x, y], ring = 0) => {
      await page.mouse.move(x, y)
      await page.evaluate(
        ({ x, y, ring, mobile }) => {
          const size = 46 * ring + 'px'
          Object.assign(document.querySelector('.tap').style, {
            display: ring ? 'block' : 'none',
            opacity: 1 - ring,
            left: x + 'px',
            top: y + 'px',
            height: size,
            width: size,
          })
          Object.assign(document.querySelector('.pointer').style, {
            display: mobile ? 'none' : 'block',
            left: x - 2 + 'px',
            top: y - 2 + 'px',
          })
        },
        { x, y, ring, mobile },
      )
    }
    const press = async (a, b) => {
      if (!mobile && movie)
        for (let i = 1; i <= 16; i++) {
          const t = i / 16,
            progress = t * t * (3 - 2 * t)
          await point(a.map((v, index) => v + (b[index] - v) * progress))
          await hold()
        }
      await point(b)
      await hold(5)
      for (let i = 1; i <= 9; i++) {
        if (i === 4) await page.mouse.click(...b)
        await point(b, i / 9)
        await hold()
      }
      await point(b)
    }
    const start = await target(row(draft) + ' .wall')
    const end = await target(row(final) + ' .wall')
    await hold(17)
    await point(start)
    await hold(13)
    await press(start, end)
    if (mobile) await frame.locator('dialog .budget.late').waitFor()
    else {
      await active(final)
      await frame.locator('.ticket .budget.late').waitFor()
    }
    await still('selected')
    await hold(40)
    await press(end, mobile ? await target('.modal-head button') : start)
    await frame.locator('dialog').waitFor({ state: 'detached' })
    if (!mobile) await active(draft)
    await still('back')
    await hold(12)
    if (movie) {
      await movie.finish()
      if ((await stat(media)).size > 520000)
        throw new Error('Recording is larger than expected: ' + name)
      await copyFile(media, asset(name + '.webp'))
    }
    console.log(name, page.viewportSize(), preview ? 'preview' : (await stat(media)).size)
  } finally {
    await page.close()
  }
}

try {
  for (const lang of ['en', 'zh']) {
    await capture(lang, 'dark', true)
    if (!process.argv.includes('--phone'))
      for (const theme of ['light', 'dark']) await capture(lang, theme)
  }
} finally {
  await browser.close()
}
