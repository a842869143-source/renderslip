import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { publicSite } from '../src/core.ts'
import { comparisons, comparisonURL } from '../src/comparisons.ts'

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
    expect(pictures).toHaveLength(5)
    for (const picture of pictures) {
      expect(
        picture
          .split('\n')
          .filter((l) => l.includes('prefers-color-scheme'))
          .join(''),
      ).not.toContain(' and ')
    }
    await page.setContent('<base href="' + host + '">' + pictures.join(''))
    const tabletArt = lang === 'en' ? 'narrow-en-dark' : 'wide-zh-light'
    for (const [width, scheme, motion, art, demo] of [
      [1440, 'light', 'no-preference', 'wide-' + lang + '-light', 'light'],
      [1440, 'dark', 'no-preference', 'wide-' + lang + '-dark', 'dark'],
      [1440, 'dark', 'reduce', 'wide-' + lang + '-dark', 'dark-still'],
      [1440, 'light', 'reduce', 'wide-' + lang + '-light', 'dark-still'],
      [768, 'light', 'no-preference', tabletArt, lang === 'en' ? 'phone' : 'light'],
      [919, 'light', 'reduce', tabletArt, lang === 'en' ? 'phone-still' : 'dark-still'],
      [920, 'dark', 'no-preference', 'wide-' + lang + '-dark', 'dark'],
      [660, 'dark', 'no-preference', 'narrow-' + lang + '-dark', 'phone'],
      [661, 'light', 'no-preference', 'wide-' + lang + '-light', 'light'],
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
      await expect
        .poll(actual)
        .toEqual([
          'demo-' + lang + '-' + demo + '.webp',
          'budget-' + (art.startsWith('narrow-') ? 'narrow-' : 'wide-') + lang + '.webp',
          art + '.webp',
          'wan-' + art + '.webp',
          'warm-' + art + '.webp',
        ])
      const sizes = await page
        .locator('picture img')
        .evaluateAll((imgs) => imgs.map((img) => (img as HTMLImageElement).naturalWidth))
      expect(Math.min(...sizes)).toBeGreaterThanOrEqual(art.startsWith('narrow-') ? 750 : 1600)
    }
  }
})

test('each README links straight to its localized finder and published cases', async () => {
  for (const lang of ['en', 'zh'] as const) {
    const text = await readFile(lang === 'en' ? 'README.md' : 'README.zh-CN.md', 'utf8')
    const links = Array.from(text.matchAll(/<a href="([^"]+)">\s*<picture>/g), (m) => m[1])
    expect(links).toEqual([
      publicSite + '?lang=' + lang,
      publicSite + '?view=gpus&amp;clip=10&amp;budget=15&amp;lang=' + lang,
      ...comparisons.map(({ pair }) => comparisonURL(pair, lang)),
    ])
    const alts = Array.from(text.matchAll(/<img width="100%" alt="([^"]+)"/g), (m) => m[1])
    expect(alts).toHaveLength(5)
    expect(alts[1]).toMatch(/3\D+5\D+5\D+6\D+8\D+8/)
    for (const label of alts.filter((_, i) => i !== 1)) expect(label).toContain('RTX')
  }
})

test('cover animations and stills stay distinct and lightweight', async () => {
  const social = await readFile('docs/media/social-preview.png')
  expect([social.readUInt32BE(16), social.readUInt32BE(20)]).toEqual([1280, 640])
  expect(social.length).toBeLessThan(1000000)
  for (const lang of ['en', 'zh']) {
    for (const layout of ['wide', 'narrow']) {
      const banner = await readFile('docs/media/budget-' + layout + '-' + lang + '.webp')
      expect(banner.length).toBeLessThan(260000)
    }
    for (const suffix of ['light', 'dark', 'phone', 'dark-still', 'phone-still']) {
      const webp = await readFile('docs/media/demo-' + lang + '-' + suffix + '.webp')
      expect(webp.includes('ANIM')).toBe(!suffix.endsWith('-still'))
      expect(webp.length).toBeLessThan(520000)
    }
  }
})
