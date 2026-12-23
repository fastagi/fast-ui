import { cleanup, render } from '@testing-library/react'
import { existsSync, readdirSync } from 'node:fs'
import { afterEach, expect, it, vi } from 'vitest'
import { loadKit, kit } from '../gallery/kit-index'

// jsdom has neither of these.
Element.prototype.scrollTo ??= () => {}
globalThis.IntersectionObserver ??= class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof IntersectionObserver

afterEach(() => { cleanup(); vi.restoreAllMocks() })

it('has one page for every kit component', () => {
  const files = readdirSync('components/kit').filter((f) => f.endsWith('-clean.tsx')).map((f) => f.slice(0, -10))
  expect(kit.map((o) => o.slug).sort()).toEqual(files.sort())
  expect(existsSync('components/kit/LICENSE')).toBe(true)
})

it.each(kit.map((o) => o.slug))('%s renders without errors', async (slug) => {
  const doc = await loadKit(slug)
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  const { container } = render(<>{doc.render()}</>)
  expect(container.childElementCount).toBeGreaterThan(0)
  expect(error).not.toHaveBeenCalled()
})
