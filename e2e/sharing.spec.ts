import { test, expect } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { comparisons } from '../src/comparisons.ts'
import { publicSite, runIndex } from '../src/core.ts'
import jsQR from 'jsqr'
import type { Page } from '@playwright/test'

async function scanCard(page: Page, png: Buffer, single = false) {
  const side = single ? 242 : 224
  const pixels = await page.evaluate(
    async ({ bytes, side, single }) => {
      const img = new Image()
      img.src = 'data:image/png;base64,' + bytes
      await img.decode()
      const c = document.createElement('canvas')
      c.width = c.height = side
      const g = c.getContext('2d')!
      g.drawImage(img, single ? -860 : -896, single ? -181 : -188)
      return [...g.getImageData(0, 0, side, side).data]
    },
    { bytes: png.toString('base64'), side, single },
  )
  return jsQR(new Uint8ClampedArray(pixels), side, side)?.data
}

test('save Chinese versions of each featured comparison and the 4060 receipt', async ({
  page,
  baseURL,
}) => {
  if (!process.env.CI) mkdirSync('.temp/screens', { recursive: true })
  const entries = [...comparisons.map((c) => ['c', c.slug]), ['r', 'h3lab-draft']]
  for (const [type, id] of entries) {
    await page.goto('./' + type + '/' + id + '/?lang=zh')
    const f = page.getByRole('dialog')
    if (type === 'r') {
      await expect(f).toContainText(runIndex.get(id)!.variant)
      await f.getByRole('button', { name: '分享小票' }).click()
    }
    const downloaded = page.waitForEvent('download')
    await f.getByRole('button', { name: type === 'r' ? '保存 PNG' : '保存对比图' }).click()
    const file = await downloaded
    const data = await readFile(await file.path())
    expect(data.readUInt32BE(16)).toEqual(1200)
    expect(data.readUInt32BE(20)).toEqual(630)
    const link = await scanCard(page, data, type === 'r')
    expect(link).toBe(baseURL + type + '/' + id + '/?lang=zh')
    // Only export launch assets when the recording points to the public site.
    if (!process.env.CI && baseURL === publicSite)
      await file.saveAs('.temp/screens/' + id + '-zh.png')
  }
})

test('README images point to public comparisons in the selected language', async ({ page }) => {
  for (const lang of ['en', 'zh']) {
    const data = await readFile('docs/media/wan-' + lang + '.png')
    const url = await scanCard(page, data)
    expect(url).toBe(publicSite + 'c/wan-fewer-steps/' + (lang === 'zh' ? '?lang=zh' : ''))
  }
})

test('narrow views fit both columns, long variants and the invitation form', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  for (const path of [
    'c/4060-laptop-10s/?lang=zh',
    '?compare=h3lab-long-oom~sun-black&lang=en',
    '?retest=h3lab-draft&lang=zh',
    'r/wan24-lora/?lang=en',
    '?add=1&lang=en',
  ]) {
    await page.goto('./' + path)
    const f = page.getByRole('dialog')
    await expect(f).toBeVisible()
    expect(await f.evaluate((el) => el.scrollWidth - el.clientWidth), path).toBeLessThanOrEqual(1)
  }
})
