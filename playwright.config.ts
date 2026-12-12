import { defineConfig, devices } from '@playwright/test'

const host = '127.0.0.1'
const port = 4184
const baseURL = process.env.CT_E2E_BASE_URL ?? `http://${host}:${port}`
const softwareWebGL = process.env.CT_E2E_NO_SOFTWARE_WEBGL !== '1'

export default defineConfig({
  testDir: './tests/e2e',
  testMatch: '**/*.e2e.ts', // Vitest's default *.test/spec discovery excludes these files.
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  outputDir: 'test-results',
  use: {
    ...devices['Desktop Chrome'],
    baseURL,
    viewport: { width: 1440, height: 900 },
    headless: true,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    launchOptions: {
      args: softwareWebGL
        ? ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-sandbox']
        : [],
    },
  },
  // Never reuse an unknown service on this fixed port. Vite fails if it is occupied.
  webServer: process.env.CT_E2E_BASE_URL
    ? undefined
    : {
        command: `npm run dev -- --host ${host} --port ${port} --strictPort`,
        url: baseURL,
        reuseExistingServer: false,
        timeout: 90_000,
      },
})
