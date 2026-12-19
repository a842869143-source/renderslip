import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'

const baseURL = process.env.RENDERSLIP_URL || 'http://127.0.0.1:4173/renderslip/'
const localChrome =
  process.platform === 'win32' && existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe')
export default defineConfig({
  testDir: 'e2e',
  timeout: 35000,
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL,
    browserName: 'chromium',
    channel: process.env.BROWSER_CHANNEL || (localChrome ? 'chrome' : undefined),
    headless: true,
    locale: 'en-US',
    viewport: { width: 1440, height: 990 },
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: process.env.RENDERSLIP_URL
    ? undefined
    : {
        command: 'node scripts/server.mjs',
        url: baseURL,
        reuseExistingServer: false,
        timeout: 10000,
      },
})
