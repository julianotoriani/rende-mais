import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

const DEFAULT_BCB_API_URL = 'https://api.bcb.gov.br/dados/serie'

function packageVersion(): string {
  const pkg: unknown = JSON.parse(readFileSync('./package.json', 'utf8'))
  if (
    typeof pkg === 'object' &&
    pkg !== null &&
    'version' in pkg &&
    typeof pkg.version === 'string'
  ) {
    return pkg.version
  }
  throw new Error('package.json sem "version"')
}

const version = packageVersion()

/** Commit do build: o SHA do GitHub Actions, o do git local, ou "local". */
function commitSha(): string {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA.slice(0, 7)
  try {
    return execSync('git rev-parse --short=7 HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim()
  } catch {
    return 'local'
  }
}

/**
 * Content-Security-Policy do build de produção: o navegador só executa
 * scripts e estilos servidos pelo próprio site e só conversa com a API do
 * Banco Central. Uma injeção de script (XSS) não consegue carregar código nem
 * enviar dados para fora. Fica fora do modo dev, que usa estilos inline.
 */
function contentSecurityPolicy(): Plugin {
  const apiOrigin = new URL(process.env.VITE_BCB_API_URL || DEFAULT_BCB_API_URL).origin
  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self' data:",
    `connect-src 'self' ${apiOrigin}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ')
  return {
    name: 'rende-mais:csp',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
        injectTo: 'head-prepend',
      },
      {
        tag: 'meta',
        attrs: { name: 'referrer', content: 'strict-origin-when-cross-origin' },
        injectTo: 'head-prepend',
      },
    ],
  }
}

/**
 * Gera dist/version.json com a versão e o commit do build. O smoke test pós-
 * deploy e o monitoramento leem esse arquivo para saber qual versão está no ar.
 */
function versionManifest(): Plugin {
  return {
    name: 'rende-mais:version-manifest',
    apply: 'build',
    generateBundle() {
      const manifest = {
        name: 'rende-mais',
        version,
        commit: commitSha(),
        builtAt: new Date().toISOString(),
      }
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: `${JSON.stringify(manifest, null, 2)}\n`,
      })
    },
  }
}

// https://vite.dev/config/ — https://vitest.dev/config/
export default defineConfig({
  // Caminhos relativos: o mesmo build funciona no GitHub Pages (/rende-mais/)
  // e na raiz de um container nginx.
  base: './',
  plugins: [react(), contentSecurityPolicy(), versionManifest()],
  define: {
    __APP_VERSION__: JSON.stringify(version),
    __COMMIT_SHA__: JSON.stringify(commitSha()),
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/main.tsx',
        'src/**/types.ts',
        'src/test/**',
        'src/vite-env.d.ts',
      ],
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
