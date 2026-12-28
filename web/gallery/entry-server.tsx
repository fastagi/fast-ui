import { publicPath } from './mount'
import { preloadScreen } from './screens'
import { renderToString } from 'react-dom/server'
import { App } from './app'
import { loadKit } from './kit-index'
import { groupedKit } from './kit-groups'
import { llms, llmsFull, pageAt, pages, structuredData, titleOf } from './pages'
import { setServerPath } from './router'
import { origin } from './site'

const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

/** Fills the built index.html for one address. */
export async function renderPage(template: string, path: string, publicSite: boolean) {
  if (!template.includes('<div id="root"></div>')) throw new Error('index.html is already filled in. Run vite build first.')
  // Rendering is synchronous, so what the page shows has to be loaded first.
  if (path === '/kit') await Promise.all(groupedKit.slice(0, 6).map((doc) => loadKit(doc.slug)))
  else if (path.startsWith('/kit/')) await loadKit(path.slice('/kit/'.length))
  if (path.startsWith('/screens/')) await preloadScreen(path.split('/')[2])
  setServerPath(path)
  const page = pageAt(path)
  const title = escape(titleOf(page))
  const description = escape(page?.description ?? '')
  const url = origin() + path
  const head = [
    `<title>${title}</title>`,
    page ? `<meta name="description" content="${description}" />` : '<meta name="robots" content="noindex" />',
    page && `<meta property="og:type" content="website" />\n    <meta property="og:site_name" content="FastUI" />\n    <meta property="og:locale" content="zh_CN" />\n    <meta property="og:title" content="${title}" />\n    <meta property="og:description" content="${description}" />\n    <meta name="twitter:card" content="summary" />`,
    // A canonical address on localhost would be wrong everywhere else.
    page && publicSite && `<link rel="canonical" href="${url}" />\n    <meta property="og:url" content="${url}" />`,
    page?.markdown && `<link rel="alternate" type="text/markdown" href="${publicPath(path)}.md" />`,
    page && `<script type="application/ld+json">${JSON.stringify(structuredData(page)).replaceAll('<', '\\u003c')}</script>`,
  ].filter(Boolean).join('\n    ')
  return template.replace(/<title>.*?<\/title>/, () => head).replace('<div id="root"></div>', () => `<div id="root">${renderToString(<App />)}</div>`)
}

/** Plain files next to the pages, by address. */
export function textFiles(publicSite: boolean): Record<string, () => string | Promise<string>> {
  return {
    '/llms.txt': llms,
    '/llms-full.txt': llmsFull,
    '/robots.txt': () => `User-agent: *\nAllow: /\n${publicSite ? `\nSitemap: ${origin()}/sitemap.xml\n` : ''}`,
    ...(publicSite && { '/sitemap.xml': () => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((page) => `  <url><loc>${origin()}${page.path}</loc></url>`).join('\n')}\n</urlset>\n` }),
    ...Object.fromEntries(pages.flatMap((page) => (page.markdown ? [[`${page.path}.md`, page.markdown]] : []))),
  }
}

export const paths = pages.map((page) => page.path)
