import { defineConfig, devices } from '@playwright/test'

if (process.env.AIFLIGHT_INTEGRATION !== '1') {
  throw new Error('Run npm run test:integration to provision an isolated database and backends.')
}
const port = Number(process.env.INTEGRATION_FRONTEND_PORT)
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('The integration runner must provide a temporary frontend port.')
}
const baseURL = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: './tests/integration',
  testMatch: '**/*.spec.ts',
  workers: 1,
  fullyParallel: false,
  timeout: 45000,
  use: {
    baseURL,
    trace: 'retain-on-failure',
    ...devices['Desktop Chrome'],
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
      : {},
  },
  webServer: {
    command: `npm run dev -- --port ${port}`,
    url: baseURL,
    // Never send integration tests to an existing app/server/database by accident.
    reuseExistingServer: false,
    timeout: 30000,
  },
})
