import { cleanup, render } from '@testing-library/react'
import { existsSync, readdirSync } from 'node:fs'
import { afterEach, expect, it, vi } from 'vitest'
import { groupedKit } from '../gallery/kit-groups'
import { loadKit, kit, kitItem, kitSource } from '../gallery/kit-index'

afterEach(() => { cleanup(); vi.restoreAllMocks() })

it('has one page for every kit component', () => {
  const files = readdirSync('components/kit').filter((f) => f.endsWith('.tsx')).map((f) => f.replace(/-(clean|kit)\.tsx$/, ''))
  expect(kit.map((o) => o.slug).sort()).toEqual(files.sort())
  expect(groupedKit.map((o) => o.slug).sort()).toEqual(files.sort())
  expect(existsSync('components/kit/LICENSE')).toBe(true)
})

it.each(kit.map((o) => o.slug))('%s renders without errors', async (slug) => {
  const doc = await loadKit(slug)
  expect(doc.code).toContain('@/components/kit/' + kitItem(slug))
  expect(await kitSource(slug)).toContain('export ')
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  const { container } = render(<>{doc.render()}</>)
  expect(container.childElementCount).toBeGreaterThan(0)
  if (doc.thumb) {
    const preview = render(<>{doc.thumb()}</>)
    expect(preview.container.childElementCount).toBeGreaterThan(0)
  }
  expect(error).not.toHaveBeenCalled()
})
