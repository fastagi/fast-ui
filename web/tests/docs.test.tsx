import { render } from '@testing-library/react'
import { createElement } from 'react'
import { expect, test } from 'vitest'
import { docs, entries, sourceOf } from '../gallery/catalog'
import type { Controls } from '../gallery/doc'
import { live } from '../gallery/live'

const defaults = (controls: Controls) => Object.fromEntries(Object.entries(controls).map(([k, c]) => [k, c.default])) as never

test('every doc page has a catalog entry', () => {
  const known = new Set(entries.map((e) => e.slug))
  expect([...docs.keys()].filter((slug) => !known.has(slug))).toEqual([])
})

test('every component has exactly one library preview', () => {
  expect([...docs.values()].filter((doc) => !doc.thumb === !live[doc.slug]).map((doc) => doc.slug)).toEqual([])
})

test.each([...docs.values()].map((doc) => [doc.slug, doc] as const))('%s renders and copies what it shows', async (_, doc) => {
  expect(await sourceOf(doc)).not.toBe('')
  render(<>{doc.render(defaults(doc.controls))}{doc.thumb?.()}{createElement(live[doc.slug] ?? (() => null))}{doc.examples?.map((e) => <div key={e.title}>{e.render()}</div>)}</>)
  const base = doc.code(defaults(doc.controls))
  expect(base).toContain(`@/components/fastui/${doc.source}'`)
  // A parameter that does not reach the copied code would make the copy button lie.
  for (const [key, control] of Object.entries(doc.controls)) {
    const other =
      control.type === 'boolean' ? !control.default
      : control.type === 'number' ? (control.default === control.min ? control.max : control.min)
      : control.type === 'select' ? control.options.find((o) => o.value !== control.default)!.value
      : `${control.default}改`
    const next = { ...(defaults(doc.controls) as object), [key]: other } as never
    expect(doc.code(next), `control "${key}" is missing from the copied code`).not.toBe(base)
    render(<>{doc.render(next)}</>).unmount()
  }
})
