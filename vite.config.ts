import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/ — https://vitest.dev/config/
export default defineConfig({
  // Caminhos relativos: o mesmo build funciona no GitHub Pages (/rende-mais/)
  // e na raiz de um container nginx.
  base: './',
  plugins: [react()],
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/main.tsx', 'src/**/types.ts'],
      reporter: ['text', 'json-summary', 'html', 'lcov'],
      // Critério de qualidade: abaixo destes percentuais o pipeline falha.
      thresholds: {
        lines: 90,
        statements: 90,
        functions: 90,
        branches: 85,
      },
    },
  },
})
