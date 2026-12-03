import { defineConfig, devices } from '@playwright/test'

/**
 * Sem E2E_BASE_URL: testa o build local (dist/) servido pelo `vite preview`.
 * Com E2E_BASE_URL: testa uma versão já publicada (smoke pós-deploy e
 * monitoramento), sem subir servidor.
 */
const externalBaseURL = process.env.E2E_BASE_URL
const isCI = Boolean(process.env.CI)

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['github'], ['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: externalBaseURL ?? 'http://localhost:4173/',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  ...(externalBaseURL
    ? {}
    : {
        webServer: {
          command: 'npm run preview -- --port 4173 --strictPort',
          url: 'http://localhost:4173/',
          reuseExistingServer: !isCI,
        },
      }),
})
