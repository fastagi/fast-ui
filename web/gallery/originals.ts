import type { ReactNode } from 'react'

/** A free affectUI component, shipped unchanged from components/affectui. */
export interface OriginalDoc {
  /** affectUI's own address, for example button. The file is <slug>-clean.tsx. */
  slug: string
  name: string
  title: string
  summary: string
  /** Live and fully interactive, with local sample data. */
  render: () => ReactNode
  /** Complete, pasteable example including imports. */
  code: string
}

export const defineOriginal = (doc: OriginalDoc) => doc
