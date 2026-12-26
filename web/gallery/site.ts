import type { ComponentDoc, Controls, Values } from './doc'

/** Where this site is served from. In the browser that is simply the current address; the build passes SITE_URL. */
export const origin = () => (typeof location === 'undefined' ? (process.env.SITE_URL ?? 'http://localhost:5180').replace(/\/$/, '') : location.origin)

export const managers = ['pnpm', 'npm', 'yarn', 'bun'] as const
export type Manager = (typeof managers)[number]
const runners: Record<Manager, string> = { pnpm: 'pnpm dlx', npm: 'npx', yarn: 'yarn dlx', bun: 'bunx --bun' }

const adders: Record<Manager, string> = { pnpm: 'pnpm add', npm: 'npm install', yarn: 'yarn add', bun: 'bun add' }
export const addCommand = (packages: string[], manager: Manager = 'pnpm') => `${adders[manager]} ${packages.join(' ')}`

export const installCommand = (item: string, manager: Manager = 'pnpm') => `${runners[manager]} shadcn@latest add ${origin()}/r/${item}.json`

export const defaultsOf = (controls: Controls) => Object.fromEntries(Object.entries(controls).map(([k, c]) => [k, c.default])) as Values<Controls>
export const exampleOf = (doc: ComponentDoc) => doc.code(defaultsOf(doc.controls))
