import { descriptions } from './descriptions'
import { translate } from './locale'
import { entries } from './catalog'
import { kitGroups } from './kit-groups'

export const library = [
  ...entries.flatMap((entry) => entry.doc ? [{
    kind: entry.module.motion ? 'motion' as const : entry.module.id === 'glass' ? 'glass' as const : entry.module.extended ? 'extensions' as const : 'agent' as const, item: entry, group: entry.module.title, summary: entry.doc.summary,
    href: `/components/${entry.slug}`,
  }] : []),
  ...kitGroups.flatMap(({ title, items }) => items.map((item) => ({
    kind: 'kit' as const, item, group: title, summary: item.summary, href: `/kit/${item.slug}`,
  }))),
]

export const findComponents = (query: string) => {
  const words = query.trim().toLowerCase()
  return words ? library.filter(({ item, group, summary, href }) =>
    [item.title, item.name, item.slug, group, translate(group), summary, descriptions[href] ?? ''].some((value) => value.toLowerCase().includes(words))) : library
}
