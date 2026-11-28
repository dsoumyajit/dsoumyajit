// End-to-end tests (docs/08) against the static build, served file-for-file like a
// static host. Run in Docker (browsers included): `docker compose run --rm e2e`.
import { defineConfig, devices } from '@playwright/test'

const PORT = 4173

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: `http://127.0.0.1:${PORT}` },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    // Builds first, with Nuxt's own binary (the Playwright image has no pnpm).
    command: `./node_modules/.bin/nuxt generate && node tests/e2e/static-server.ts .output/public ${PORT}`,
    timeout: 120_000,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: !process.env.CI,
  },
})
