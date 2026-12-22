import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

/** Keeps the install files in step with the source while the dev server runs. */
const registry: Plugin = {
  name: 'fastui-registry',
  apply: 'serve',
  handleHotUpdate({ file, server }) {
    if (!/\/components\/(fastui|blocks)\//.test(file)) return
    try {
      execFileSync('node', [fileURLToPath(new URL('./scripts/build-registry.mjs', import.meta.url))])
    } catch (error) {
      server.config.logger.error(String(error))
    }
  },
}

export default defineConfig({
  root: fileURLToPath(new URL('./gallery', import.meta.url)),
  plugins: [react(), tailwindcss(), registry],
  resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)).replace(/\/$/, '') } },
  server: { port: 5180, strictPort: true, fs: { allow: ['..'] } },
  build: { outDir: '../dist', emptyOutDir: true },
  test: {
    root: fileURLToPath(new URL('.', import.meta.url)),
    environment: 'jsdom',
    pool: 'threads',
    setupFiles: './tests/setup.ts',
    include: ['tests/**/*.test.tsx'],
  },
})
