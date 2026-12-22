import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { expect, test, vi } from 'vitest'
import { AgentPicker, type AgentOption } from '@/components/fastui/agent-picker'
import { BudgetField } from '@/components/fastui/budget-field'
import { PlanCard, type PlanStep } from '@/components/fastui/plan-card'
import { RepoPicker, type RepoOption } from '@/components/fastui/repo-picker'
import { TaskCard } from '@/components/fastui/task-card'

const steps: PlanStep[] = [
  { id: 'a', title: '保存状态', minutes: 4, cost: 8 },
  { id: 'b', title: '补测试', minutes: 2, cost: 4 },
  { id: 'c', title: '整理代码', minutes: 55, cost: 9, defaultSelected: false },
]

test('plan: ticking steps updates the estimate and only ticked steps start', async () => {
  const user = userEvent.setup()
  const onStart = vi.fn()
  render(<PlanCard title="计划" steps={steps} onStart={onStart} />)
  expect(screen.getByText('约 6 分钟，12 元')).toBeTruthy()
  await user.click(screen.getByRole('checkbox', { name: /整理代码/ }))
  expect(screen.getByText('约 1 小时 1 分钟，21 元')).toBeTruthy()
  await user.click(screen.getByRole('checkbox', { name: /保存状态/ }))
  await user.click(screen.getByRole('button', { name: '开始执行' }))
  expect(onStart).toHaveBeenCalledExactlyOnceWith(['b', 'c'])
})

test('plan: start is blocked with a reason when no step is left, and recovers', async () => {
  const user = userEvent.setup()
  const onStart = vi.fn()
  render(<PlanCard title="计划" steps={steps.slice(0, 1)} onStart={onStart} />)
  const start = screen.getByRole<HTMLButtonElement>('button', { name: '开始执行' })
  await user.click(screen.getByRole('checkbox'))
  expect(start.disabled).toBe(true)
  expect(screen.getByText('至少留一个步骤才能开始。')).toBeTruthy()
  await user.click(start)
  expect(onStart).not.toHaveBeenCalled()
  await user.click(screen.getByRole('checkbox'))
  expect(start.disabled).toBe(false)
})

test('plan: cannot start while planning or starting; unknown estimates say so', () => {
  const props = { title: '计划', steps, onStart: () => {} }
  const { rerender } = render(<PlanCard {...props} status="planning" />)
  const start = () => screen.getByRole<HTMLButtonElement>('button', { name: '开始执行' })
  expect(start().disabled).toBe(true)
  rerender(<PlanCard {...props} status="starting" />)
  expect(start().disabled).toBe(true)
  expect(screen.getAllByRole<HTMLInputElement>('checkbox').every((box) => box.disabled)).toBe(true)
  rerender(<PlanCard {...props} steps={[steps[0], { id: 'x', title: '未知' }]} />)
  expect(screen.getByText('至少 4 分钟，8 元')).toBeTruthy()
})

const agents: AgentOption[] = [
  { id: 'pm', name: '产品员工', fit: 0.99, reason: '熟悉项目', unavailable: '不能改代码' },
  { id: 'qa', name: '测试员工', fit: 0.5, reason: '约等 20 分钟' },
  { id: 'fe', name: '前端员工', fit: 0.9, reason: '改过 notes.ts' },
]

function Agents() {
  const [value, setValue] = useState<string | null>('fe')
  return <AgentPicker agents={agents} value={value} onValueChange={setValue} />
}

test('agents: sorted by fit, unavailable last with its reason, keyboard skips it', async () => {
  const user = userEvent.setup()
  render(<Agents />)
  const radios = within(screen.getByRole('radiogroup', { name: '派给谁' })).getAllByRole<HTMLInputElement>('radio')
  expect(radios.map((radio) => radio.value)).toEqual(['fe', 'qa', 'pm'])
  expect(screen.getByRole<HTMLInputElement>('radio', { name: /产品员工.*不能改代码/ }).disabled).toBe(true)
  expect(screen.getByRole('radio', { name: /前端员工.*改过 notes.ts/ })).toBe(radios[0])
  await user.tab()
  expect(document.activeElement).toBe(radios[0])
  await user.keyboard('{ArrowDown}')
  expect(radios[1].checked).toBe(true)
  await user.keyboard('{ArrowDown}')
  expect(radios[2].checked).toBe(false)
  await user.click(radios[2])
  expect(radios[2].checked).toBe(false)
})

const repos: RepoOption[] = [
  { id: 'assets', name: 'design-assets', access: 'none' },
  { id: 'notes', name: 'shift-notes', access: 'write', branch: 'main', synced: '刚刚同步' },
]

test('repos: no write access is listed, cannot be picked, and can be requested once', async () => {
  const user = userEvent.setup()
  const onRequestAccess = vi.fn()
  const props = { value: null, onValueChange: () => {}, onRequestAccess }
  const { rerender } = render(<RepoPicker {...props} repos={repos} />)
  expect(screen.getAllByRole('radio')).toHaveLength(1)
  expect(screen.getByText('没有写入权限')).toBeTruthy()
  await user.click(screen.getByRole('button', { name: '申请权限：design-assets' }))
  expect(onRequestAccess).toHaveBeenCalledExactlyOnceWith('assets')
  rerender(<RepoPicker {...props} repos={[{ ...repos[0], access: 'requested' }, repos[1]]} />)
  expect(screen.queryByRole('button')).toBeNull()
  expect(screen.getByText('已申请，等管理员开通')).toBeTruthy()
})

test('repos: a long list can be searched', async () => {
  const user = userEvent.setup()
  const many = Array.from({ length: 30 }, (_, i): RepoOption => ({ id: `${i}`, name: `repo-${i}`, access: 'write' }))
  render(<RepoPicker repos={many} value={null} onValueChange={() => {}} />)
  const search = screen.getByRole('searchbox', { name: '搜索仓库' })
  await user.type(search, 'REPO-29')
  expect(screen.getAllByRole('radio')).toHaveLength(1)
  await user.type(search, 'x')
  expect(screen.getByText('没有找到这个仓库')).toBeTruthy()
})

function Budget({ costPerTask }: { costPerTask?: number }) {
  const [value, setValue] = useState(60)
  return <BudgetField value={value} onValueChange={setValue} costPerTask={costPerTask} />
}

test('budget: translates money into tasks while dragging, without overpromising', () => {
  const { unmount } = render(<Budget costPerTask={12} />)
  const slider = screen.getByRole('slider', { name: '这个任务最多花' })
  expect(slider.getAttribute('aria-valuetext')).toBe('60 元，大约 5 个同类任务')
  fireEvent.change(slider, { target: { value: '120' } })
  expect(screen.getByText('大约 10 个同类任务')).toBeTruthy()
  fireEvent.change(slider, { target: { value: '10' } })
  expect(screen.getByText('可能不够做完一个')).toBeTruthy()
  expect(screen.getByText('用到 80% 提醒，用完暂停，不会超支。')).toBeTruthy()
  unmount()
  render(<Budget />)
  expect(screen.queryByText(/同类任务/)).toBeNull()
})

test('task card: one keyboard stop opens it, and an unassigned task says so', async () => {
  const user = userEvent.setup()
  const onOpen = vi.fn()
  render(<TaskCard title="计费接口迁移" status="waiting" onOpen={onOpen} />)
  expect(screen.getByText('等你处理')).toBeTruthy()
  expect(screen.getByText('还没分配')).toBeTruthy()
  await user.tab()
  await user.keyboard('{Enter}')
  expect(onOpen).toHaveBeenCalledOnce()
})
