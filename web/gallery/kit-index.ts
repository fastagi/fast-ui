import { use } from 'react'
import list from 'virtual:kit'
import type { KitDoc } from './kit'

const found = import.meta.glob<{ default: KitDoc }>('./kit/*.tsx')
const sources = import.meta.glob<string>('../components/kit/*.tsx', { query: '?raw', import: 'default' })

/** Names and summaries only. The components are half of this site's code, so each one loads when it is shown. */
export const kit = list
export type KitInfo = (typeof kit)[number]

const ready = new Map<string, KitDoc>()
const loading = new Map<string, Promise<KitDoc>>()
export function loadKit(slug: string) {
  let promise = loading.get(slug)
  if (!promise) {
    promise = found[`./kit/${slug}.tsx`]().then((module) => {
      ready.set(slug, module.default)
      return module.default
    })
    loading.set(slug, promise)
  }
  return promise
}
/** Suspends until the component has loaded. */
export const useKit = (slug: string) => ready.get(slug) ?? use(loadKit(slug))

export const kitSource = (slug: string) => sources[`../components/kit/${slug}-clean.tsx`]()
