import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { PaginationExample } from '../gallery/examples/pagination'
import { Shell } from '../gallery/ui/shell'
import { defaults, resolveLook } from '../gallery/theme-design'

test('navigation colors stay independent when only the accent changes', () => {
  for (const dark of [true, false]) {
    const base = resolveLook({ ...defaults, dark })
    const edit = resolveLook({ ...defaults, dark, accent: '#e46127' })
    expect(base.colors.primary).not.toBe(edit.colors.primary)
    for (const role of ['nav', 'nav-current', 'nav-hover'] as const) {
      expect(base.colors[role]).toBe(edit.colors[role])
    }
  }
})

test('the gallery navigation groups can be folded and reopened by keyboard', async () => {
  const user = userEvent.setup()
  render(<Shell>example</Shell>)
  const nav = within(screen.getByRole('navigation', { name: '组件' }))
  const group = nav.getByRole('button', { name: '业务页面' })
  await user.click(group)
  expect(group.getAttribute('aria-expanded')).toBe('false')
  expect(nav.queryByRole('link', { name: '任务' })).toBeNull()
  await user.keyboard('{Enter}')
  expect(nav.getByRole('link', { name: '任务' })).toBeTruthy()
})

test('paging changes the task rows and preserves the visible record when page size changes', async () => {
  const user = userEvent.setup()
  render(<PaginationExample />)
  const first = () => screen.getAllByRole('listitem').find((el) => el.textContent?.startsWith('UI-'))?.textContent
  expect(first()).toContain('UI-128')
  await user.click(screen.getByRole('button', { name: 'Next page' }))
  expect(first()).toContain('UI-125')
  await user.selectOptions(screen.getByRole('combobox', { name: /Rows per page/ }), '6')
  expect(first()).toContain('UI-128')
  expect(screen.getByText('UI-125')).toBeTruthy()
  await user.selectOptions(screen.getByLabelText('分页模式'), 'disabled')
  await user.click(screen.getByRole('button', { name: 'Next page' }))
  expect(first()).toContain('UI-128')
})
