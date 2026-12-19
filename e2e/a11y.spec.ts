import { test, expect } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'

test('essential views pass automated accessibility checks', async ({ page }) => {
  test.setTimeout(60000)
  for (const link of [
    '?lang=en',
    '?lang=zh&view=all',
    'r/h3lab-draft/?lang=en',
    '?add=1&lang=zh',
    '?compare=chris-first~chris-repeat&lang=en',
    '?about=1',
  ]) {
    await page.goto('./' + link)
    await expect(page.locator('h1')).toBeVisible()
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
