import { test, expect } from '@playwright/test'
test('offline build makes no external connections and uses local assets', async ({ page }) => {
  const req: string[] = []
  const errors: string[] = []
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) req.push(new URL(r.url()).hostname)
  })
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 160)))
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text().slice(0, 250))
  })
  await page.context().setOffline(true)
  await page.goto(new URL('../dist/renderslip.html', import.meta.url).href)
  const policy = await page.locator('meta[http-equiv]').getAttribute('content')
  expect(policy).toContain("connect-src 'none';")
  await expect(page.getByRole('heading', { name: 'Can my GPU render it?' })).toBeVisible()
  await page.getByRole('button', { name: 'Share slip' }).click()
  const href = await page.locator('.card-preview').getAttribute('src')
  expect(href).toContain('data:image/svg+xml')
  expect(req).toEqual([])
  expect(errors).toEqual([])
})
test('published pages block form submission and requests by default', async ({ page }) => {
  await page.goto('./')
  const policy = await page.locator('meta[http-equiv]').getAttribute('content')
  expect(policy).toContain("default-src 'none';")
  expect(policy).toContain("form-action 'none'")
})
