// Screen recording of a real query, sourced from the offline browser build.
// Requires npm run build, Chrome (or Playwright Chromium) and FFmpeg with libwebp_anim.
import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import { writeFile, mkdir, stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { once } from 'node:events'

const preview = process.argv.includes('--preview')
const out = new URL(preview ? '../.temp/demo/' : '../docs/media/', import.meta.url)
const browser = await chromium.launch({
  channel:
    process.env.BROWSER_CHANNEL ||
    (existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'chrome' : undefined),
})
const fps = 16
await mkdir(out, { recursive: true })
const path = (name) => fileURLToPath(new URL(name, out))

async function capture(lang, colorScheme, mobile = false) {
  const name = 'demo-' + lang + '-' + (mobile ? 'phone' : colorScheme)
  const width = mobile ? 404 : 976,
    height = mobile ? 472 : 448
  const measured = mobile ? '[data-status=fit] .wall b' : '.pair-stats strong'
  const url = new URL('../dist/renderslip.html', import.meta.url)
  url.search = 'gpu=4060l&ram=32&clip=10&budget=10'
  url.searchParams.set('lang', lang)
  const page = await browser.newPage({
    offline: true,
    viewport: { width, height: 1100 },
    deviceScaleFactor: preview ? 1 : 1.5,
    colorScheme,
    reducedMotion: 'reduce',
  })
  page.setDefaultTimeout(6000)
  await page.goto(url.href)
  await page.locator('.fallbacks .btn').first().waitFor()
  await page.evaluate(() => document.fonts.ready)
  // Frame the finder at a fixed scroll position with a soft cut at the lower edge.
  await page.addStyleTag({
    content: `
   html {scrollbar-width:none}
   body {overflow:hidden}
   .hero {visibility:hidden}
   .cursor {position:absolute;pointer-events:none;z-index:4;filter:drop-shadow(0 2px 3px #03112960)}
   .pulse {position:absolute;z-index:3;pointer-events:none;border-radius:100%;background:#336bff3a;border:3px solid #4386ff}
   .fade {position:absolute;left:0;right:0;pointer-events:none;height:32px;z-index:2;background:linear-gradient(transparent,var(--sky) 95%);}
 `,
  })
  const y = Math.round((await page.locator('.controls').boundingBox()).y) - 24
  const clip = { x: 0, y, width, height }
  await page.evaluate((bottom) => {
    const fade = document.createElement('div')
    fade.className = 'fade'
    fade.style.top = bottom - 32 + 'px'
    document.body.appendChild(fade)
    const cursor = document.createElement('div')
    cursor.className = 'cursor'
    cursor.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" width="25" height="29" viewBox="0 0 25 29"><path d="M2 2 22 17l-9 1-5 8Z" fill="#091731" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>'
    document.body.appendChild(cursor)
    const pulse = document.createElement('div')
    pulse.className = 'pulse'
    document.body.appendChild(pulse)
  }, y + height)
  const box = async (selector) => {
    const b = await page.locator(selector).first().boundingBox()
    const endsAtTime = selector === measured
    return [
      b.x + b.width * (endsAtTime ? (mobile ? -0.35 : 1.1) : 0.74),
      b.y + b.height * (endsAtTime ? (mobile ? 0.62 : 0.96) : 0.72),
    ]
  }
  const start = await box('select[name=budget]'),
    target = await box('.fallbacks .btn')
  const draw = async ([x, y], ring = 0) => {
    await page.mouse.move(x, y)
    await page.evaluate(
      ([x, y, ring]) => {
        const size = 52 * ring
        const pulse = document.querySelector('.pulse').style
        Object.assign(pulse, {
          left: x - size / 2 + 'px',
          top: y - size / 2 + 'px',
          width: size + 'px',
          height: size + 'px',
          opacity: ring ? 1 - ring : 0,
        })
        const cursor = document.querySelector('.cursor').style
        Object.assign(cursor, { left: x - 2 + 'px', top: y - 2 + 'px' })
      },
      [x, y, ring],
    )
  }
  const shot = () => page.screenshot({ clip, animations: 'disabled' })
  const still = async (state) => {
    if (preview) await writeFile(path(name + '-' + state + '.png'), await shot())
  }
  const click = async () => {
    await page.mouse.click(...target)
    await page.locator('[data-status=fit]').waitFor()
    if ((await page.locator('select[name=budget]').inputValue()) !== '11')
      throw new Error('The tutorial is out of date')
  }
  await draw(target)
  await still('before')
  if (!preview && colorScheme === 'dark') {
    const session = await page.context().newCDPSession(page)
    const { data } = await session.send('Page.captureScreenshot', {
      format: 'webp',
      quality: 94,
      clip: { ...clip, scale: 1.5 },
    })
    await writeFile(path(name + '-still.webp'), Buffer.from(data, 'base64'))
  }
  if (preview) {
    await click()
    await draw(await box(measured))
    await still('after')
    await page.close()
    return
  }
  const media = path(name + '.webp')
  const encoder = spawn(
    'ffmpeg',
    [
      '-loglevel',
      'error',
      '-y',
      '-f',
      'image2pipe',
      '-framerate',
      String(fps),
      '-vcodec',
      'png',
      '-i',
      'pipe:0',
      '-an',
      '-pix_fmt',
      'bgra',
      '-c:v',
      'libwebp_anim',
      '-loop',
      '0',
      '-lossless',
      '1',
      '-compression_level',
      '3',
      media,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'], windowsHide: true },
  )
  const finished = once(encoder, 'close')
  const hold = async (count = 1) => {
    const buf = await shot()
    for (let i = 0; i < count; i++) if (!encoder.stdin.write(buf)) await once(encoder.stdin, 'drain')
  }
  const move = async (a, b) => {
    for (let frame = 1; frame <= 17; frame++) {
      const t = frame / 17
      const progress = t * t * (3 - 2 * t)
      await draw(a.map((n, i) => n + (b[i] - n) * progress))
      await hold()
    }
  }
  await draw(start)
  await hold(23)
  await move(start, target)
  await hold(11)
  for (let i = 1; i <= 8; i++) {
    if (i === 4) await click()
    await draw(target, i / 8)
    await hold()
  }
  const time = await box(measured)
  await hold(10)
  await move(target, time)
  await hold(42)
  encoder.stdin.end()
  if ((await finished)[0] !== 0) throw new Error('WebP encoding failed')
  console.log(name, (await stat(media)).size)
  await page.close()
}
try {
  for (const locale of ['en', 'zh']) {
    await capture(locale, 'dark', true)
    if (!process.argv.includes('--phone'))
      for (const theme of ['light', 'dark']) await capture(locale, theme)
  }
} finally {
  await browser.close()
}
