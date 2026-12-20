import { test, expect } from '@playwright/test'

test('theme follows the OS until a visitor makes an explicit choice', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('./?lang=en')
  const html = page.locator('html')
  await expect(html).toHaveAttribute('data-theme', 'dark')
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(html).toHaveAttribute('data-theme', 'light')
  const before = page.url()
  await page.getByRole('button', { name: 'Use dark theme' }).press('Enter')
  await expect(html).toHaveAttribute('data-theme', 'dark')
  expect(page.url()).toBe(before)
  await page.reload()
  await expect(html).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('button', { name: 'Use light theme' }).click()
  await expect(html).toHaveAttribute('data-theme', 'light')
})

test('ticket opens measured settings and leaves when the GPU changes', async ({ page }) => {
  await page.goto('./?lang=en')
  const ticket = page.locator('.mini-slip')
  await expect(ticket).toContainText('RTX 4060 Laptop')
  await expect(ticket).toContainText('10m 51s')
  await ticket.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('MiniMax H3')
  await expect(dialog).toContainText('20')
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await page.locator('select[name=gpu]').selectOption('3060')
  await expect(ticket.filter({ hasText: 'RTX 4060 Laptop' })).toHaveCount(0)
})

test('theme and query still work when storage is unavailable', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new Error('Unavailable')
      },
    }),
  )
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('./?lang=zh')
  await page.getByRole('button', { name: '切换到深色' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('.outcome-heading')).toContainText('1 条实测')
})
