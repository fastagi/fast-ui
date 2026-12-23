import type { ReactNode } from 'react'

/** An MIT component from another project, shipped unchanged from components/kit. */
export interface KitDoc {
  /** Address on this site, for example button. The file is <slug>-clean.tsx. */
  slug: string
  name: string
  title: string
  summary: string
  /** Live and fully interactive, with local sample data. */
  render: () => ReactNode
  /** Complete, pasteable example including imports. */
  code: string
}

export const defineKit = (doc: KitDoc) => doc
