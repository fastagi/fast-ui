import { lazy, Suspense, type ComponentType } from 'react'
import { defineDoc } from './doc'
import groups from './extensions.json'

// Use the same example for rendering, export and the installable Markdown.
type ExampleView = ComponentType<{ en?: boolean }>
const loaders = import.meta.glob<ExampleView>('./extensions/*.tsx', { import: 'Example' })
// Static pages render synchronously. In the browser the inert grid mounts only near the viewport.
const built = import.meta.env.SSR
  ? new Map(await Promise.all(Object.entries(loaders).map(async ([file, load]) => [file, await load()] as const)))
  : undefined
const source = import.meta.glob<string>('./extensions/*.tsx', { eager: true, query: '?raw', import: 'default' })

export const extensionDocs = groups.flatMap((group) =>
  group.items.map((item) => {
    const file = './extensions/' + item.slug + '.tsx'
    const Example = built?.get(file) ?? lazy(async () => ({ default: await loaders[file]() }))
    const preview = (en: boolean) => (
      <Suspense fallback={<span className="fu-placeholder" aria-busy />}>
        <Example en={en} />
      </Suspense>
    )
    return defineDoc({
      slug: item.slug,
      source: group.id,
      summary: item.summary,
      controls: {},
      thumb: (locale) => preview(locale === 'en'),
      render: (_, locale) => preview(locale === 'en'),
      code: (_, locale) => (locale === 'en' ? source[file].replace('en = false', 'en = true') : source[file]),
      api: [{ component: item.name, props: item.props }],
      whenToUse: [item.summary],
      whenNot: [item.note],
      forAgents: [item.note],
    })
  }),
)
