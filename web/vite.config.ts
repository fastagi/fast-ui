import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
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

/** The names and summaries from gallery/kit, without the components themselves. */
const kitList: Plugin = {
  name: 'fastui-kit-list',
  configureServer(server) {
    const refresh = (path: string) => {
      if (!/\/gallery\/kit\/[^/]+\.tsx$/.test(path)) return
      const index = server.moduleGraph.getModuleById('\0virtual:kit')
      if (index) {
        server.moduleGraph.invalidateModule(index)
        server.ws.send({ type: 'full-reload' })
      }
    }
    server.watcher.on('add', refresh).on('unlink', refresh)
  },
  resolveId: (id) => (id === 'virtual:kit' ? '\0virtual:kit' : undefined),
  load(id) {
    if (id !== '\0virtual:kit') return
    const folder = fileURLToPath(new URL('./gallery/kit/', import.meta.url))
    const list = readdirSync(folder).sort().map((file) => {
      // Sample data above the definition can hold the same field names.
      const text = readFileSync(folder + file, 'utf8').split('defineKit({').at(-1)!
      const doc = Object.fromEntries(['slug', 'name', 'title', 'summary'].map((field) => [field, text.match(new RegExp(`^  ${field}: '(.*)',$`, 'm'))?.[1]]))
      if (Object.values(doc).includes(undefined) || `${doc.slug}.tsx` !== file) throw new Error(`gallery/kit/${file} needs slug, name, title and summary, each on its own line`)
      this.addWatchFile(folder + file)
      return doc
    })
    return `export default ${JSON.stringify(list)}`
  },
}

/** Serves llms.txt and the Markdown pages in development. The build writes them as files. */
const textPages: Plugin = {
  name: 'fastui-text-pages',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use(async (request, response, next) => {
      const path = (request.url ?? '').split('?')[0]
      if (!/^\/(llms(-full)?|robots)\.txt$|^\/[\w/-]+\.md$/.test(path)) return next()
      try {
        const { textFiles } = await server.ssrLoadModule('/entry-server.tsx')
        const text = textFiles(false)[path]
        if (!text) return next()
        response.setHeader('Content-Type', 'text/plain; charset=utf-8')
        response.end(await text())
      } catch (error) {
        next(error)
      }
    })
  },
}

export default defineConfig({
  root: fileURLToPath(new URL('./gallery', import.meta.url)),
  base: process.env.SITE_URL ? new URL(process.env.SITE_URL).pathname.replace(/\/?$/, '/') : '/',
  plugins: [react(), tailwindcss(), registry, kitList, textPages],
  resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)).replace(/\/$/, '') } },
  server: { port: 5180, strictPort: true, fs: { allow: ['..'] } },
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    // Coalesce shared icon modules without pulling every lazy example into the shell.
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'example-code', test: /[/\\]extensions[/\\].+\.tsx\?raw/, priority: 12, includeDependenciesRecursively: false },
            { name: 'extension-previews', test: /[/\\]extensions[/\\].+\.tsx$/, priority: 10, includeDependenciesRecursively: false },
            { name: 'extension-catalog', test: /[/\\]extensions\.json$/, includeDependenciesRecursively: false },
            { name: 'shared-icons', test: /[/\\]lucide-react[/\\]/, minShareCount: 2, includeDependenciesRecursively: false }],
        },
      },
    },
  },
  test: {
    root: fileURLToPath(new URL('.', import.meta.url)),
    environment: 'jsdom',
    pool: 'threads',
    setupFiles: './tests/setup.ts',
    include: ['tests/**/*.test.tsx'],
  },
})
