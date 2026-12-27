import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'

const selected = (page: Page) => page.locator('.record.active')
const tickRatio = async (page: Page) =>
  page.locator('.ticket .scale i').evaluate((el) => {
    const a = el.getBoundingClientRect(),
      b = el.parentElement!.getBoundingClientRect()
    return ((a.left + a.width / 2 - b.left) / b.width - 0.005) / 0.99
  })

test('budget scale reflects the measured seconds and never treats a missing run as zero', async ({
  page,
}) => {
  await page.goto('./?lang=en')
  const limit = page.locator('select[name=budget]')
  const ruler = page.locator('.ticket .scale')
  const card = page.locator('.ticket')
  await expect(ruler).toBeVisible()
  expect(await tickRatio(page)).toBeCloseTo(650.96 / 900, 3)
  await expect(card).toContainText('4m 9s')
  await page.locator('[data-id=h3lab-final] button').click()
  expect(await tickRatio(page)).toBeCloseTo(900 / 2762.89, 3)
  await expect(card.locator('.late')).toContainText('31m 3s')
  await page.locator('[data-id=h3lab-probe] button').click()
  await expect(card).toContainText('Untimed')
  await expect(ruler).toHaveCount(0)
  await page.locator('[data-tab=failed]').click()
  await expect(ruler).toHaveCount(0)
  await expect(page.locator('.runtime-bar')).toHaveCount(0)
  await limit.selectOption('0')
  await expect(ruler).toHaveCount(0)
})

test('row scale is stable across tabs and excludes mixed hardware searches', async ({ page }) => {
  await page.goto('./?lang=en')
  const amount = () =>
    selected(page)
      .locator('.runtime-bar')
      .evaluate(
        (el) =>
          el.firstElementChild!.getBoundingClientRect().width / el.getBoundingClientRect().width,
      )
  expect(await amount()).toBeCloseTo(650.96 / 2762.89, 3)
  await page.locator('[data-tab=fit]').press('Enter')
  await expect(page.locator('.record')).toHaveCount(1)
  expect(await amount()).toBeCloseTo(650.96 / 2762.89, 3)
  await page.locator('select[name=gpu]').selectOption('vram-8')
  await expect(page.locator('.runtime-bar')).toHaveCount(0)
  await expect(page.locator('.results-note')).toContainText('Timing methods')
})

test('side-by-side settings show a measured gap only when both runs finished with a time', async ({
  page,
}) => {
  await page.goto('./c/4060-laptop-10s/?lang=zh')
  const dialog = page.getByRole('dialog')
  await expect(dialog.locator('.pair-track')).toHaveCount(2)
  await expect(dialog.locator('.gap-label')).toContainText('35 分 12 秒')
  await expect(dialog.locator('.matrix-sample')).toHaveCount(2)
  await expect(dialog.locator('.matrix-sample').first()).toHaveAttribute('href', /4step.*mp4$/i)
  await page.goto('./?compare=h3lab-draft~h3lab-long-oom&lang=en')
  await expect(dialog.locator('.pair-timing')).toContainText('Out of memory')
  await expect(dialog.locator('.pair-track')).toHaveCount(0)
  await expect(dialog.locator('.gap-label')).toHaveCount(0)
})

test('the first measured run fits above the fold on a small phone and a laptop', async ({ page }) => {
  for (const [width, height] of [
    [320, 640],
    [390, 844],
    [1280, 720],
  ]) {
    await page.setViewportSize({ width, height })
    await page.goto('./?lang=zh')
    await page.locator('.hero-image').evaluate(async (img: HTMLImageElement) => img.decode())
    await page.evaluate(() => document.fonts.ready)
    const row = selected(page)
    await expect(row).toBeInViewport({ ratio: 1 })
    if (width < 500) {
      await row.locator('button').click()
      await expect(page.locator('.detail .budget')).toContainText('4 分 9 秒')
      await page.keyboard.press('Escape')
    }
  }
})

test('keyboard opens details and sharing without requesting assets from the new record path', async ({
  page,
}) => {
  const missing: string[] = []
  page.on('response', (res) => {
    if (res.status() >= 400 && res.url().includes('/renderslip/')) missing.push(res.url())
  })
  await page.goto('./?lang=en')
  const row = selected(page).locator('button')
  await row.press('Enter')
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Share slip' }).press('Enter')
  await expect(dialog.locator('.card-preview')).toBeVisible()
  await expect(page.locator('link[rel=icon]')).toHaveAttribute('href', /^data:image\/svg\+xml/)
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  expect(missing).toEqual([])
})
