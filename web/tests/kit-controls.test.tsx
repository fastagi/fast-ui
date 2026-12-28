import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { ButtonExample } from '../gallery/examples/button'
import { BreadcrumbExample } from '../gallery/examples/breadcrumb'
import { IconButtonExample } from '../gallery/examples/icon-button'

afterEach(() => vi.useRealTimers())
const button = (name: string) => screen.getByRole('button', { name })

test('deleting a changed sample is reversible and cancel goes back to the saved value', () => {
  vi.useFakeTimers()
  render(<ButtonExample />)
  fireEvent.click(button('添加'))
  fireEvent.click(button('删除'))
  expect(screen.getByText(/0 项检查/)).toBeTruthy()
  fireEvent.click(button('撤销'))
  expect(screen.getByText(/3 项检查 · 未保存/)).toBeTruthy()
  fireEvent.click(button('保存修改'))
  expect(button('添加').hasAttribute('disabled')).toBe(true)
  act(() => vi.advanceTimersByTime(1300))
  fireEvent.click(button('载入示例'))
  fireEvent.click(button('取消'))
  expect(screen.getByText('验收清单 · 3 项检查')).toBeTruthy()
})

test('icon actions expose filter state, update results and copy the filtered count', async () => {
  const user = userEvent.setup()
  render(<IconButtonExample />)
  await user.click(button('只看运行中'))
  expect(button('只看运行中').getAttribute('aria-pressed')).toBe('true')
  expect(screen.getByText('当前显示 1 项任务')).toBeTruthy()
  await user.click(button('新建任务'))
  await user.click(button('复制任务摘要'))
  expect(await navigator.clipboard.readText()).toBe('当前显示 2 项任务')
})

test('shortening or restoring the path leaves keyboard focus inside the example', async () => {
  const user = userEvent.setup()
  render(<BreadcrumbExample />)
  const path = screen.getByRole('navigation', { name: '任务位置' })
  await user.click(within(path).getByRole('button', { name: '平台组' }))
  expect(document.activeElement).toBe(path)
  expect(within(path).queryByText('第二批迁移')).toBeNull()
  await user.click(button('回到最里层'))
  expect(within(path).getByText('第二批迁移')).toBeTruthy()
  expect(document.activeElement).toBe(screen.getByRole('navigation', { name: '运行记录的位置' }))
})

test('clearing filters moves focus to the first group instead of the disabled clear action', async () => {
  const { FilterMenuExample } = await import('../gallery/examples/filter-menu')
  const user = userEvent.setup()
  render(<FilterMenuExample />)
  await user.click(button('Clear all'))
  expect(document.activeElement).toBe(screen.getByRole('button', { name: /^状态/ }))
  expect(screen.getAllByRole('checkbox').every((el) => el.getAttribute('aria-checked') !== 'true')).toBe(true)
})

test('the last setup action announces completion without dropping focus', async () => {
  const { ProfileMenuExample } = await import('../gallery/examples/profile-menu')
  const user = userEvent.setup()
  render(<ProfileMenuExample />)
  for (let i = 0; i < 3; i++) await user.click(screen.getByRole('button', { name: /Next/ }))
  expect(document.activeElement).toBe(screen.getByText('设置已完成'))
})
