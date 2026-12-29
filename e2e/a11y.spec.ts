import { test, expect } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'

for (const theme of ['light', 'dark'] as const) {
  test(theme + ' views pass automated accessibility checks', async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme })
    test.setTimeout(60000)
    for (const link of [
      '?lang=en',
      '?lang=zh&view=all',
      '?lang=zh&view=gpus',
      '?lang=en&view=gpus&budget=10&clip=10',
      '?lang=en&view=gpus&clip=350',
      '?lang=en&view=gpus&tab=failed',
      '?lang=zh&view=gpus&gpu=4060l&clip=15',
      '?lang=zh&compare=h3lab-draft~h3lab-final~h3lab-long-oom~chris-first',
      '?lang=en&compare=wan24-dual~chris-first~h3lab-draft&ref=chris-first',
      'r/h3lab-draft/?lang=en',
      '?add=1&lang=zh',
      '?compare=chris-first~chris-repeat&lang=en',
      '?about=1',
      '?lang=zh&view=gpus&budget=37&clip=10',
    ]) {
      await page.goto('./' + link)
      await expect(page.locator('h1')).toBeVisible()
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
      if (link.includes('budget=37')) {
        await page.setViewportSize({ width: 390, height: 844 })
        await page.locator('.device-row input').first().check()
        await page.locator('.device-row input').nth(1).check()
      }
      const check = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
      const errors = check.violations.map(({ id, nodes }) => [
        id,
        nodes.map((n) => n.target).slice(0, 3),
        nodes[0].failureSummary?.slice(0, 190),
      ])
      expect.soft(errors, link).toEqual([])
    }
  })
}
