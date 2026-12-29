import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import jsQR from 'jsqr'
import { goal, plan } from '../src/budget.ts'
import { initial, runs, publicSite } from '../src/core.ts'

const btn = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const run = (page: Page, id: string) => page.locator('[data-run="' + id + '"]')
const getClipboard = (page: Page) =>
  page.evaluate(() => document.documentElement.dataset.testClip || '')
async function exportFrom(page: Page, selector: string) {
  const download = page.waitForEvent('download')
  await page.locator(selector).click()
  const file = await download
  return readFile(await file.path())
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (s: string) => {
          document.documentElement.dataset.testClip = s
        },
      },
    }),
  )
})

test('GPU guide applies the measured deadline, expands all eligible records and restores a saved search', async ({
  page,
}) => {
  await page.goto('./?lang=en')
  await btn(page, 'Find GPUs').click()
  const groups = page.locator('.device-row')
  await expect(groups).toHaveCount(8)
  await expect(page.locator('.wait-bars [aria-pressed=true]')).toHaveAttribute('data-minutes', '15')
  const increase = page.locator('.wait-next button')
  await expect(increase).toContainText('37 min')
  const tighter = page.locator('.tighten')
  await expect(tighter).toContainText('14 min still covers 8 setups')
  const deviceIDs = () => groups.evaluateAll((els) => els.map((el) => el.getAttribute('data-device')))
  const original = await deviceIDs()
  await tighter.click()
  await expect(page.locator('[name=budget]')).toHaveValue('14')
  expect(await deviceIDs()).toEqual(original)
  await expect(tighter).toHaveCount(0)
  await page.locator('.wait-bars [data-minutes="15"]').click()
  const d = plan(goal)
  const csv = await exportFrom(page, '.guide-summary .csv')
  expect(csv.toString().trim().split('\r\n')).toHaveLength(
    d.matched.flatMap((x) => x.results).length + 1,
  )
  expect(csv.toString()).toContain('"h3lab-draft"')
  expect(csv.toString()).not.toContain('"h3lab-final"')
  await page.locator('[data-device="4090l"] .see-device').click()
  await expect(page.locator('[data-device="4090l"]')).toHaveCount(7)
  await page.locator('.extra-run .device-line').first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('[data-device="4090l"]')).toHaveCount(7)
  await page.locator('.see-device[aria-expanded=true]').click()
  await page.locator('.wait-bars [data-minutes="10"]').press('Enter')
  await expect(groups).toHaveCount(3)
  await expect(page.locator('[name=budget]')).toHaveValue('10')
  await increase.click()
  await expect(page.locator('[name=budget]')).toHaveValue('11')
  await expect(page.locator('.wait-bars [aria-pressed=true]')).toHaveAttribute('data-minutes', '11')
  await expect(groups).toHaveCount(5)
  await page.locator('[name=gpu-sort]').selectOption('time')
  await expect(groups.first()).toHaveAttribute('data-device', '4080s')
  await page.getByRole('button', { name: /Over budget/ }).click()
  await expect(page.locator('#guide-heading')).toContainText('over budget')
  await expect(page.locator('.device-list [data-device="4060l"]')).toHaveCount(0)
  await btn(page, 'Share search').click()
  const link = await getClipboard(page)
  expect(link).toContain('view=gpus')
  expect(link).toContain('tab=other')
  expect(link).toContain('budget=11')
  const before = await groups.allTextContents()
  await page.goto(link)
  await expect(groups).toHaveText(before)
  await page.locator('.wait-bars [data-minutes="0"]').click()
  await expect(groups).toHaveCount(10)
  await expect(page.getByRole('button', { name: /Over budget/ })).toHaveCount(0)
})

test('guide retains hard requirements, handles empty data and distinguishes unknown host RAM', async ({
  page,
}) => {
  await page.goto('./?lang=zh')
  await page.locator('[name=budget]').selectOption('10')
  await btn(page, '用相同目标查看其他显卡').click()
  const g = page.locator('.device-row')
  await expect(page.locator('[name=ram]')).toHaveValue(String(initial.ram))
  await expect(page.locator('#guide-heading')).toContainText('暂无达标')
  await expect(page.locator('.device-list .tabs button[aria-pressed=true]')).toContainText('超预算')
  await page.locator('.wait-bars [data-minutes="15"]').click()
  await expect(g).toHaveCount(3)
  await page.locator('#filters-btn').click()
  await page.getByLabel('有成片样例').check()
  await expect(g).toHaveCount(1)
  await expect(g.first()).toHaveAttribute('data-run', 'h3lab-draft')
  await page.reload()
  await expect(page.getByLabel('有成片样例')).toBeChecked()
  await page.locator('select[name=gpu]').selectOption('vram-12')
  await expect(page.locator('.guide .empty-state')).toBeVisible()
  await expect(page.locator('.wait-bars')).toHaveCount(0)
  await btn(page, '试试 10 秒成片').click()
  await expect(g).toHaveCount(8)
  await expect(page.locator('[name=ram]')).toHaveValue('0')
  await expect(page.getByLabel('有成片样例')).not.toBeChecked()
})

test('sample-only export includes the unpaginated public set and respects the active category', async ({
  page,
}) => {
  await page.goto('./?view=all&lang=en&samples=true')
  const eligible = runs.filter((r) => r.sample)
  await expect(page.getByLabel('Has a sample clip')).toBeChecked()
  await expect(page.locator('.record')).toHaveCount(12)
  const file = (await exportFrom(page, '.with-export .csv')).toString()
  expect(file.trim().split('\r\n')).toHaveLength(eligible.length + 1)
  for (const r of eligible) expect(file).toContain('"' + r.id + '"')
  await page.locator('[data-tab=fit]').click()
  const timed = (await exportFrom(page, '.with-export .csv')).toString()
  expect(timed.trim().split('\r\n')).toHaveLength(
    eligible.filter((r) => r.outcome === 'ok' && r.time).length + 1,
  )
  await page.getByRole('searchbox').fill('h3lab-draft')
  const single = (await exportFrom(page, '.with-export .csv')).toString()
  expect(single.trim().split('\r\n')).toHaveLength(2)
  expect(single).toContain('650.96')
})

test('four runs survive view changes, a fifth is blocked and a QR preserves the reference', async ({
  page,
}) => {
  await page.goto('./?lang=en')
  await page.locator('[data-id="h3lab-draft"] input').check()
  await page.locator('[data-id="h3lab-final"] input').check()
  await page.locator('[data-id="h3lab-long-oom"] input').check()
  await btn(page, 'Find GPUs').click()
  await run(page, 'ajay-fov').locator('input').check()
  await expect(run(page, 'play-metro').locator('input')).toBeDisabled()
  const marked = page.locator('.selection button')
  await expect(marked).toHaveCount(4)
  await expect(marked.first()).toContainText('h3lab-draft')
  await page.locator('.compare-inner .primary').click()
  const dialog = page.getByRole('dialog')
  const times = dialog.locator('.group-time')
  await expect(times).toHaveCount(4)
  await expect(times.nth(2)).toContainText('Out of memory')
  await expect(times.nth(2).locator('.group-track')).toHaveCount(0)
  await times.nth(3).press('Enter')
  await expect(page).toHaveURL(/ref=ajay-fov/)
  await expect(times.nth(3)).toHaveAttribute('aria-pressed', 'true')
  const gpu = dialog.locator('.matrix tbody tr').first()
  await expect(gpu.locator('td.changed')).toHaveCount(3)
  await dialog.getByRole('checkbox').check()
  await expect(dialog.locator('.matrix tbody tr:not(.diff)')).toHaveCount(1)
  const data = (await exportFrom(page, 'dialog .csv')).toString()
  expect(data.trim().split('\r\n')).toHaveLength(5)
  expect(data).toContain('Out of memory')
  await btn(page, 'Copy comparison').click()
  const url = await getClipboard(page)
  expect(url).toContain('h3lab-draft~h3lab-final~h3lab-long-oom~ajay-fov')
  expect(url).toContain('ref=ajay-fov')
  const file = page.waitForEvent('download')
  await btn(page, 'Save comparison').click()
  const png = await readFile(await (await file).path())
  const bytes = await page.evaluate(async (data) => {
    const img = new Image()
    img.src = 'data:image/png;base64,' + data
    await img.decode()
    const canvas = document.createElement('canvas')
    canvas.width = 1200
    canvas.height = 630
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(img, 0, 0)
    return [...ctx.getImageData(886, 170, 248, 246).data]
  }, png.toString('base64'))
  expect(jsQR(new Uint8ClampedArray(bytes), 248, 246)?.data).toEqual(url)
  await page.goto(url)
  await expect(times.nth(3)).toHaveAttribute('aria-pressed', 'true')
  await dialog.locator('.matrix thead button').first().click()
  await btn(page, 'Back to comparison').click()
  await expect(times.nth(3)).toHaveAttribute('aria-pressed', 'true')
  await btn(page, 'Edit selection').click()
  await expect(marked).toHaveCount(4)
  await marked.nth(2).click()
  await page.locator('.compare-inner .primary').click()
  await expect(times).toHaveCount(3)
  await page.keyboard.press('Escape')
  await btn(page, 'Clear comparison').click()
  await expect(page.locator('.compare-bar')).toHaveCount(0)
})

test('malformed multi-run IDs are rejected; a stray reference cannot enter a comparison', async ({
  page,
}) => {
  for (const ids of [
    'h3lab-draft~h3lab-final~h3lab-draft',
    'sun-black~missing~h3lab-draft',
    'h3lab-draft~h3lab-final~chris-first~chris-repeat~wan24-dual',
  ]) {
    await page.goto('./?lang=en&compare=' + ids)
    await expect(page.getByRole('dialog')).toContainText('Invalid link')
  }
  await page.goto('./?lang=en&compare=chris-first~chris-repeat~wan24-dual&ref=bad')
  await expect(page.locator('.group-time').first()).toHaveAttribute('aria-pressed', 'true')
  await btn(page, 'Copy comparison').click()
  expect(await getClipboard(page)).not.toContain('ref=')
})

test('narrow touch, tablet and laptop layouts keep the chart interactive and the matrix contained', async ({
  page,
}) => {
  for (const [width, height] of [
    [320, 640],
    [390, 844],
    [768, 1024],
    [915, 780],
    [1280, 720],
    [1680, 1024],
  ]) {
    await page.setViewportSize({ width, height })
    for (const lang of ['en', 'zh']) {
      await page.goto('./?view=gpus&lang=' + lang)
      await page.evaluate(() => document.fonts.ready)
      await expect(page.locator('.wait-bars')).toBeVisible()
      await expect
        .soft(page.locator('.device-row').first(), width + ' ' + lang)
        .toBeInViewport({ ratio: 1, timeout: 750 })
      await page.locator('.wait-bars [data-minutes="10"]').click()
      await expect(page.locator('.device-row')).toHaveCount(3)
      await page.locator('.device-row input').first().check()
      await page.locator('.device-row input').nth(1).check()
      await page.locator('.device-row input').nth(2).check()
      await page.locator('.compare-inner .primary').click()
      const table = page.locator('.matrix-scroll')
      await table.scrollIntoViewIfNeeded()
      await table.evaluate((el) => {
        el.scrollLeft = el.scrollWidth
        el.scrollTop = el.scrollHeight
      })
      if (width <= 390) expect(await table.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0)
      const label = page.locator('.matrix th').first()
      await expect(label).toBeInViewport({ ratio: 1 })
      expect(
        await label.evaluate((el) =>
          Math.abs(
            el.getBoundingClientRect().left -
              el.closest('.matrix-scroll')!.getBoundingClientRect().left,
          ),
        ),
      ).toBeLessThan(3)
      expect(
        await label.evaluate((el) =>
          Math.abs(
            el.getBoundingClientRect().top -
              el.closest('.matrix-scroll')!.getBoundingClientRect().top,
          ),
        ),
      ).toBeLessThan(3)
      expect(
        await page.getByRole('dialog').evaluate((el) => el.scrollWidth - el.clientWidth),
      ).toBeLessThanOrEqual(1)
      await page.keyboard.press('Escape')
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
      ).toBeLessThanOrEqual(0)
    }
  }
})

test('single-file guide works offline, including comparisons, source URLs and exports', async ({
  page,
}) => {
  const requests: string[] = [],
    errors: string[] = []
  page.on('request', (req) => {
    if (/^https?:/.test(req.url())) requests.push(req.url())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  await page.context().setOffline(true)
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto(new URL('../dist/renderslip.html?view=gpus&lang=zh', import.meta.url).href)
  await expect(page.locator('.hero-image')).toHaveAttribute('src', /^data:image\/webp;/)
  await expect(page.locator('.device-row')).toHaveCount(8)
  await page.locator('.wait-next button').click()
  await expect(page.locator('.device-row')).toHaveCount(9)
  await expect(page.locator('.wait-bars [aria-pressed=true]')).toHaveAttribute('data-minutes', '37')
  await page.locator('.wait-bars [data-minutes="10"]').click()
  for (const box of await page.locator('.device-row input').all()) await box.check()
  await page.locator('.compare-inner .primary').click()
  const times = page.locator('dialog .group-time')
  await expect(times).toHaveCount(3)
  await times.nth(2).click()
  const csv = await exportFrom(page, 'dialog .csv')
  expect(csv.toString().trim().split('\r\n')).toHaveLength(4)
  expect(csv.toString()).toContain(publicSite + 'r/')
  expect(csv.toString()).not.toContain('file:')
  const copy = page.locator('dialog button').filter({ hasText: '复制对比' })
  await copy.click()
  const target = await getClipboard(page)
  expect(target.startsWith(publicSite + '?compare=')).toBeTruthy()
  expect(target).toContain('ref=')
  await times.first().click()
  await expect(copy).toBeVisible()
  expect(requests).toEqual([])
  expect(errors).toEqual([])
})

test('failed and untimed attempts have a separate view, link and export, even if nothing rendered', async ({
  page,
}) => {
  await page.goto('./?view=gpus&lang=en')
  const tab = page.getByRole('button', { name: /Excluded/ })
  await tab.click()
  await expect(page.locator('.device-row')).toHaveCount(8)
  await expect(page.locator('.wait-bars [aria-pressed=true] .bar-fill')).toHaveText('8')
  const csv = (await exportFrom(page, '.guide-summary .csv')).toString()
  expect(csv.trim().split('\r\n')).toHaveLength(9)
  expect(csv).toContain('h3lab-long-oom')
  expect(csv).not.toContain('h3lab-draft')
  await run(page, 'h3lab-long-oom').locator('input').check()
  await expect(page).toHaveURL(/tab=failed/)
  await page.reload()
  await expect(tab).toHaveAttribute('aria-pressed', 'true')
  await run(page, 'h3lab-long-stall').locator('.device-line').click()
  await expect(page).toHaveURL(/r\/h3lab-long-stall\//)
  await expect(page.getByRole('dialog')).toContainText('Stalled')
  await expect(page.getByRole('dialog')).toContainText('offload')
  await page.keyboard.press('Escape')
  await page.goto('./?view=gpus&lang=zh&gpu=4060l&clip=15&budget=15')
  await expect(page.locator('.wait-bars')).toHaveCount(0)
  await expect(page.locator('.device-row')).toHaveCount(1)
  await expect(page.locator('.device-row')).toContainText('目标 15.08 秒')
  await expect(page.locator('.device-row')).toContainText('显存不足')
  await btn(page, '试试 10 秒成片').click()
  await expect(page.locator('.guide-summary')).toContainText('8 种显卡配置符合目标')
})

test('shared mobile goals expose active constraints without concealing the first result', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./?view=gpus&lang=zh&gpu=4060l&clip=15&budget=15')
  await expect(page.locator('#filters-btn')).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('.device-row').first()).toBeInViewport({ ratio: 1 })
  await page.locator('.active-filters button').filter({ hasText: 'RTX 4060 Laptop' }).click()
  await expect(page.locator('select[name=gpu]')).toHaveValue('all')
  await expect(page.locator('[name=clip]')).toHaveValue('15')
  await btn(page, '竖屏').click()
  await expect(page.locator('.active-filters')).toContainText('竖屏')
  await page.locator('#filters-btn').click()
  await page.getByLabel('有成片样例').check()
  await page.locator('#filters-btn').click()
  await expect(page.locator('.active-filters button')).toHaveCount(2)
  await page.locator('.active-filters button').filter({ hasText: '有成片样例' }).click()
  await expect(page.locator('select[name=orientation]')).toHaveValue('portrait')
  await expect(page.locator('input[type=checkbox]').first()).not.toBeChecked()
})
