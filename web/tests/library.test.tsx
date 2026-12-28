import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { entries } from '../gallery/catalog'
import { kit } from '../gallery/kit-index'
import { findComponents, library } from '../gallery/library'
import { Shell } from '../gallery/ui/shell'

it('indexes both libraries without merging components with the same slug', () => {
  const links = library.map((row) => row.href)
  expect(new Set(links).size).toBe(entries.filter((e) => e.doc).length + kit.length)
  expect(findComponents('  Button  ').map((row) => row.href)).toEqual(expect.arrayContaining(['/components/button', '/kit/button']))
  expect(findComponents('时间选择器').some((row) => row.href === '/kit/time-picker')).toBe(true)
  expect(findComponents('no-matching-component-xyz')).toEqual([])
})

it('allows editing and closing the dock without unmounting the gallery', () => {
  const media = window.matchMedia('')
  const spy = vi.spyOn(window, 'matchMedia').mockReturnValue(Object.defineProperty(media, 'matches', { value: true }))
  try {
    render(<Shell><input aria-label="sample" /></Shell>)
    const toggle = screen.getByRole('button', { name: '主题设计器' })
    const panel = screen.getByRole('complementary', { name: '主题设计工具' })
    const input = screen.getByLabelText('sample')
    fireEvent.change(input, { target: { value: 'keep' } })
    fireEvent.click(within(panel).getByRole('button', { name: '翡翠' }))
    expect(document.documentElement.style.getPropertyValue('--fu-primary')).toBe('#078463')
    fireEvent.keyDown(panel, { key: 'Escape' })
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(toggle)
    fireEvent.click(toggle)
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByLabelText('sample')).toBe(input)
    expect(within(panel).getByRole('button', { name: '翡翠' }).getAttribute('aria-pressed')).toBe('true')
  } finally {
    spy.mockRestore()
    localStorage.removeItem('fastui-theme-dock')
    localStorage.removeItem('fastui-look')
  }
})
