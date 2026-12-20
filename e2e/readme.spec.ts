import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'

// GitHub rewrites color-scheme media expressions when a viewer chooses their
// own site theme. Compound color queries can accidentally force the mobile
// artwork on desktop or disable motion even when it was requested.
test('README images respect width, theme and reduced motion in both languages', async ({ page }) => {
  const host = 'https://readme.invalid/'
  await page.route(host + '**', (route) => {
    const name = new URL(route.request().url()).pathname
    if (!/^\/docs\/media\/[a-z0-9-]+\.webp$/.test(name)) return route.abort()
    return route.fulfill({ path: name.slice(1), contentType: 'image/webp' })
  })
  for (const lang of ['en', 'zh']) {
    const markdown = await readFile(lang === 'en' ? 'README.md' : 'README.zh-CN.md', 'utf8')
    const pictures = markdown.match(/<picture>[\s\S]*?<\/picture>/g) ?? []
    expect(pictures).toHaveLength(2)
    for (const picture of pictures) {
      expect(
        picture
          .split('\n')
          .filter((l) => l.includes('prefers-color-scheme'))
          .join(''),
      ).not.toContain(' and ')
    }
    await page.setContent('<base href="' + host + '">' + pictures.join(''))
    for (const [width, scheme, motion, art, demo] of [
      [1440, 'light', 'no-preference', 'wide-' + lang + '-light', 'light'],
      [1440, 'dark', 'no-preference', 'wide-' + lang + '-dark', 'dark'],
      [1440, 'dark', 'reduce', 'wide-' + lang + '-dark', 'dark-still'],
      [390, 'light', 'no-preference', 'narrow-' + lang + '-dark', 'phone'],
      [360, 'dark', 'reduce', 'narrow-' + lang + '-dark', 'phone-still'],
    ] as const) {
      await page.setViewportSize({ width, height: 960 })
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: motion })
      const actual = () =>
        page.locator('picture img').evaluateAll((imgs) =>
          imgs.map((n) => {
            const img = n as HTMLImageElement
            return img.complete && img.naturalWidth ? img.currentSrc.split('/').pop() : 'pending'
          }),
        )
      await expect.poll(actual).toEqual([art + '.webp', 'demo-' + lang + '-' + demo + '.webp'])
      const widthPx = await page
        .locator('picture img')
        .first()
        .evaluate((el) => (el as HTMLImageElement).naturalWidth)
      expect(widthPx).toBeGreaterThanOrEqual(width < 660 ? 750 : 1600)
    }
  }
})
