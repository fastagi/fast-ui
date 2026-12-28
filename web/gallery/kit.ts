import type { ReactNode } from 'react'

/** An MIT component from another project, shipped unchanged from components/kit. */
export interface KitDoc {
  /** Address on this site, for example button. kitItem resolves the corresponding install name. */
  slug: string
  name: string
  title: string
  summary: string
  /** Live and fully interactive, with local sample data. */
  render: (en?: boolean) => ReactNode
  /** Optional focused example for the library grid. */
  thumb?: (en?: boolean, playing?: boolean) => ReactNode
  /** Complete, pasteable example including imports. */
  code: string
}

export const defineKit = (doc: KitDoc) => doc

/** The standalone example has no dependency on the gallery language store. */
export function kitCode(doc: KitDoc, en = false) {
  return en ? doc.code.replace('{ en = false }: { en?: boolean }', '{ en = true }: { en?: boolean }') : doc.code
}
