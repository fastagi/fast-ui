// Run after the production build. Check the files an agent or installer actually receives.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve, sep } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = (file) => readFileSync(resolve(root, file), 'utf8')
const registry = JSON.parse(read('dist/r/registry.json'))
const index = new Map(registry.items.map((row) => [row.name, row]))
const errors = []
const check = (pass, scope, condition) => { if (!pass) errors.push(`${scope} — ${condition}`) }
check(index.size === registry.items.length, 'registry', 'duplicate names')
const packages = JSON.parse(read('package.json')).dependencies
const graph = new Map()
const nameOf = (url) => new URL(url, 'http://localhost').pathname.split('/').at(-1).replace(/\.json$/, '')
for (const [name, entry] of index) {
  const item = JSON.parse(read(`dist/r/${name}.json`))
  check(item.name === name && item.type === entry.type, name, 'index metadata mismatch')
  const files = item.files ?? []
  check(files.length > 0, name, 'no files')
  for (const file of files) {
    const path = resolve(root, file.path)
    check(path.startsWith(root) && existsSync(path) && read(file.path) === file.content, name, `source mismatch: ${file.path}`)
    check(file.target && !file.target.split('/').includes('..') && !file.target.startsWith(sep), name, 'invalid target')
  }
  for (const dep of item.dependencies ?? []) {
    const pkg = dep.slice(0, dep.lastIndexOf('@'))
    check(packages[pkg] && dep === pkg + '@' + packages[pkg], name, `unmatched dependency ${dep}`)
  }
  if (files.some((f) => f.path.startsWith('components/kit/'))) {
    check(files.some((f) => f.path === 'components/kit/LICENSE'), name, 'Kit license missing')
  }
  graph.set(name, { files, needs: (item.registryDependencies ?? []).map(nameOf) })
}
function closure(name, seen = new Set()) {
  if (seen.has(name)) return []
  seen.add(name)
  const item = graph.get(name)
  if (!item) {
    errors.push('missing registry dependency ' + name)
    return []
  }
  return [...item.files, ...item.needs.flatMap((id) => closure(id, seen))]
}
for (const [name, item] of graph) {
  const targets = new Set(closure(name).map((f) => f.target))
  for (const f of item.files.filter((file) => file.path.endsWith('.tsx'))) {
    for (const [, path] of f.content.matchAll(/(?:from\s+|import\s+)['"]@\/((?:components|styles)\/[^'"]+)['"]/g)) {
      check(targets.has(path) || targets.has(path + '.tsx'), name, `unshipped import ${path}`)
    }
  }
  check(name === 'glass' || !targets.has('styles/glass.css'), name, 'unexpected glass styles')
}
const glass = closure('glass').map((file) => file.target)
check(glass.includes('styles/glass.css') && glass.includes('styles/licenses/liquid-glass.txt'), 'glass', 'style or notice missing')
const motion = read('dist/motion/index.html')
const examples = JSON.parse(read('gallery/extensions.json')).filter(group => group.id === 'interaction' || group.id.startsWith('motion-')).flatMap(group => group.items)
const guide = read('dist/motion.md')
check(!motion.includes('<!--$!-->'), 'motion', 'incomplete static render')
for (const { slug } of examples) {
  check(motion.includes(`data-demo="${slug}"`) && guide.includes('/components/' + slug + '.md'), slug, 'missing interactive preview or guide')
}
const rows = []
for (const [section, dir] of [['components', 'docs'], ['components', 'extensions'], ['kit', 'kit'], ['screens', 'screens']]) {
  const slugs = readdirSync(resolve(root, 'gallery', dir)).filter((file) => file.endsWith('.tsx')).map((file) => file.slice(0,-4))
  for (const slug of slugs) {
    const route = '/' + section + '/' + slug
    const html = read('dist' + route + '/index.html')
    check(html.includes('<main') && !html.includes('<!--$!-->'), route, 'incomplete static render')
    check(html.includes('aria-label="截图给 AI"'), route, 'no preview capture control')
    let install
    if (section !== 'screens') {
      const md = read('dist' + route + '.md')
      if (section === 'kit') {
        const doc = read('gallery/kit/' + slug + '.tsx')
        const raw = doc.includes(`from '../examples/${slug}.tsx?raw'`)
        if (raw) {
          check(doc.includes(`from '../examples/${slug}'`), route, 'source and live preview use different modules')
          check(md.includes(read('gallery/examples/' + slug + '.tsx').trim()), route, 'published example differs from preview module')
        } else {
          const preview = doc.match(/^  render: \(\) => (.+),$/m)?.[1]
          check(!!preview && md.includes(preview), route, 'published illustration differs from preview')
        }
      }
      const command = md.match(/shadcn@latest add ([^\n]+)/)?.[1]
      const urls = command?.trim().split(/\s+/) ?? []
      install = urls[0]
      check(!!install && urls.every((url) => /\/r\/[\w-]+\.json$/.test(url) && graph.has(nameOf(url))), route, 'invalid install URL')
      const targets = new Set(urls.flatMap((url) => closure(nameOf(url))).map((file) => file.target))
      for (const url of urls) check(html.includes(url), route, 'manual and static install references differ')
      const imports = Array.from(md.matchAll(/from ['"]@\/components\/((?:kit|fastui)\/[\w-]+)['"]/g), (match) => 'components/' + match[1] + '.tsx')
      check(imports.length > 0, route, 'no example import')
      for (const path of new Set(imports)) check(targets.has(path), route, 'example requires ' + path + ' outside install dependency graph')
      check(!md.includes('localhost:5180') || !process.env.SITE_URL || process.env.SITE_URL.includes('localhost'), route, 'localhost in public document')
    }
    rows.push({ route, item: install && nameOf(install), type: section === 'components' && slug.startsWith('glass-') ? 'glass' : section })
  }
}
const counts = Object.fromEntries(['components','kit','glass','screens'].map((type) => [type, rows.filter((row) => row.type === type).length]))
if (process.argv.includes('--json')) console.log(JSON.stringify({ counts, rows, errors }, null, 2))
else {
  console.log(`${rows.length} routes, ${index.size} registry items, ${errors.length} issues`, counts)
  for (const problem of errors) console.error(problem)
}
if (errors.length) process.exitCode = 1
