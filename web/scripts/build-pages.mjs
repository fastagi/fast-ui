// After `vite build`: writes one finished HTML file per address, plus Markdown, llms.txt, robots.txt and the sitemap.
// SITE_URL is the public address. Without it there is no sitemap and no canonical link.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const at = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url))
const publicSite = Boolean(process.env.SITE_URL)
const server = await createServer({ configFile: at('vite.config.ts'), server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'warn' })
try {
  const { renderPage, textFiles, paths } = await server.ssrLoadModule('/entry-server.tsx')
  const template = readFileSync(at('dist/index.html'), 'utf8')
  const write = (path, text) => {
    mkdirSync(dirname(at(`dist${path}`)), { recursive: true })
    writeFileSync(at(`dist${path}`), text)
  }
  for (const path of paths) write(path === '/' ? '/index.html' : `${path}/index.html`, await renderPage(template, path, publicSite))
  write('/404.html', await renderPage(template, '/404', publicSite))
  const files = Object.entries(textFiles(publicSite))
  for (const [path, text] of files) write(path, await text())
  console.log(`pages: ${paths.length + 1} html, ${files.length} text files${publicSite ? '' : ' (no SITE_URL: sitemap and canonical links left out)'}`)
} finally {
  await server.close()
}
