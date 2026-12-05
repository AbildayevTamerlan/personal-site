import { defineConfig, devices } from '@playwright/test'

/**
 * End-to-end, accessibility and layout tests run against the production build (vite preview).
 * Browser: Playwright's Chromium (`npx playwright install chromium`), or set CHROME_PATH to use
 * an installed Chrome, e.g. CHROME_PATH=/usr/bin/google-chrome.
 */
const executablePath = process.env.CHROME_PATH || undefined
const PORT = 4317

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: process.env.CI ? 2 : undefined,
  reporter: [['list']],
  use: {
    baseURL: `http://127.0.0.1:${PORT}/`,
    trace: 'off',
  },
  webServer: {
    command: `npx vite preview --host 127.0.0.1 --port ${PORT} --strictPort`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: false,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], launchOptions: { executablePath } },
    },
  ],
})
