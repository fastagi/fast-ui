import type { OriginalDoc } from './originals'

const found = import.meta.glob<{ default: OriginalDoc }>('./originals/*.tsx', { eager: true })
const sources = import.meta.glob<string>('../components/affectui/*.tsx', { eager: true, query: '?raw', import: 'default' })

export const originals = Object.values(found).map((m) => m.default)
export const originalSource = (slug: string) => sources[`../components/affectui/${slug}-clean.tsx`] ?? ''
