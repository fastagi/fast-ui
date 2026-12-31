import type { Locale } from './locale'
import type { ReactNode } from 'react'

export type ModuleId = 'brief' | 'run' | 'decision' | 'review' | 'ship' | 'chat' | 'fleet' | 'base' | 'glass' | 'records' | 'selection' | 'arrangement' | 'layers' | 'visuals' | 'conversation' | 'interaction' | 'motion-signals' | 'motion-gestures' | 'motion-navigation' | 'motion-icons'

export type Control =
  | { type: 'text'; label: string; default: string }
  | { type: 'boolean'; label: string; default: boolean }
  | { type: 'number'; label: string; default: number; min: number; max: number; step?: number }
  | { type: 'select'; label: string; default: string; options: readonly { value: string; label: string }[] }

export type Controls = Record<string, Control>
export type Values<C extends Controls> = {
  [K in keyof C]: C[K] extends { type: 'boolean' }
    ? boolean
    : C[K] extends { type: 'number' }
      ? number
      : C[K] extends { type: 'select'; options: readonly { value: infer V }[] }
        ? V
        : string
}

export interface PropRow { name: string; type: string; default?: string; description: string }

export interface ComponentDoc<C extends Controls = Controls> {
  /** kebab-case page address. Must match an entry in catalog.ts. */
  slug: string
  /** File name in components/fastui without .tsx. This is what Copy and install ship. */
  source: string
  /** One sentence: what it answers for the person using the product. */
  summary: string
  /** Parameters people can change on the page. Every one must change both the preview and the copied code. */
  controls: C
  /** Controls that initialize a new scenario. An empty list means all changes are live. */
  restartOn?: readonly (keyof C & string)[]
  /** Live preview. Must be fully interactive and use local sample data only. */
  render: (values: Values<C>, locale?: Locale, update?: (patch: Partial<Values<C>>) => void) => ReactNode
  /** Complete, pasteable example including imports, matching the current values. */
  code: (values: Values<C>, locale?: Locale) => string
  /** Still preview for the library grid, about 280px wide. Leave out when gallery/live.tsx has a moving one. */
  thumb?: (locale?: Locale) => ReactNode
  examples?: { title: string; note?: string; render: () => ReactNode; code: string }[]
  api: { component: string; props: PropRow[] }[]
  whenToUse: string[]
  whenNot: string[]
  keyboard?: { keys: string; action: string }[]
  /** Literal rules for a coding agent: state mapping, data shape, common misuse. */
  forAgents: string[]
}

export function defineDoc<const C extends Controls>(doc: ComponentDoc<C>): ComponentDoc {
  return doc as unknown as ComponentDoc
}

/** Use an expression for JSX syntax, entities or whitespace a parser would collapse. */
export function jsxText(value: string) {
  return value && value === value.trim() && !/[<>{}&\r\n]/.test(value) ? value : `{${JSON.stringify(value)}}`
}

/** Serialises props for copied code. Values equal to their default are left out. */
export function attrs(values: Record<string, unknown>, defaults: Record<string, unknown> = {}, indent = 2): string {
  const list = Object.entries(values)
    .filter(([key, value]) => value !== undefined && value !== '' && value !== defaults[key])
    .map(([key, value]) => {
      if (value === true) return key
      if (typeof value === 'string' && !/["&<>\r\n\\{}]/.test(value)) return `${key}="${value}"`
      return `${key}={${JSON.stringify(value)}}`
    })
  if (!list.length) return ''
  const inline = ` ${list.join(' ')}`
  if (inline.length < 60) return inline
  const pad = ' '.repeat(indent + 2)
  return `\n${list.map((line) => pad + line).join('\n')}\n${' '.repeat(indent)}`
}
