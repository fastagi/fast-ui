import { cleanup, render } from '@testing-library/react'
import { existsSync, readdirSync } from 'node:fs'
import { afterEach, expect, it, vi } from 'vitest'
import { originals } from '../gallery/originals-index'

// jsdom has neither of these.
Element.prototype.scrollTo ??= () => {}
globalThis.IntersectionObserver ??= class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof IntersectionObserver

afterEach(() => { cleanup(); vi.restoreAllMocks() })

it('has one page for every shipped original', () => {
  const files = readdirSync('components/affectui').filter((f) => f.endsWith('-clean.tsx')).map((f) => f.slice(0, -10))
  expect(originals.map((o) => o.slug).sort()).toEqual(files.sort())
  expect(existsSync('components/affectui/LICENSE')).toBe(true)
})

it.each(originals.map((o) => [o.slug, o] as const))('%s renders without errors', (_, doc) => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  const { container } = render(<>{doc.render()}</>)
  expect(container.childElementCount).toBeGreaterThan(0)
  expect(error).not.toHaveBeenCalled()
})
