import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StrictMode } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { AwaySummary } from '../components/fastui/away-summary'
import { BudgetGate } from '../components/fastui/budget-gate'
import { DecisionCard, type DecisionActions, type DecisionCardProps } from '../components/fastui/decision-card'
import { DecisionQueue, type DecisionQueueItem } from '../components/fastui/decision-queue'
import { PermissionScope } from '../components/fastui/permission-scope'
import { QuestionBlock } from '../components/fastui/question-block'

beforeEach(() => { vi.useFakeTimers({ shouldAdvanceTime: true }) })
afterEach(() => { vi.useRealTimers() })

const setup = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
const pass = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))
const button = (name: RegExp | string) => screen.getByRole('button', { name })

const actions: DecisionActions = [
  { id: 'allow', label: '允许', outcome: 'approved', result: '已允许安装' },
  { id: 'deny', label: '拒绝', outcome: 'rejected' },
]
const risky: DecisionActions = [{ id: 'merge', label: '合并', outcome: 'approved', highRisk: true, confirmText: '合并后会发布' }]
const card = (props: Partial<DecisionCardProps> = {}) => <DecisionCard icon={null} kind="权限申请" title="允许安装 zustand？" actions={actions} onCommit={() => {}} {...props} />

test('commits once, only after the undo window closes', async () => {
  const onCommit = vi.fn()
  render(<StrictMode>{card({ onCommit })}</StrictMode>)
  await setup().dblClick(button('允许'))
  expect(screen.getByText('已允许安装')).toBeTruthy()
  await pass(4000)
  expect(onCommit).not.toHaveBeenCalled()
  await pass(1500)
  expect(onCommit).toHaveBeenCalledExactlyOnceWith(actions[0])
  expect(screen.queryByRole('button', { name: /撤销/ })).toBeNull()
  await pass(10000)
  expect(onCommit).toHaveBeenCalledTimes(1)
})

test('undo cancels the commit, reopens the card and keeps its inputs', async () => {
  const onCommit = vi.fn()
  const user = setup()
  const { unmount } = render(card({ onCommit, children: <PermissionScope /> }))
  await user.click(screen.getByRole('radio', { name: '这个任务里都允许' }))
  await user.click(button('允许'))
  expect(document.activeElement).not.toBe(document.body)
  await user.click(button(/撤销/))
  expect(button('允许')).toBeTruthy()
  expect(document.activeElement).not.toBe(document.body)
  expect((screen.getByRole('radio', { name: '这个任务里都允许' }) as HTMLInputElement).checked).toBe(true)
  await pass(10000)
  unmount()
  expect(onCommit).not.toHaveBeenCalled()
})

test('unmounting inside the undo window commits immediately and only once', async () => {
  const onCommit = vi.fn()
  const { unmount } = render(card({ onCommit }))
  await setup().click(button('拒绝'))
  unmount()
  expect(onCommit).toHaveBeenCalledExactlyOnceWith(actions[1])
  await pass(10000)
  expect(onCommit).toHaveBeenCalledTimes(1)
})

test('closing the page commits once, also when unmount follows', async () => {
  const onCommit = vi.fn()
  const { unmount } = render(card({ onCommit }))
  await setup().click(button('允许'))
  await act(async () => { fireEvent(window, new Event('pagehide')) })
  unmount()
  await pass(10000)
  expect(onCommit).toHaveBeenCalledTimes(1)
})

test('a pending choice commits to the item it was made for', async () => {
  const first = vi.fn()
  const second = vi.fn()
  const { rerender } = render(card({ onCommit: first }))
  await setup().click(button('允许'))
  rerender(card({ onCommit: second }))
  await pass(6000)
  expect(first).toHaveBeenCalledTimes(1)
  expect(second).not.toHaveBeenCalled()
})

test('a decision settled elsewhere wins over the local choice', async () => {
  const onCommit = vi.fn()
  const { rerender, unmount } = render(card({ onCommit }))
  await setup().click(button('允许'))
  rerender(card({ onCommit, state: 'expired', stateText: '没人回应，先用了系统字体' }))
  expect(screen.getByText('没人回应，先用了系统字体')).toBeTruthy()
  expect(screen.queryByRole('button')).toBeNull()
  await pass(6000)
  unmount()
  expect(onCommit).not.toHaveBeenCalled()
})

test('a failed commit reopens the card with the reason, and can be retried', async () => {
  const onCommit = vi.fn().mockRejectedValueOnce(new Error('网络断了')).mockResolvedValueOnce(undefined)
  const user = setup()
  render(card({ onCommit, undoSeconds: 1 }))
  await user.click(button('允许'))
  await pass(1200)
  expect(screen.getByRole('alert').textContent).toContain('网络断了')
  await user.click(button('允许'))
  await pass(1200)
  expect(onCommit).toHaveBeenCalledTimes(2)
  expect(screen.queryByRole('alert')).toBeNull()
  expect(screen.getByText('已允许安装')).toBeTruthy()
})

test('high-risk actions need a second confirmation and have no undo', async () => {
  const onCommit = vi.fn(() => new Promise<void>((resolve) => setTimeout(resolve, 500)))
  const user = setup()
  const { container } = render(card({ actions: risky, onCommit }))
  button('合并').focus()
  await user.keyboard('{Enter}')
  expect(screen.getByText('合并后会发布')).toBeTruthy()
  expect(document.activeElement).toBe(button('先不'))
  await user.keyboard('{Escape}')
  expect(document.activeElement).toBe(button('合并'))
  expect(onCommit).not.toHaveBeenCalled()

  await user.click(button('合并'))
  await user.click(button('确认合并'))
  expect(onCommit).toHaveBeenCalledTimes(1)
  expect(container.querySelector('article')!.dataset.state).toBe('sending')
  expect((button('合并') as HTMLButtonElement).disabled).toBe(true)
  await pass(600)
  expect(container.querySelector('article')!.dataset.state).toBe('approved')
  expect(screen.queryByRole('button', { name: /撤销/ })).toBeNull()
})

test('evidence is folded until asked for', async () => {
  render(card({ evidence: '许可证 MIT' }))
  const toggle = button('看依据')
  expect(toggle.getAttribute('aria-expanded')).toBe('false')
  await setup().click(toggle)
  expect(toggle.getAttribute('aria-expanded')).toBe('true')
})

test('evidence can start open and still fold', async () => {
  render(card({ evidence: '许可证 MIT', defaultEvidenceOpen: true }))
  const toggle = button('看依据')
  expect(toggle.getAttribute('aria-expanded')).toBe('true')
  await setup().click(toggle)
  expect(toggle.getAttribute('aria-expanded')).toBe('false')
})

const queue: DecisionQueueItem[] = [
  { id: 'a', title: '第一件', actions },
  { id: 'b', title: '第二件', actions: risky },
  { id: 'c', title: '第三件', actions },
]
const row = (name: string) => screen.getByRole('group', { name })

test('queue moves focus to the next row, keeps the count and ends empty', async () => {
  const onCommit = vi.fn()
  const user = setup()
  render(<DecisionQueue items={queue} onCommit={onCommit} />)
  expect(screen.getByText('还有 3 件等你处理')).toBeTruthy()

  within(row('第一件')).getByRole('button', { name: '允许' }).focus()
  await user.keyboard('{Enter}')
  expect(document.activeElement).toBe(row('第二件'))
  expect(screen.getByText('还有 2 件等你处理')).toBeTruthy()
  // A repeated Enter must not approve a row nobody has read.
  await user.keyboard('{Enter}{Enter}')
  expect(screen.getByText('还有 2 件等你处理')).toBeTruthy()

  await user.keyboard('{Tab}{Enter}')
  await user.click(button('确认合并'))
  expect(onCommit).toHaveBeenCalledExactlyOnceWith(queue[1], risky[0])
  expect(document.activeElement).toBe(row('第三件'))

  await user.click(within(row('第三件')).getByRole('button', { name: '拒绝' }))
  expect(document.activeElement).toBe(screen.getByRole('heading', { name: '等你处理' }))
  await pass(6000)
  expect(onCommit).toHaveBeenCalledTimes(3)
  expect(screen.getAllByText('都处理完了').length).toBeGreaterThan(0)
})

test('queue restores the count on undo and on failure', async () => {
  const onCommit = vi.fn().mockRejectedValue(new Error('网络断了'))
  const user = setup()
  render(<DecisionQueue items={queue} onCommit={onCommit} />)
  await user.click(within(row('第一件')).getByRole('button', { name: '允许' }))
  await user.click(button(/撤销/))
  expect(screen.getByText('还有 3 件等你处理')).toBeTruthy()
  expect(document.activeElement).toBe(row('第一件'))
  await user.click(within(row('第一件')).getByRole('button', { name: '允许' }))
  expect(screen.getByText('还有 2 件等你处理')).toBeTruthy()
  await pass(6000)
  expect(screen.getByText('还有 3 件等你处理')).toBeTruthy()
  expect(within(row('第一件')).getByRole('alert').textContent).toContain('网络断了')
})

test('queue hands focus on when the focused row is settled elsewhere', () => {
  const { rerender } = render(<DecisionQueue items={queue} onCommit={() => {}} />)
  act(() => within(row('第一件')).getByRole('button', { name: '允许' }).focus())
  rerender(<DecisionQueue items={[{ ...queue[0], state: 'expired' }, queue[1], queue[2]]} onCommit={() => {}} />)
  expect(document.activeElement).toBe(row('第二件'))
  expect(screen.getByText('还有 2 件等你处理')).toBeTruthy()
})

test('queue never claims to be done while loading or after an error', () => {
  const { rerender } = render(<DecisionQueue items={[]} loading onCommit={() => {}} />)
  expect(screen.queryByText('都处理完了', { ignore: '[hidden] *' })).toBeNull()
  rerender(<DecisionQueue items={[]} error="没取到" onCommit={() => {}} />)
  expect(screen.queryByText('都处理完了', { ignore: '[hidden] *' })).toBeNull()
  expect(screen.getByRole('alert').textContent).toContain('没取到')
})

test('question takes an option by keyboard or a custom answer', async () => {
  const onCommit = vi.fn()
  const user = setup()
  render(<QuestionBlock question="怎么显示？" options={[{ value: 'dim', label: '置灰' }, { value: 'hide', label: '隐藏' }]} undoSeconds={0} onCommit={onCommit} />)
  const submit = button('就这样定') as HTMLButtonElement
  expect(submit.disabled).toBe(true)
  await user.click(screen.getByRole('radio', { name: '置灰' }))
  await user.keyboard('{ArrowDown}')
  expect((screen.getByRole('radio', { name: '隐藏' }) as HTMLInputElement).checked).toBe(true)

  await user.click(screen.getByRole('textbox'))
  expect((screen.getByRole('radio', { name: '自己写' }) as HTMLInputElement).checked).toBe(true)
  expect(submit.disabled).toBe(true)
  await user.keyboard('  划掉  ')
  await user.click(submit)
  expect(onCommit).toHaveBeenCalledExactlyOnceWith({ text: '划掉' })
})

test('permission starts at the narrowest scope and moves with arrow keys', async () => {
  const onValueChange = vi.fn()
  const user = setup()
  render(<PermissionScope onValueChange={onValueChange} />)
  expect((screen.getByRole('radio', { name: '只这一次' }) as HTMLInputElement).checked).toBe(true)
  await user.tab()
  await user.keyboard('{ArrowDown}')
  expect(onValueChange).toHaveBeenLastCalledWith('task')
})

test('budget gate says what is missing and commits the choice after undo closes', async () => {
  const onCommit = vi.fn()
  render(<BudgetGate used={920} limit={1000} topUp={200} estimate={[140, 180]} onCommit={onCommit} />)
  expect(screen.getByText('还差 60 元到 100 元')).toBeTruthy()
  await setup().click(button('追加 200 元'))
  expect(onCommit).not.toHaveBeenCalled()
  await pass(5500)
  expect(onCommit).toHaveBeenCalledExactlyOnceWith('topup')
})

test('away summary never hides what waits for the person', async () => {
  const done = Array.from({ length: 8 }, (_, i) => ({ id: `d${i}`, title: `完成的事 ${i}`, status: 'done' as const }))
  render(<AwaySummary duration="2 小时" limit={1} items={[...done, { id: 'w1', title: '要你看 1', status: 'waiting' }, { id: 'w2', title: '要你看 2', status: 'waiting' }]} />)
  expect(screen.getByRole('heading', { name: '完成 8 件，2 件在等你' })).toBeTruthy()
  expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['等你处理：要你看 1', '等你处理：要你看 2'])
  await setup().click(button('还有 8 件'))
  expect(screen.getAllByRole('listitem')).toHaveLength(10)
})

test('tabbing through a custom answer preserves the choice until typing, even after selecting by arrows', async () => {
  const user = setup()
  render(<QuestionBlock question="决定" options={[{ value: 'ready', label: '默认答案' }]}
    defaultValue="ready" undoSeconds={0} onCommit={vi.fn()} />)
  const preset = screen.getByRole('radio', { name: '默认答案' }) as HTMLInputElement
  const custom = screen.getByRole('radio', { name: '自己写' }) as HTMLInputElement
  const text = screen.getByRole('textbox')
  preset.focus()
  await user.tab()
  expect(document.activeElement).toBe(text)
  expect(preset.checked).toBe(true)
  expect(button('就这样定').hasAttribute('disabled')).toBe(false)
  await user.tab({ shift: true })
  await user.keyboard('{ArrowDown}')
  expect(custom.checked).toBe(true)
  expect(button('就这样定').hasAttribute('disabled')).toBe(true)
  await user.tab()
  expect(document.activeElement).toBe(text)
  await user.keyboard('改成按日期排序')
  await user.tab()
  expect(document.activeElement).toBe(button('就这样定'))
  await user.click(preset)
  await user.tab()
  expect(preset.checked).toBe(true)
  expect((text as HTMLTextAreaElement).value).toBe('改成按日期排序')
  await user.keyboard('{End}。')
  expect(custom.checked).toBe(true)
  expect((text as HTMLTextAreaElement).value).toBe('改成按日期排序。')
})

test('budget forecast does not solicit a top-up when covered and discloses a remaining shortfall', () => {
  const onCommit = vi.fn()
  const gate = (used: number) => <BudgetGate used={used} limit={1000} topUp={50} estimate={[140, 180]} onCommit={onCommit} />
  const view = render(gate(820))
  expect(screen.getByText('现有预算够用')).toBeTruthy()
  expect(screen.queryByRole('button')).toBeNull()
  view.rerender(gate(920))
  expect(button('追加 50 元')).toBeTruthy()
  expect(screen.getByText('追加后最多还差 50 元')).toBeTruthy()
  expect(onCommit).not.toHaveBeenCalled()
})
