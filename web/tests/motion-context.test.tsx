import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, afterEach, test, expect, vi } from 'vitest'
import { InboxPage } from '@/components/blocks/inbox-page'
import { Upload } from '@/components/fastui/selection'
import { Slider } from '@/components/fastui/slider'
import tasks from '../gallery/screens/tasks'
import workbench from '../gallery/screens/workbench'
import integrations from '../gallery/screens/integrations'
import { Mobile } from '../gallery/ui/mobile'
import { resetDemo } from '../gallery/screens/parts/demo'
import { motionContext } from '../gallery/motion-context'
import { screenIds } from '../gallery/mobile'

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const phone = (id: string) => {
  history.replaceState(null, '', '/mobile?screen=' + id)
  render(<Mobile />)
}
beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  resetDemo()
  history.replaceState(null, '', '/screens/tasks?view=board')
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
  history.replaceState(null, '', '/')
  resetDemo()
})

test('personal priority moves preserve job state and survive a filter and a screen change', async () => {
  const user = userEvent.setup()
  const view = render(<tasks.Component />)
  await user.click(button('每日依赖检查 → 重点关注'))
  const focused = within(screen.getByRole('region', { name: '重点关注' }))
  expect(focused.getByText('测试员工 · 等设备恢复')).toBeTruthy()
  await user.click(button('筛选任务 · 全部任务'))
  await user.click(screen.getByRole('menuitemradio', { name: '已结束' }))
  expect(focused.queryByText('每日依赖检查')).toBeNull()
  expect(button('允许')).toBeTruthy()
  view.unmount()
  render(<tasks.Component />)
  expect(button('每日依赖检查 → 其他任务')).toBeTruthy()
  await user.click(button('每日依赖检查'))
  expect(location.search).toContain('task=deps')
})

test('only handled entries can be archived; undo does not issue a decision', async () => {
  const user = userEvent.setup(),
    decide = vi.fn()
  render(
    <InboxPage
      decisions={[]}
      handled={[{ id: 'a', title: '整理报告', result: '完成', time: '10:30' }]}
      onDecide={decide}
    />,
  )
  await user.click(button('归档操作 · 整理报告'))
  await user.click(button('归档'))
  expect(screen.getByText('已归档 · 整理报告')).toBeTruthy()
  await user.click(button('撤销'))
  expect(screen.getByText('完成 · 10:30')).toBeTruthy()
  expect(decide).not.toHaveBeenCalled()
})

test('favorites intersect with connection status, without authorizing or disconnecting', async () => {
  const user = userEvent.setup()
  render(<integrations.Component />)
  await user.click(button('收藏 Slack'))
  await user.click(button('只看收藏'))
  expect(button('断开 Slack')).toBeTruthy()
  expect(screen.queryByRole('button', { name: '收藏 GitHub' })).toBeNull()
  await user.click(button('收藏 Slack'))
  expect(screen.getByText('没有匹配的应用')).toBeTruthy()
  await user.click(button('查看全部应用'))
  expect(button('断开 Slack')).toBeTruthy()
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('workbench exposes completed tool output and preserves the message draft across tabs', async () => {
  const user = userEvent.setup()
  history.replaceState(null, '', '/screens/workbench')
  render(<workbench.Component />)
  const input = screen.getByRole('textbox', { name: '给员工发消息' })
  await user.type(input, '继续')
  await user.click(button('进度和验收'))
  const tool = button(/读取\s*src\/store\/notes.ts/)
  await user.click(tool)
  expect(tool.getAttribute('aria-expanded')).toBe('true')
  await user.click(screen.getByRole('tab', { name: /改动/ }))
  expect(button('复制补丁')).toBeTruthy()
  await user.click(button('对话'))
  expect(screen.getByDisplayValue('继续')).toBe(input)
})

test('every context link to a phone opens an existing mobile screen', () => {
  const mobile = Object.values(motionContext).filter((x) => x.href.startsWith('/mobile?'))
  expect(mobile.length).toBeGreaterThan(0)
  for (const x of mobile) expect(screenIds).toContain(new URL(x.href, 'https://fast-ui.com').searchParams.get('screen'))
})

test('mobile task focus does not change percentages and survives list switches', () => {
  phone('tasks')
  fireEvent.click(button('关注看板'))
  const title = button(/整理用户反馈 → 重点关注/)
  fireEvent.click(title)
  const focused = within(screen.getByRole('region', { name: '重点关注' }))
  expect(focused.getByText(/64%/)).toBeTruthy()
  fireEvent.click(button('列表'))
  fireEvent.click(button('关注看板'))
  expect(button(/整理用户反馈 → 其他任务/)).toBeTruthy()
})
test('mobile upload can cancel, retry and add a single source across a panel transition', () => {
  vi.useFakeTimers()
  phone('project')
  fireEvent.click(button('导入示例资料'))
  act(() => vi.advanceTimersByTime(141))
  expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('10')
  fireEvent.click(button('取消导入'))
  act(() => vi.advanceTimersByTime(3000))
  expect(screen.getByText('已取消')).toBeTruthy()
  fireEvent.click(button('重新导入'))
  fireEvent.click(button('对话'))
  for (let i = 0; i < 10; i++) act(() => vi.advanceTimersByTime(145))
  fireEvent.click(button('资料'))
  expect(button('Notes.md').getAttribute('aria-pressed')).toBe('true')
  fireEvent.click(button('新建对话'))
  expect(screen.getByText('+ Notes.md')).toBeTruthy()
})
test('mobile source cards and tabs remain synchronized for both directions', () => {
  phone('live')
  fireEvent.click(button('下一份资料'))
  expect(button('访谈记录').getAttribute('aria-pressed')).toBe('true')
  fireEvent.click(button('研究报告'))
  expect(screen.getByText('3 / 3')).toBeTruthy()
  fireEvent.click(button('上一份资料'))
  expect(screen.getByText('2 / 3')).toBeTruthy()
})
test('mobile voice waveform can pause, seek and hand off to thinking without background playback', () => {
  vi.useFakeTimers()
  phone('voice')
  fireEvent.click(button('模拟播放'))
  act(() => vi.advanceTimersByTime(105))
  fireEvent.click(button('暂停波形'))
  fireEvent.change(screen.getByRole('slider'), { target: { value: '500' } })
  expect(screen.getByText('0:03')).toBeTruthy()
  for (const name of ['开始语音', '允许模拟', '说完了']) fireEvent.click(button(name))
  expect(screen.queryByRole('slider')).toBeNull()
  act(() => vi.advanceTimersByTime(960))
  expect(button('结束并查看摘要')).toBeTruthy()
})
test('real progress callbacks cannot update a cancelled upload', async () => {
  const user = userEvent.setup()
  let report!: (n: number) => void
  render(
    <Upload
      label="Files"
      transfer={{
        start: 'Upload',
        cancel: 'Cancel',
        done: 'Done',
        retry: 'Retry',
        run: (_, signal, notify) =>
          new Promise((resolve) => {
            report = notify
            signal.onabort = () => resolve()
          }),
      }}
    />,
  )
  await user.upload(screen.getByLabelText('Files'), new File(['test'], 'notes.txt'))
  await user.click(button('Upload'))
  act(() => report(62))
  expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('62')
  await user.click(button('Cancel'))
  act(() => report(97))
  expect(screen.queryByRole('progressbar')).toBeNull()
})
test('slider keeps original limits, event callbacks and keyboard when stretched', () => {
  const change = vi.fn(),
    down = vi.fn()
  render(<Slider value={2} min={0} max={2} onValueChange={change} onPointerDown={down} />)
  const el = screen.getByRole('slider') as HTMLInputElement
  el.setPointerCapture = vi.fn()
  fireEvent.pointerDown(el, { button: 0, isPrimary: true, pointerId: 6 })
  fireEvent.pointerMove(el, { pointerId: 6, clientX: 300 })
  expect(down).toHaveBeenCalledOnce()
  expect(parseFloat(el.style.getPropertyValue('--fu-pull'))).toBeGreaterThan(0)
  expect(el.value).toBe('2')
  fireEvent.pointerCancel(el, { pointerId: 6 })
  expect(el.style.getPropertyValue('--fu-pull')).toBe('0px')
  fireEvent.change(el, { target: { value: 1 } })
  expect(change).toHaveBeenCalledWith(1)
})
