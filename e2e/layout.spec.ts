import { test, expect } from '@playwright/test'
import { mkdirSync } from 'node:fs'

test('desktop and mobile layouts have no viewport overflow', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(0, 200))
  })
  if (!process.env.CI) mkdirSync('.temp/screens', { recursive: true })
  for (const [width, height, lang] of [
    [1440, 990, 'en'],
    [1366, 860, 'zh'],
    [960, 900, 'en'],
    [768, 950, 'zh'],
    [390, 844, 'en'],
    [390, 844, 'zh'],
    [320, 800, 'en'],
  ] as const) {
    await page.setViewportSize({ width, height })
    await page.goto('./?lang=' + lang)
    await expect(page.locator('h1')).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    if (!process.env.CI) {
      await page.screenshot({
        path: '.temp/screens/home-' + width + '-' + lang + '.png',
        fullPage: true,
      })
      if (width === 1440 || width === 1366) {
        const boundary = await page.locator('.cases').boundingBox()
        if (!boundary) throw new Error('Missing comparison examples')
        await page.setViewportSize({ width, height: Math.floor(boundary.y) - 6 })
        await page.screenshot({ path: '.temp/screens/finder-' + lang + '.png' })
        await page.setViewportSize({ width, height })
        await page.goto('./?view=gpus&lang=' + lang)
        await expect(page.locator('.device-row')).toHaveCount(8)
        await page.evaluate(async () => {
          await document.fonts.ready
          await document.querySelector<HTMLImageElement>('.hero-image')!.decode()
        })
        const bottom = await page.locator('.device-list').boundingBox()
        if (!bottom) throw new Error('Missing guide results')
        await page.setViewportSize({ width, height: Math.ceil(bottom.y + bottom.height + 22) })
        await page.screenshot({ path: '.temp/screens/guide-' + lang + '.png' })
        await page.setViewportSize({ width, height })
      }
    }
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)
  }
  expect(errors).toEqual([])
})
