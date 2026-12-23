import type { ReactNode } from 'react'
import { entries } from '../catalog'
import { Link } from '../router'

const known = new Map(entries.filter((entry) => entry.doc).map((entry) => [entry.name, entry]))
const names = new RegExp(`(?<![\\w./])(${[...known.keys()].sort((a, b) => b.length - a.length).join('|')})(?!\\w)`, 'g')

/** Turns component names inside a sentence into links to their pages. */
export function Mentions({ children, except }: { children: string; except?: string }) {
  const parts: ReactNode[] = children.split(names).map((part, i) => {
    const entry = i % 2 ? known.get(part) : undefined
    return entry && entry.slug !== except ? <Link key={i} href={`/components/${entry.slug}`} title={entry.title} className="text-[var(--fu-ink)] underline decoration-[var(--fu-line)] underline-offset-[3px] transition-colors hover:decoration-current">{part}</Link> : part
  })
  return <>{parts}</>
}
