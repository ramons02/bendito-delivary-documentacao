import { defineConfig, devices } from '@playwright/test'

const PORTA = 5199
const ENDERECO = `http://localhost:${PORTA}`

export default defineConfig({
  testDir: './tests/e2e',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: ENDERECO,
    locale: 'pt-BR',
    timezoneId: 'America/Belem',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'computador',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
        permissions: ['clipboard-read', 'clipboard-write'],
      },
    },
    {
      name: 'celular',
      use: {
        ...devices['Pixel 5'],
        viewport: { width: 390, height: 844 },
        permissions: ['clipboard-read', 'clipboard-write'],
      },
    },
  ],
  webServer: {
    command: `npm run dev -- --port ${PORTA} --strictPort`,
    url: ENDERECO,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
})
