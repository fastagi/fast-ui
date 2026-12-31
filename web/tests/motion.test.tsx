import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { Example as Board } from '../gallery/extensions/task-board'
import { Example as Deck } from '../gallery/extensions/card-deck'
import { Example as Slider } from '../gallery/extensions/elastic-slider'
import { Example as Orb } from '../gallery/extensions/thinking-orb'
import { Example as Wave } from '../gallery/extensions/voice-wave'
import { Example as Upload } from '../gallery/extensions/upload-progress'
import { Example as Steps } from '../gallery/extensions/page-transition'
import { Example as Menu } from '../gallery/extensions/motion-menu'
import { Example as Icons } from '../gallery/extensions/motion-icon'
import { Example as Amount } from '../gallery/extensions/rolling-amount'
import { Motion } from '../gallery/ui/motion'
import { pages } from '../gallery/pages'

const down = (el: HTMLElement, x = 20) => {
  el.setPointerCapture = vi.fn()
  fireEvent.pointerDown(el, { isPrimary: true, button: 0, pointerId: 1, clientX: x, clientY: 20 })
}
const move = (el: HTMLElement, x: number) => fireEvent.pointerMove(el, { pointerId: 1, clientX: x, clientY: 20 })
const release = (el: HTMLElement, x: number) => fireEvent.pointerUp(el, { pointerId: 1, clientX: x, clientY: 20 })
test('keyboard and pointer use the same move, outside and cancelled drops are ignored', async () => {
  const user = userEvent.setup()
  const { container } = render(<Board />)
  const board = container.querySelector<HTMLElement>('.mx-board')!
  vi.spyOn(board, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 300, 200))
  const design = screen.getByText('设计').parentElement!
  down(design)
  move(design, 205)
  expect(screen.getByRole('region', { name: '已完成' }).dataset.drop).toBe('true')
  fireEvent.pointerCancel(design)
  down(design)
  release(design, 350)
  expect(screen.getByLabelText('设计 → 已完成')).toBeTruthy()
  down(design)
  move(design, 220)
  release(design, 220)
  const back = screen.getByLabelText('设计 → 待办')
  await user.click(back)
  expect(screen.getByLabelText('设计 → 已完成')).toBeTruthy()
})
test('short drags and cancellations settle without advancing, and the deck wraps', () => {
  const { container } = render(<Deck />)
  const grip = container.querySelector<HTMLElement>('.mx-pile')!
  down(grip, 160)
  move(grip, 90)
  fireEvent.pointerCancel(grip)
  down(grip, 160)
  release(grip, 140)
  expect(screen.getByRole('status').textContent).toBe('1 / 3')
  down(grip, 160)
  move(grip, 80)
  release(grip, 80)
  expect(screen.getByRole('status').textContent).toBe('2 / 3')
  fireEvent.click(screen.getByLabelText('上一张'))
  fireEvent.click(screen.getByLabelText('上一张'))
  expect(screen.getByRole('status').textContent).toBe('3 / 3')
  expect(container.querySelectorAll('.mx-sheet[inert]')).toHaveLength(2)
})
test('elastic endpoint feedback is bounded and does not change the reported value', () => {
  render(<Slider />)
  const input = screen.getByRole('slider')
  vi.spyOn(input, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 200, 40))
  down(input)
  fireEvent.change(input, { target: { value: '100' } })
  move(input, 500)
  const thumb = input.previousElementSibling as HTMLElement
  expect(thumb.style.transform).not.toContain(' + 0px')
  expect(input.getAttribute('aria-valuetext')).toBe('100%')
  fireEvent.pointerCancel(input, { pointerId: 1 })
  expect(thumb.style.transform).toContain('0px')
})
test('wave simulation stops at the end, seeks and pauses', () => {
  vi.useFakeTimers()
  try {
    render(<Wave />)
    const slider = screen.getByRole('slider') as HTMLInputElement
    fireEvent.change(slider, { target: { value: '992' } })
    fireEvent.click(screen.getByLabelText('模拟播放'))
    act(() => vi.advanceTimersByTime(110))
    expect(slider.value).toBe('1000')
    fireEvent.click(screen.getByLabelText('模拟播放'))
    expect(slider.value).toBe('0')
    fireEvent.click(screen.getByLabelText('暂停'))
    act(() => vi.advanceTimersByTime(500))
    expect(slider.value).toBe('0')
  } finally {
    vi.useRealTimers()
  }
})
test('upload can cancel with no stale completion, retry and finish', () => {
  vi.useFakeTimers()
  try {
    render(<Upload />)
    fireEvent.click(screen.getByLabelText('模拟上传'))
    act(() => vi.advanceTimersByTime(170))
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('7')
    fireEvent.click(screen.getByLabelText('取消上传'))
    act(() => vi.advanceTimersByTime(5000))
    expect(screen.getByText('已取消')).toBeTruthy()
    fireEvent.click(screen.getByLabelText('重新演示'))
    for (let i = 0; i < 20; i++) act(() => vi.advanceTimersByTime(170))
    expect(screen.getByText('模拟完成')).toBeTruthy()
  } finally {
    vi.useRealTimers()
  }
})
test('the orb and counter expose meaningful states without motion', () => {
  render(
    <>
      <Orb />
      <Amount />
    </>,
  )
  fireEvent.click(screen.getByLabelText('开始思考'))
  expect(screen.getByLabelText('结束思考')).toBeTruthy()
  fireEvent.click(screen.getByLabelText('结束思考'))
  expect(screen.getByLabelText('重置光球')).toBeTruthy()
  fireEvent.click(screen.getByLabelText('增加七项'))
  expect(screen.getByText('1,305')).toBeTruthy()
  fireEvent.click(screen.getByLabelText('减少七项'))
  expect(screen.getByText('1,298')).toBeTruthy()
})
test('forward and reverse transitions preserve the draft and isolate inactive steps', () => {
  const { container } = render(<Steps />)
  const input = screen.getByLabelText('工作区名称') as HTMLInputElement
  fireEvent.change(input, { target: { value: 'Studio 7' } })
  fireEvent.click(screen.getByLabelText('继续下一步'))
  expect(input.closest('[inert]')).toBeTruthy()
  fireEvent.click(screen.getByLabelText('返回上一步'))
  expect(screen.getByLabelText('工作区名称')).toBe(input)
  expect(input.value).toBe('Studio 7')
  expect(container.querySelectorAll('[data-scene]:not([inert])')).toHaveLength(1)
})
test('menu returns focus and animated icons replay on demand', async () => {
  const user = userEvent.setup()
  render(
    <>
      <Menu />
      <Icons />
    </>,
  )
  const trigger = screen.getByLabelText('通知方式 · 邮件通知')
  await user.click(trigger)
  await user.click(screen.getByRole('menuitemradio', { name: '桌面提醒' }))
  expect(screen.getByLabelText('通知方式 · 桌面提醒')).toBe(trigger)
  expect(document.activeElement).toBe(trigger)
  const icons = within(screen.getByRole('group', { name: '动态图标' }))
  expect(icons.getAllByRole('button')).toHaveLength(12)
  const heart = icons.getByRole('button', { name: '喜欢' })
  await user.click(heart)
  const svg = heart.querySelector('svg')
  await user.click(heart)
  expect(heart.querySelector('svg')).not.toBe(svg)
  expect(heart.getAttribute('aria-pressed')).toBe('true')
})
test('motion collection supports filtering, reset, source links and agent handoff', async () => {
  const { container } = render(<Motion />)
  expect(container.querySelectorAll('[data-demo]')).toHaveLength(16)
  const markdown = await pages.find((p) => p.path === '/motion')!.markdown!()
  expect(container.querySelectorAll('li .motion-usage')).toHaveLength(16)
  for (const a of container.querySelectorAll('li a')) {
    const href = a.getAttribute('href')!
    expect(markdown).toContain(href.startsWith('/components/') ? href + '.md' : href)
    expect(pages.some((page) => page.path === href.split('?')[0])).toBe(true)
  }
  fireEvent.click(await screen.findByLabelText('开始思考', {}, { timeout: 5000 }))
  fireEvent.click(screen.getByText('0.5×'))
  expect(screen.getByLabelText('结束思考')).toBeTruthy()
  fireEvent.click(within(screen.getByRole('group', { name: '思考光球' })).getByLabelText('重置示例'))
  expect(screen.getByLabelText('开始思考')).toBeTruthy()
  fireEvent.change(screen.getByLabelText('搜索动效'), { target: { value: 'voicewave' } })
  expect(container.querySelectorAll('[data-demo]')).toHaveLength(1)
})
