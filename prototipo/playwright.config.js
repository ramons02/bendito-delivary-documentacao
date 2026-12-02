import { defineConfig, devices } from '@playwright/test'
import { loadEnv } from 'vite'

// A credencial de demonstração vem de VITE_PROTOTIPO_SENHA (e, se houver, VITE_PROTOTIPO_USUARIO),
// as mesmas variáveis que o protótipo lê. Vale o ambiente do terminal ou da esteira; na falta dele,
// os arquivos .env.local ou .env do protótipo, como faz o Vite. O servidor do Vite herda o ambiente.
for (const [nome, valor] of Object.entries(loadEnv('development', process.cwd(), 'VITE_PROTOTIPO_'))) {
  if (process.env[nome] === undefined) process.env[nome] = valor
}

// Os testes montam datas no Node e o navegador as mostra no fuso de Belém. Sem fixar o fuso do
// Node também, a esteira (em UTC) vê outra data perto da meia-noite e o teste do fechamento falha.
process.env.TZ = 'America/Belem'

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
