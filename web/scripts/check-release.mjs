// Check a static build without contacting a production service.
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { gzipSync } from 'node:zlib'

const site = process.env.SITE_URL?.replace(/\/$/, '')
if (!site || new URL(site).origin + new URL(site).pathname.replace(/\/$/, '') !== site || !site.startsWith('https://')) {
  throw Error('Set SITE_URL to the HTTPS origin used for this build')
}
const dist = fileURLToPath(new URL('../dist', import.meta.url))
const read = path => readFileSync(resolve(dist, path), 'utf8')
const check = (condition, message) => { if (!condition) throw Error(message) }
const sitemap = read('sitemap.xml')
const routes = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url)
check(routes.includes(site + '/') && new Set(routes).size === routes.length, 'Invalid sitemap')
check(read('robots.txt').includes('Sitemap: ' + site + '/sitemap.xml'), 'Invalid sitemap location')
for (const url of routes) {
  check(url.startsWith(site + '/'), 'Unexpected origin ' + url)
  const path = url.slice(site.length + 1)
  const page = read(path ? path + '/index.html' : 'index.html')
  check(page.includes('rel="canonical" href="' + url + '"'), 'Wrong canonical ' + url)
  check(!page.includes('localhost:5180/r/'), 'Development install command in ' + url)
  if (page.includes('type="text/markdown"')) read(path + '.md')
}
for (const file of readdirSync(resolve(dist, 'r')).filter((name) => name.endsWith('.json'))) {
  const item = JSON.parse(read('r/' + file))
  if (file === 'registry.json') check(item.homepage === site, 'Registry points at another site')
  for (const dep of item.registryDependencies ?? []) {
    check(dep.startsWith(site + '/r/'), 'Unexpected dependency ' + dep)
    read(dep.slice(site.length + 1))
  }
}
for (const path of ['llms.txt', 'llms-full.txt']) check(!read(path).includes('localhost:5180/r/'), 'Local URL in ' + path)
const html = read('kit/frost-cloud/index.html')
const imports = new Set([...html.matchAll(/(?:href|src)="(?:[^"]*\/)?(assets\/[^"]+\.js)"/g)].map(([, path]) => path))
check(imports.size && ![...imports].some((path) => path.includes('region-dach')), 'Unexpected map preload')
const bytes = [...imports].reduce((sum, path) => sum + gzipSync(read(path)).length, 0)
console.log(routes.length + ' canonical pages. FrostCloud HTML references ' + imports.size + ' JS files, ' + bytes + ' bytes gzip in total (excluding dynamic requests).')
