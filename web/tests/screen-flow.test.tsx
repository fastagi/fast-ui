import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, afterEach, expect, test, vi } from 'vitest'
import tasks from '../gallery/screens/tasks'
import workbench from '../gallery/screens/workbench'
import devices from '../gallery/screens/devices'
import { changeSchedule, resetDemo, useDemo, decide } from '../gallery/screens/parts/demo'
import { usePath, openScreen } from '../gallery/router'

const previous = location.href
beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  history.replaceState(null, '', '/screens/tasks?preview=1')
  resetDemo()
})
afterEach(() => {
  cleanup()
  history.replaceState(null, '', previous)
  resetDemo()
  vi.useRealTimers()
  vi.restoreAllMocks()
})
const button = (name: string) => screen.getByRole('button', { name })
function Flow() {
  const path = usePath()
  return path === '/screens/workbench' ? <workbench.Component /> : <tasks.Component />
}

test.each([
  ['每日依赖检查', 'deps', '等设备恢复'],
  ['补刷新后的测试', 'spec', '运行中'],
  ['登录页窄屏修复', 'narrow', '已完成'],
  ['导出交班记录', 'export', '失败'],
])('task %s opens its own conversation and survives preview switches', async (title, id, status) => {
  const user = userEvent.setup()
  render(<Flow />)
  await user.click(button(title))
  expect(screen.getByRole('heading', { name: title })).toBeTruthy()
  expect(location.search).toContain('task=' + id)
  expect(location.search).toContain('preview=1')
  expect(screen.getByText(status)).toBeTruthy()
  expect(screen.queryByText('允许安装 zustand？')).toBeNull()
  await user.click(button('退出独立预览'))
  expect(location.search).toBe('?task=' + id)
  expect(screen.getByRole('heading', { name: title })).toBeTruthy()
})

test('an empty queue accepts its first task, stores follow-ups locally and does not include titles in URLs', async () => {
  const user = userEvent.setup()
  resetDemo('empty')
  render(<Flow />)
  await user.click(button('派个任务'))
  expect(screen.getByRole('heading', { name: '新任务' })).toBeTruthy()
  const send = async (text: string) => {
    fireEvent.change(screen.getByRole('textbox', { name: '给员工发消息' }), { target: { value: text } })
    await user.click(button('发送'))
  }
  await send('Check-layout')
  expect(await screen.findByRole('heading', { name: 'Check-layout' })).toBeTruthy()
  expect(location.href).not.toContain('Check-layout')
  await send('Only mobile')
  act(() => openScreen('tasks'))
  expect(screen.queryByText('每日依赖检查')).toBeNull()
  await user.click(button('Check-layout'))
  expect(screen.getByText('Only mobile')).toBeTruthy()
})

test('stopping an in-progress reply prevents a late response from appearing', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
  act(() => openScreen('workbench'))
  render(<Flow />)
  fireEvent.change(screen.getByRole('textbox', { name: '给员工发消息' }), { target: { value: '补个说明' } })
  await user.click(button('发送'))
  await user.click(button('停止回复'))
  await act(() => vi.advanceTimersByTimeAsync(2000))
  expect(screen.queryByText(/固定回复/)).toBeNull()
  expect(screen.getByText('补个说明')).toBeTruthy()
})

test('reset ignores a stale demo commit and duplicate choices settle once', async () => {
  vi.useFakeTimers()
  let demo!: ReturnType<typeof useDemo>
  function Read() { demo = useDemo(); return null }
  render(<Read />)
  const item = demo.decisions.find((d) => d.id === 'install')!
  const send = () => decide(item, item.actions[0])
  const pending = send()
  act(() => resetDemo())
  await act(() => vi.advanceTimersByTimeAsync(500))
  await pending
  expect(demo.handled).toHaveLength(0)
  const replay = Promise.all([send(), send()])
  await act(() => vi.advanceTimersByTimeAsync(500))
  await replay
  expect(demo.handled).toHaveLength(1)
  expect(demo.run.phase).toBe('testing')
})

test('switching screens does not turn a running or paused test into a passed one', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  let demo!: ReturnType<typeof useDemo>
  function Read() { demo = useDemo(); return <Flow /> }
  render(<Read />)
  const item = demo.decisions.find((d) => d.id === 'install')!
  const accepted = decide(item, item.actions[0])
  await act(() => vi.advanceTimersByTimeAsync(500))
  await accepted
  act(() => openScreen('workbench'))
  expect(demo.run.phase).toBe('testing')
  fireEvent.click(button('暂停'))
  act(() => openScreen('tasks'))
  await act(() => vi.advanceTimersByTimeAsync(6000))
  act(() => openScreen('workbench'))
  expect(demo.run.held).toBe('paused')
  expect(demo.run.phase).toBe('testing')
  fireEvent.click(button('继续'))
  await act(() => vi.advanceTimersByTimeAsync(5200))
  expect(demo.run.phase).toBe('review')
})

test('moving an affected job settles the schedule, task list and conversation together', async () => {
  vi.useFakeTimers()
  const view = render(<devices.Component />)
  fireEvent.click(button('换设备：build-mac-02'))
  expect(screen.getByText('正在转交给 studio-mini')).toBeTruthy()
  await act(() => vi.advanceTimersByTimeAsync(1200))
  expect(screen.getByText(/已在 studio-mini 补跑完成/)).toBeTruthy()
  expect(screen.queryByRole('button', { name: /换设备/ })).toBeNull()
  view.rerender(<Flow />)
  fireEvent.click(button('每日依赖检查'))
  expect(screen.getByText(/studio-mini 已补跑每日依赖检查/)).toBeTruthy()
  expect(screen.queryByText('等设备恢复')).toBeNull()
})

test('reset ignores a late dependency rerun, and offline changes cannot mark it complete', async () => {
  vi.useFakeTimers()
  let demo!: ReturnType<typeof useDemo>
  function Read() { demo = useDemo(); return null }
  render(<Read />)
  const pending = changeSchedule('deps', 'run')
  act(() => resetDemo('offline'))
  const offline = expect(changeSchedule('deps', 'run')).rejects.toThrow('重新连接后再试')
  await act(() => vi.advanceTimersByTimeAsync(1200))
  await Promise.all([pending, offline])
  expect(demo.schedules.find((s) => s.id === 'deps')?.lastResult).toBe('missed')
  expect(demo.tasks.find((t) => t.id === 'deps')?.status).toBe('queued')
})

test('empty device page can open and close local pairing without reloading', () => {
  resetDemo('empty')
  render(<devices.Component />)
  fireEvent.click(button('接入设备'))
  expect(button('复制配对码')).toBeTruthy()
  fireEvent.click(button('收起'))
  expect(button('接入设备')).toBeTruthy()
})

test('resuming a schedule keeps its own weekday and time', async () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 27, 8))
  let demo!: ReturnType<typeof useDemo>
  function Read() { demo = useDemo(); return null }
  render(<Read />)
  act(() => resetDemo())
  const resume = changeSchedule('branch', 'resume')
  await act(() => vi.advanceTimersByTimeAsync(400))
  await resume
  expect(demo.schedules.find((s) => s.id === 'branch')?.nextRunAt).toEqual(new Date(2027, 0, 1, 18))
  expect(demo.schedules.find((s) => s.id === 'index')?.nextRunAt).toEqual(new Date(2026, 11, 28, 6))
})
