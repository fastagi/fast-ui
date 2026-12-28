import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { ControlGuide } from '../gallery/ui/control-guide'

const demo = (name: string) => within(screen.getByRole('group', { name: '试用' + name }))

test('field validates on blur, clears on correction, and keeps edits across state comparisons', () => {
  render(<ControlGuide />)
  const input = demo('输入框').getByRole('textbox') as HTMLInputElement
  fireEvent.change(input, { target: { value: 'test@' } })
  expect(input.hasAttribute('aria-invalid')).toBe(false)
  fireEvent.blur(input)
  expect(input.getAttribute('aria-invalid')).toBe('true')
  fireEvent.click(within(screen.getByRole('region', { name: '输入框状态' })).getByRole('button', { name: '只读' }))
  expect(input.value).toBe('test@')
  fireEvent.change(input, { target: { value: 'test@example.com' } })
  expect(input.hasAttribute('aria-invalid')).toBe(false)
})

test('keyboard selection commits only on enter, menu removal can be undone', async () => {
  const user = userEvent.setup()
  render(<ControlGuide />)
  const controls = demo('下拉菜单')
  const select = controls.getByRole('combobox')
  select.focus()
  await user.keyboard('{Enter}{ArrowUp}{Escape}')
  expect(select.textContent).toContain('仅提及我')
  await user.keyboard('{Enter}{ArrowUp}{Enter}')
  expect(select.textContent).toContain('所有消息')
  await user.click(controls.getByRole('button', { name: '操作' }))
  await user.click(screen.getByRole('menuitem', { name: '移除规则' }))
  expect(select.hasAttribute('disabled')).toBe(true)
  await user.click(controls.getByRole('button', { name: '恢复规则' }))
  expect(select.hasAttribute('disabled')).toBe(false)
  expect(select.textContent).toContain('所有消息')
})

test('dependent switch keeps its value, partial checkbox selects and clears the whole group', async () => {
  const user = userEvent.setup()
  render(<ControlGuide />)
  const [toggle, sound] = demo('开关').getAllByRole('switch') as HTMLInputElement[]
  toggle.focus()
  await user.keyboard(' ')
  expect(sound.disabled && sound.checked).toBe(true)
  await user.click(toggle)
  expect(sound.disabled).toBe(false)
  const [parent, first, second] = demo('复选框').getAllByRole('checkbox') as HTMLInputElement[]
  expect(parent.indeterminate).toBe(true)
  await user.click(parent)
  expect(first.checked && second.checked && !parent.indeterminate).toBe(true)
  await user.keyboard(' ')
  expect(first.checked || second.checked || parent.indeterminate).toBe(false)
  await user.click(second)
  expect(parent.indeterminate).toBe(true)
})

test('sidebar remembers the current page through collapse and skips disabled navigation', async () => {
  const user = userEvent.setup()
  render(<ControlGuide />)
  const nav = demo('左侧菜单')
  const [group, , projects, settings] = nav.getAllByRole('button')
  await user.click(projects)
  await user.click(settings)
  await user.click(group)
  expect(nav.getAllByRole('button')).toHaveLength(1)
  await user.click(group)
  expect(nav.getByRole('button', { current: 'page' })).toBe(projects)
})
