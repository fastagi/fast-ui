import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { AgentAvatar } from '@/components/fastui/agent-avatar'
import { AgentCard } from '@/components/fastui/agent-card'
import { CapacityBar } from '@/components/fastui/capacity-bar'
import { DeviceStatus } from '@/components/fastui/device-status'
import { PairDevice } from '@/components/fastui/pair-device'
import { ScheduleList, type ScheduleItem } from '@/components/fastui/schedule-list'

afterEach(() => { vi.useRealTimers() })

const advance = (ms: number) => act(() => { vi.advanceTimersByTime(ms) })
const markOf = (name: string) => {
  const view = render(<AgentAvatar name={name} />)
  const html = view.container.querySelector('svg')!.innerHTML
  view.unmount()
  return html
}

test('agents get different marks and the same agent always gets the same one', () => {
  const names = ['前端员工', '后端员工', '测试员工', '产品员工', 'Agent 1', 'Agent 2', 'Agent 3']
  expect(new Set(names.map(markOf)).size).toBe(names.length)
  expect(markOf('前端员工')).toBe(markOf('前端员工'))
})

test('avatar keeps initial and src, people show a character, a broken picture falls back', () => {
  const { container } = render(<><AgentAvatar name="前端员工" initial="FE" /><AgentAvatar name="王磊" kind="person" /><AgentAvatar name="后端员工" src="/broken.png" /></>)
  expect(screen.getByRole('img', { name: '前端员工' }).textContent).toBe('FE')
  expect(screen.getByRole('img', { name: '王磊' }).textContent).toBe('王')
  expect(container.querySelector('svg')).toBeNull()
  fireEvent.error(container.querySelector('img')!)
  expect(screen.getByRole('img', { name: '后端员工' }).querySelector('svg')).not.toBeNull()
})

test.each([['stale', '换设备'], ['offline', '怎么唤醒'], ['revoked', '重新配对']] as const)('%s says the impact and offers one next step', async (status, action) => {
  const onAction = vi.fn()
  render(<DeviceStatus name="mac" status={status} affectedTasks={2} onAction={onAction} />)
  expect(screen.getByText(/2 个任务受影响/)).toBeDefined()
  expect(screen.getAllByRole('button')).toHaveLength(1)
  await userEvent.click(screen.getByRole('button', { name: `${action}：mac` }))
  expect(onAction).toHaveBeenCalledOnce()
})

test('healthy devices offer no repair button', () => {
  render(<><DeviceStatus name="a" status="online" onAction={() => {}} /><DeviceStatus name="b" status="busy" onAction={() => {}} /></>)
  expect(screen.queryByRole('button')).toBeNull()
})

test('load is shown only while the device can work', () => {
  const { rerender } = render(<DeviceStatus name="mac" status="online" used={1} capacity={4} />)
  expect(screen.getByText('在跑 1 个任务，最多 4 个')).toBeDefined()
  expect(screen.getByText('空闲，可接 3 个任务')).toBeDefined()
  rerender(<DeviceStatus name="mac" status="stale" used={1} capacity={4} />)
  expect(screen.queryByText(/最多 4 个/)).toBeNull()
})

test('time without a heartbeat keeps counting and stops when unmounted', () => {
  vi.useFakeTimers({ now: new Date(2026, 5, 10, 12, 0) })
  const { unmount } = render(<DeviceStatus name="mac" status="stale" lastSeen={Date.now() - 6 * 60_000} />)
  expect(screen.getByText('6 分钟没响应')).toBeDefined()
  advance(2 * 60_000)
  expect(screen.getByText('8 分钟没响应')).toBeDefined()
  unmount()
  expect(vi.getTimerCount()).toBe(0)
})

test('offline shows the calendar day it was last seen', () => {
  vi.useFakeTimers({ now: new Date(2026, 5, 10, 12, 0) })
  render(<DeviceStatus name="mac" status="offline" lastSeen={new Date(2026, 5, 9, 18, 20)} />)
  expect(screen.getByText('昨天 18:20 离线')).toBeDefined()
})

test('capacity draws one cell per slot, marks overflow and stays bounded', () => {
  const cells = (used: number, capacity: number) => {
    const view = render(<CapacityBar used={used} capacity={capacity} />)
    const result = { count: view.container.querySelectorAll('[aria-hidden] > span').length, text: view.container.textContent }
    view.unmount()
    return result
  }
  expect(cells(1, 4)).toEqual({ count: 4, text: '1/4，还能接 3 个' })
  expect(cells(6, 4)).toEqual({ count: 6, text: '6/4超出 2 个' })
  expect(cells(0, 0)).toEqual({ count: 0, text: '不接任务' })
  expect(cells(499, 500).count).toBeLessThanOrEqual(40)
  expect(cells(499, 500).text).toContain('499/500')
})

test('agent card opens what is waiting from the keyboard', async () => {
  const open = vi.fn()
  render(<AgentCard name="后端员工" status="waiting" task="计费迁移在等你" used={3} capacity={4} onOpenTask={open} />)
  await userEvent.tab()
  await userEvent.keyboard('{Enter}')
  expect(open).toHaveBeenCalledOnce()
  expect(screen.getByText('3/4 个任务')).toBeDefined()
})

test('pairing code counts down, expires, refreshes and restarts', () => {
  vi.useFakeTimers()
  const refresh = vi.fn()
  const view = render(<PairDevice status="waiting" code="K7M2QX" expiresAt={Date.now() + 90_000} onRefresh={refresh} />)
  expect(screen.getByText('2 分钟内有效')).toBeDefined()
  advance(60_000)
  expect(screen.getByText('还剩 30 秒')).toBeDefined()
  advance(30_000)
  expect(screen.getByText(/过期了/)).toBeDefined()
  expect(screen.queryByRole('button', { name: '复制配对码' })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: '换一组' }))
  expect(refresh).toHaveBeenCalledOnce()

  view.rerender(<PairDevice status="loading" onRefresh={refresh} />)
  advance(5_000)
  view.rerender(<PairDevice status="waiting" code="NEW234" expiresAt={Date.now() + 45_000} onRefresh={refresh} />)
  expect(screen.getByText('还剩 45 秒')).toBeDefined()

  view.rerender(<PairDevice status="connected" deviceName="studio-mini" onRefresh={refresh} />)
  expect(screen.getByRole('status').textContent).toContain('studio-mini 已连接')
  expect(vi.getTimerCount()).toBe(0)
})

test('copy puts the exact code on the clipboard and admits failure', async () => {
  const user = userEvent.setup()
  render(<PairDevice status="waiting" code="K7M-2QX" onRefresh={() => {}} />)
  await user.click(screen.getByRole('button', { name: '复制配对码' }))
  expect(await navigator.clipboard.readText()).toBe('K7M-2QX')
  expect(screen.getByRole('button', { name: '已复制' })).toBeDefined()
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('denied'))
  await user.click(screen.getByRole('button', { name: '已复制' }))
  expect(await screen.findByText(/没复制成/)).toBeDefined()
})

const jobs: ScheduleItem[] = [
  { id: 'ok', title: '索引', schedule: '每周一 06:00', lastResult: 'succeeded', lastDetail: '上次用了 12 分钟', nextRunAt: new Date(2026, 5, 11, 6, 0) },
  { id: 'late', title: '依赖', schedule: '每天 02:00', lastResult: 'missed', nextRunAt: new Date(2026, 5, 11, 2, 0) },
  { id: 'off', title: '分支', schedule: '每周五 20:00', lastResult: 'missed', paused: true, pausedBy: '王磊' },
]

test('schedule shows last result and a next time that follows midnight', () => {
  vi.useFakeTimers({ now: new Date(2026, 5, 10, 23, 59) })
  render(<ScheduleList items={jobs} />)
  expect(screen.getByText('每周一 06:00，上次用了 12 分钟')).toBeDefined()
  expect(screen.getByText('下次：明天 06:00')).toBeDefined()
  advance(2 * 60_000)
  expect(screen.getByText('下次：今天 06:00')).toBeDefined()
})

test('missed job runs once per click, reports failure and can be retried', async () => {
  const user = userEvent.setup()
  let reject!: (error: Error) => void
  const run = vi.fn(() => new Promise((_, no) => { reject = no }))
  render(<ScheduleList items={jobs} onRunNow={run} />)
  // Only the missed job that is not paused can be run.
  const button = screen.getByRole('button', { name: '现在补跑：依赖' })
  expect(screen.getAllByRole('button')).toHaveLength(1)
  await user.dblClick(button)
  expect(run).toHaveBeenCalledExactlyOnceWith('late')
  await act(async () => reject(new Error('offline')))
  expect(screen.getByText(/刚才没成功/)).toBeDefined()
  await user.click(button)
  expect(run).toHaveBeenCalledTimes(2)
})

test('pause and resume act on the right job', async () => {
  const user = userEvent.setup()
  const pause = vi.fn()
  const resume = vi.fn()
  render(<ScheduleList items={jobs} onPause={pause} onResume={resume} />)
  await user.click(screen.getByRole('button', { name: '暂停：索引' }))
  await user.click(screen.getByRole('button', { name: '恢复：分支' }))
  expect(pause).toHaveBeenCalledExactlyOnceWith('ok')
  expect(resume).toHaveBeenCalledExactlyOnceWith('off')
})

test('pairing code is excluded from agent screenshots while its cell layout remains', () => {
  const { container, rerender } = render(<PairDevice status="waiting" code="ZYX-623" onRefresh={() => {}} />)
  const clone = container.cloneNode(true) as HTMLElement
  clone.querySelectorAll('[data-snapshot-omit]').forEach((el) => el.remove())
  expect(clone.textContent).not.toMatch(/Z|Y|X|6|2|3/)
  expect(clone.querySelector('[aria-hidden]')?.children.length).toBe(7)
  rerender(<PairDevice status="waiting" code="" onRefresh={() => {}} />)
  expect(screen.getByRole('button', { name: '再试一次' })).toBeDefined()
  rerender(<PairDevice status="waiting" code="TEST" expiresAt="invalid" onRefresh={() => {}} />)
  expect(screen.queryByRole('button', { name: '复制配对码' })).toBeNull()
  expect(container.textContent).not.toContain('NaN')
})
