import { mount } from './mount'
import type { Locale } from './locale'
import type { ComponentDoc, Controls, Values } from './doc'

/** Where this site is served from. In the browser that is simply the current address; the build passes SITE_URL. */
export const origin = () => (typeof location === 'undefined' ? (process.env.SITE_URL ?? 'http://localhost:5180').replace(/\/$/, '') : location.origin + mount)

export const managers = ['pnpm', 'npm', 'yarn', 'bun'] as const
export type Manager = (typeof managers)[number]
const runners: Record<Manager, string> = { pnpm: 'pnpm dlx', npm: 'npx', yarn: 'yarn dlx', bun: 'bunx --bun' }

const adders: Record<Manager, string> = { pnpm: 'pnpm add', npm: 'npm install', yarn: 'yarn add', bun: 'bun add' }
export const addCommand = (packages: string[], manager: Manager = 'pnpm') => `${adders[manager]} ${packages.join(' ')}`

/** Install the example's direct imports without bloating the underlying component registry. */
export function exampleItems(item: string, ...examples: string[]) {
  const names = new Set([item])
  for (const code of examples) {
    for (const [, name] of code.matchAll(/^import\s+[^'"]+?from\s+['"]@\/components\/(?:fastui|kit|blocks)\/([\w-]+)['"]/gm)) names.add(name)
  }
  return [...names]
}

export function installCommand(item: string | readonly string[], manager: Manager = 'pnpm') {
  const names = typeof item === 'string' ? [item] : item
  const urls = names.map((name) => `${origin()}/r/${name}.json`)
  return `${runners[manager]} shadcn@latest add ${urls.join(' ')}`
}

export const defaultsOf = (controls: Controls) => Object.fromEntries(Object.entries(controls).map(([k, c]) => [k, c.default])) as Values<Controls>
export const exampleOf = (doc: ComponentDoc, locale?: Locale) => doc.code(defaultsOf(doc.controls), locale)

export const docItems = (doc: ComponentDoc) =>
  exampleItems(doc.source, exampleOf(doc), ...(doc.examples ?? []).map((e) => e.code))
