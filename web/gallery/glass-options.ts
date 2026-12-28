import type { Locale } from './locale'
import type { GlassBackdropTone } from '@/components/fastui/glass'

export const glassOptions = [
  ['blue', '深海', 'Ocean'],
  ['jade', '翡翠', 'Jade'],
  ['dusk', '晚霞', 'Dusk'],
  ['plain', '素底', 'Plain'],
  ['solid', '实底回退', 'Opaque'],
] as const satisfies readonly [GlassBackdropTone, string, string][]

export const backdropControl = {
  type: 'select', label: '示例背景', default: 'blue',
  options: glassOptions.map(([value, label, en]) => ({ value, label, en })),
} as const

/** The exported file and the actual preview share an optional typed tone prop. */
export function glassCode(code: string, tone: GlassBackdropTone, locale?: Locale) {
  return code.replace("tone = 'blue'", `tone = '${tone}'`).replace('en = false', `en = ${locale === 'en'}`)
}
