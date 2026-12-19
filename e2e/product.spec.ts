import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import jsQR from 'jsqr'
import { runIndex, sources } from '../src/core.ts'

const capture = async (page: Page, id: string) => {
  if (!process.env.CI) {
    mkdirSync('.temp/screens', { recursive: true })
    await page.screenshot({ path: '.temp/screens/' + id + '.png' })
  }
}
const view = (page: Page, id: string) => page.locator('[data-id="' + id + '"]')
const action = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const dialog = (page: Page) => page.getByRole('dialog')
const copy = async (page: Page, label: string) => {
  await action(page, label).click()
  return await page.evaluate(() => document.documentElement.dataset.copied || '')
}
test.beforeEach(async ({ page }) => {
  // An isolated clipboard sink allows checking the actual data without touching the user's clipboard.
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (s: string) => {
          document.documentElement.dataset.copied = s
        },
      },
    }),
  )
})

test('invite a second device, keep the graph settings and record a separate observation', async ({
  page,
}) => {
  await page.goto('./r/h3lab-draft/?lang=en')
  await dialog(page).getByRole('button', { name: 'Share slip', exact: true }).click()
  const invitation = await copy(page, 'Copy invite')
  expect(invitation).toContain('?retest=h3lab-draft')
  await page.goto(invitation)
  const f = dialog(page)
  await expect(f.locator('[name=gpu]')).toHaveValue('')
  await expect(f.locator('[name=seconds]')).toHaveValue('')
  await expect(f.locator('[name=width]')).toHaveValue('1024')
  await expect(f.locator('[name=steps]')).toHaveValue('4')
  await f.locator('[name=gpu]').selectOption('4070')
  await f.locator('[name=seconds]').fill('721')
  await f.locator('[name=confirm]').check()
  await action(page, 'Preview my slip').click()
  await expect(f.locator('.trial')).toContainText('RTX 4070')
  await expect(f.locator('.trial')).toContainText('RTX 4060 Laptop')
  const shared = await copy(page, 'Copy link')
  await page.goto(shared)
  await expect(f.locator('.trial')).toContainText('12m 1s')
  expect(shared).not.toContain('721?')
  await capture(page, 'retest')
})
test('find the 8 GB result, explore all outcomes, and move back to the original query', async ({
  page,
}) => {
  await page.goto('./?lang=en')
  await expect(page.locator('[data-status=fit]')).toHaveCount(1)
  await expect(page.locator('.ticket')).toContainText('4m 9s')
  await page.locator('select[name=budget]').selectOption('10')
  await expect(page.locator('.outcome-heading')).toContainText('No confirmed match')
  await expect(action(page, 'Try 5.17s clips')).toBeVisible()
  await action(page, 'Allow 11 min').click()
  await expect(page.locator('select[name=budget]')).toHaveValue('11')
  await expect(page.locator('[data-status=fit]')).toHaveCount(1)
  await page.locator('select[name=budget]').selectOption('custom')
  await page.locator('input[name=budget]').fill('10.85')
  await page.locator('input[name=budget]').press('Enter')
  await expect(page.locator('[data-status=fit]')).toHaveCount(1)
  await page.locator('button[data-tab=failed]').click()
  await expect(page.locator('.record')).toHaveCount(2)
  await expect(page.locator('.ticket')).toContainText('Out of memory')
  await view(page, 'h3lab-long-stall').locator('button').click()
  await expect(page.locator('.ticket')).toContainText('Stalled')
  const query = await copy(page, 'Share search')
  expect(query).toContain('budget=10.85')
  await page.goto(query)
  await expect(page.locator('.record')).toHaveCount(2)
  await action(page, 'Reset').click()
  await expect(page.locator('.record')).toHaveCount(7)
  await action(page, '3060').click()
  await expect(page.locator('.ticket')).toContainText('4m 22s')
  await expect(page.locator('select[name=ram]')).toHaveValue('0')
  await action(page, 'Filters').click()
  await page.locator('select[name=model]').selectOption('ltx')
  await expect(page.locator('.empty-state')).toBeVisible()
  await action(page, 'Show all for this GPU').click()
  await expect(page.locator('.record').first()).toBeVisible()
  await page.locator('select[name=gpu]').selectOption('vram-8')
  await expect(page.locator('.outcome-heading')).toContainText('different machines')
  await expect(page.locator('main')).not.toContainText('8188 MiB cap /')
})
test('open source, template and per-run social page with shareable PNG and README code', async ({
  page,
  baseURL,
}) => {
  await page.goto('./?lang=en')
  await action(page, 'View settings').click()
  await expect(dialog(page)).toContainText('650.96 s')
  await expect(dialog(page).getByRole('link', { name: /YHK-AI/ })).toHaveAttribute(
    'href',
    new RegExp(sources.h3lab.sha + '.*#L32'),
  )
  await expect(dialog(page).getByRole('link', { name: /Workflow example/ })).toHaveAttribute(
    'href',
    /20step_api.json$/,
  )
  await capture(page, 'detail')
  await dialog(page).getByRole('button', { name: 'Share slip' }).click()
  const url = await copy(page, 'Copy link')
  expect(url).toBe(baseURL + 'r/h3lab-draft/')
  await expect(dialog(page).locator('.badge-row img')).toBeVisible()
  const md = await copy(page, 'Copy Markdown')
  expect(md).toContain('badges/h3lab-draft.svg')
  await capture(page, 'share')
  const output = page.waitForEvent('download')
  await action(page, 'Save PNG').click()
  const file = await output
  expect(file.suggestedFilename()).toContain('h3lab-draft')
  const bytes = await readFile(await file.path())
  expect(bytes.readUInt32BE(16)).toBe(1200)
  const pixels = await page.evaluate(async (data) => {
    const img = new Image()
    img.src = 'data:image/png;base64,' + data
    await img.decode()
    const c = document.createElement('canvas')
    c.width = 1200
    c.height = 630
    const g = c.getContext('2d')!
    g.drawImage(img, 0, 0)
    return [...g.getImageData(860, 181, 242, 242).data]
  }, bytes.toString('base64'))
  expect(jsQR(new Uint8ClampedArray(pixels), 242, 242)?.data).toBe(url)
  await page.goto(url)
  await expect(dialog(page)).toContainText('650.96 s')
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    /h3lab-draft\/preview.png/,
  )
  await page.keyboard.press('Escape')
  await expect(dialog(page)).toHaveCount(0)
  await expect(page.locator('select[name=gpu]')).toHaveValue('4060l')
})
test('select nonadjacent reports for comparison and follow a share link', async ({ page }) => {
  await page.goto('./?lang=en')
  await view(page, 'h3lab-draft').locator('input').check()
  await view(page, 'h3lab-final').locator('input').check()
  await page.locator('.compare-inner .primary').click()
  await expect(dialog(page)).toContainText('2762.89 s')
  await dialog(page).getByRole('checkbox').check()
  await expect(dialog(page).locator('.diff th')).toHaveText(['Steps', 'Peak VRAM', 'Time'])
  const link = await copy(page, 'Copy comparison')
  expect(link).toContain('c/4060-laptop-10s/')
  await page.goto(link)
  await expect(dialog(page)).toContainText('Steps')
  await capture(page, 'compare')
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    /4060-laptop-10s\/preview.png/,
  )
  const download = page.waitForEvent('download')
  await action(page, 'Save comparison').click()
  const png = await readFile(await (await download).path())
  expect(png.readUInt32BE(16)).toBe(1200)
  await page.goto('./?lang=zh')
  await page.locator('.case-grid button').nth(1).click()
  await expect(dialog(page)).toContainText('4 步方案')
  await expect(dialog(page)).toContainText('1731 秒')
  await page.goto('./?compare=sun-black~sun-warm&lang=en')
  expect(await copy(page, 'Copy comparison')).toContain('compare=sun-black~sun-warm')
  await page.goto('./?compare=chris-first~chris-repeat&lang=en')
  await expect(dialog(page)).toContainText('changed the seed')
  await page.goto('./?compare=missing~chris-repeat&lang=en')
  await expect(dialog(page)).toContainText('Invalid link')
})
test('library search, language, device types and mobile details', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 840 })
  await page.goto('./?lang=en')
  await page.locator('.language').click()
  await action(page, '实测库').click()
  await page.getByRole('searchbox').fill('7900')
  await expect(page.locator('.record')).toHaveCount(1)
  await page.locator('.record button').click()
  await expect(dialog(page)).toContainText('606.2 秒')
  await capture(page, 'detail-mobile')
  await dialog(page).getByRole('button', { name: '分享小票' }).click()
  await expect(dialog(page)).toContainText('复制链接')
  await capture(page, 'share-mobile')
  await page.keyboard.press('Escape')
  await page.getByRole('searchbox').fill('4090 Laptop')
  await expect(page.locator('.record')).toHaveCount(11)
  await page.locator('select[name=clip]').selectOption('5')
  await expect(page.getByRole('searchbox')).toHaveValue('4090 Laptop')
  await action(page, '重置').click()
  await expect(page.getByRole('searchbox')).toHaveValue('')
  await page.getByRole('searchbox').fill('显存不足')
  await expect(page.locator('.record')).toHaveCount(3)
  await action(page, '查配置').click()
  await page.locator('select[name=gpu]').selectOption('request')
  await expect(dialog(page)).toContainText('申请补充实测')
  await dialog(page).locator('select').selectOption('4060')
  await dialog(page).getByRole('button', { name: '记录我的实测' }).click()
  await expect(dialog(page).locator('select[name=gpu]')).toHaveValue('4060')
})
test('a local import creates a private-by-default editable slip, never an automatic submission', async ({
  page,
}) => {
  await page.context().setOffline(true)
  const fileURL = new URL('../dist/renderslip.html', import.meta.url).href
  await page.goto(fileURL + '?add=1&lang=en')
  const sensitive = 'DO_NOT_COPY_PRIVATE_VALUE'
  const graph = {
    prompt: [
      100,
      sensitive,
      {
        '1': { class_type: 'CLIPTextEncode', inputs: { text: sensitive } },
        '2': {
          class_type: 'EmptyHunyuanLatentVideo',
          inputs: { width: 832, height: 480, length: 81 },
        },
        '3': { class_type: 'KSampler', inputs: { steps: 8 } },
        '4': { class_type: 'CreateVideo', inputs: { fps: 16 } },
      },
    ],
    status: {
      messages: [
        ['execution_start', { timestamp: 1000 }],
        ['execution_cached', { nodes: ['1'] }],
        ['execution_success', { timestamp: 450000 }],
      ],
    },
  }
  const req: string[] = []
  page.on('request', (request) => {
    if (
      /^https?:/.test(request.url()) ||
      request.url().includes(sensitive) ||
      request.method() !== 'GET'
    )
      req.push(request.method())
  })
  const file = dialog(page).locator('input[type=file]')
  await file.setInputFiles({
    name: 'unsupported.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{}'),
  })
  await expect(dialog(page).getByRole('alert')).toBeVisible()
  await file.setInputFiles({
    name: sensitive + '.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ [sensitive]: graph })),
  })
  await expect(dialog(page).getByRole('status')).toContainText('Cached nodes 1')
  await expect(dialog(page).locator('input[name=seconds]')).toHaveValue('449')
  await dialog(page).locator('select[name=gpu]').selectOption('4060l')
  await dialog(page).locator('select[name=family]').selectOption('wan')
  await dialog(page).locator('select[name=mode]').selectOption('FP8')
  await expect(action(page, 'Preview my slip')).toBeDisabled()
  await capture(page, 'import')
  await dialog(page).locator('input[name=confirm]').check()
  await action(page, 'Preview my slip').click()
  await expect(dialog(page)).toContainText('Your personal slip')
  await expect(dialog(page)).toContainText('Wan 2.2')
  await expect(dialog(page)).not.toContainText(sensitive)
  const share = await copy(page, 'Copy link')
  expect(share).toContain('#s1=')
  expect(share).not.toContain(sensitive)
  expect(share.split('#')[0]).not.toContain('449')
  await page.goto(fileURL + '?lang=en' + new URL(share).hash)
  await expect(dialog(page)).toContainText('449 s')
  await dialog(page).locator('summary').click()
  await expect(dialog(page).getByRole('link')).toHaveCount(0)
  await dialog(page).getByRole('checkbox').check()
  const issue = await dialog(page).getByRole('link').getAttribute('href')
  expect(issue).toContain('/issues/new?')
  expect(issue).not.toContain(sensitive)
  expect(req).toEqual([])
  await page.goto(fileURL + '?lang=en#s1=bad')
  await expect(dialog(page)).toContainText('Invalid link')
})
test('retesting never pre-fills a timing, a failed test stays a failure', async ({ page }) => {
  await page.goto('./r/h3lab-draft/?lang=en')
  await action(page, 'Log my attempt').click()
  await expect(dialog(page).locator('input[name=seconds]')).toHaveValue('')
  await expect(dialog(page).locator('input[name=width]')).toHaveValue('1024')
  await dialog(page).locator('select[name=outcome]').selectOption('oom')
  await dialog(page).locator('input[name=seconds]').fill('20')
  await dialog(page).locator('input[name=confirm]').check()
  await action(page, 'Preview my slip').click()
  await expect(dialog(page)).toContainText('Out of memory')
  await expect(dialog(page)).toContainText('Before stop')
  expect(page.url()).toContain('h3lab-draft')
  expect(page.url()).not.toContain(String(runIndex.get('h3lab-draft')!.time))
})
