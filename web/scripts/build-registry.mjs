// Writes shadcn registry items to gallery/public/r from the component source. Never edit the output.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'

const at = (p) => new URL(p, import.meta.url)
const site = (process.env.SITE_URL ?? 'http://localhost:5180').replace(/\/$/, '')
const base = `${site}/r`
const pkg = JSON.parse(readFileSync(at('../package.json'), 'utf8'))
const out = at('../gallery/public/r/')
// Primitives and agent components, then whole pages built from them.
const dirs = ['fastui', 'blocks']
// The summaries people read on the site, by install name.
const summaries = new Map()
for (const [folder, suffix, key] of [['docs', '', 'source'], ['kit', '-clean', 'slug']]) {
  for (const file of readdirSync(at(`../gallery/${folder}/`))) {
    const text = readFileSync(at(`../gallery/${folder}/${file}`), 'utf8').split('defineKit({').at(-1)
    const read = (field) => text.match(new RegExp(`^  ${field}: '(.*)',$`, 'm'))?.[1]
    const slug = read(key)
    const name = slug + (folder === 'kit' && existsSync(at(`../components/kit/${slug}-kit.tsx`)) ? '-kit' : suffix)
    if (!read('summary') || !read(key)) throw new Error(`gallery/${folder}/${file} needs a one-line ${key} and summary`)
    summaries.set(name, summaries.has(name) ? `${summaries.get(name)} ${read('summary')}` : read('summary'))
  }
}
for (const group of JSON.parse(readFileSync(at('../gallery/extensions.json'), 'utf8'))) {
  summaries.set(group.id, group.title + ' · ' + group.items.map(item => item.name).join(', '))
}
const index = []
const output = new Map()
const item = (name, given) => {
  const rest = { description: summaries.get(name), ...given }
  index.push({ name, ...rest, files: rest.files.map(({ content: _, ...file }) => file) })
  output.set(
    `${name}.json`,
    JSON.stringify({ $schema: 'https://ui.shadcn.com/schema/registry-item.json', name, ...rest }, null, 2),
  )
}

item('fastui-theme', {
  type: 'registry:item',
  title: 'FastUI theme',
  files: [
    { path: 'styles/fastui.css', type: 'registry:file', target: 'styles/fastui.css', content: readFileSync(at('../styles/fastui.css'), 'utf8') },
  ],
  docs: 'Import styles/fastui.css once in your root layout. Set data-fu-theme on <html> to pick a theme.',
})

const folderOf = new Map(
  dirs.flatMap((folder) => readdirSync(at(`../components/${folder}/`)).filter((f) => f.endsWith('.tsx')).map((f) => [f.slice(0, -4), folder])),
)
const shipped = /^@\/components\/(fastui|blocks)\/([\w-]+)$/
for (const [name, folder] of folderOf) {
  const path = `components/${folder}/${name}.tsx`
  const content = readFileSync(at(`../${path}`), 'utf8')
  const imports = [...content.matchAll(/^(?:import|export|\})[^'"\n]*from\s+['"]([^'"]+)['"]/gm)].map((m) => m[1])
  const local = imports.map((i) => i.match(shipped)).filter((m) => m && folderOf.get(m[2]) === m[1]).map((m) => m[2])
  const external = imports
    .filter((i) => !i.startsWith('@/') && !i.startsWith('.'))
    .map((i) => i.split('/').slice(0, i.startsWith('@') ? 2 : 1).join('/'))
    .filter((i) => i !== 'react' && i !== 'react-dom')
  const unknown = [
    ...imports.filter((i) => (i.startsWith('.') || i.startsWith('@/')) && i !== '@/lib/utils' && !local.includes(i.match(shipped)?.[2])),
    ...external.filter((d) => !pkg.dependencies[d]),
  ]
  if (unknown.length) throw new Error(`${name}.tsx has imports the registry cannot ship: ${unknown.join(', ')}`)
  const type = folder === 'blocks' ? 'registry:block' : 'registry:component'
  item(name, {
    type,
    // shadcn projects already have lucide-react and lib/utils. Listing them would upgrade the icons and overwrite utils.
    dependencies: [...new Set(external)].filter((d) => d !== 'lucide-react').map((d) => `${d}@${pkg.dependencies[d]}`),
    registryDependencies: [`${base}/fastui-theme.json`, ...[...new Set(local)].map((l) => `${base}/${l}.json`)],
    files: [
      { path, type: 'registry:component', target: path, content },
      ...(name === 'glass' ? [
        { path: 'styles/glass.css', type: 'registry:file', target: 'styles/glass.css', content: readFileSync(at('../styles/glass.css'), 'utf8') },
        { path: 'gallery/public/licenses/liquid-glass.txt', type: 'registry:file', target: 'styles/licenses/liquid-glass.txt', content: readFileSync(at('../gallery/public/licenses/liquid-glass.txt'), 'utf8') },
      ] : []),
    ],
  })
}
// MIT components from another project, shipped unchanged. The license travels with every file.
const kit = readdirSync(at('../components/kit/')).filter((f) => f.endsWith('.tsx'))
const license = { path: 'components/kit/LICENSE', type: 'registry:file', target: 'components/kit/LICENSE', content: readFileSync(at('../components/kit/LICENSE'), 'utf8') }
for (const file of kit) {
  const path = `components/kit/${file}`
  item(file.slice(0, -4), {
    type: 'registry:component',
    files: [{ path, type: 'registry:component', target: path, content: readFileSync(at(`../${path}`), 'utf8') }, license],
  })
}
// The catalog that shadcn's own search and MCP server read.
output.set('registry.json', JSON.stringify({ $schema: 'https://ui.shadcn.com/schema/registry.json', name: 'fastui', homepage: site, items: index }, null, 2))
// Vite HMR and a production build may regenerate the directory at the same time.
// Validate every item first, replace files atomically, and publish the index last.
mkdirSync(out, { recursive: true })
const stage = mkdtempSync(at('../gallery/.registry-'), { encoding: 'utf8' })
try {
  for (const [file, contents] of output) {
    const target = new URL(file, out)
    if (existsSync(target) && readFileSync(target, 'utf8') === contents) continue
    const temporary = stage + '/' + file
    writeFileSync(temporary, contents)
    renameSync(temporary, target)
  }
  for (const file of readdirSync(out)) {
    if (/^[\w-]+\.json$/.test(file) && !output.has(file)) rmSync(new URL(file, out), { force: true })
  }
} finally {
  rmSync(stage, { recursive: true, force: true })
}
console.log(`registry: ${index.length} items including theme`)
