import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { AsyncAction, SwipeArchive } from '@/components/fastui/interaction'
import { Example as Trace } from '../gallery/extensions/trace-disclosure'
import { Example as Choice } from '../gallery/extensions/sliding-choice'
import { Example as Mark } from '../gallery/extensions/bookmark-action'
import { Example as Chart } from '../gallery/extensions/metric-scrubber'
import { library } from '../gallery/library'

test('each motion sample uses its own live source and copyable usage', () => {
  const demos = library.filter((row) => row.kind === 'motion')
  expect(demos).toHaveLength(16)
  for (const row of demos) {
    if (row.kind !== 'motion') throw Error()
    expect(row.item.doc?.source).toBe(row.item.module.id)
    expect(row.item.doc?.code({} as never, 'en')).toContain('en = true')
  }
})

test('async action ignores double submissions, recovers after failure and resets on success', async () => {
  vi.useFakeTimers()
  try {
    const run = vi.fn<() => Promise<void>>().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce()
    render(<AsyncAction run={run} labels={{ idle: 'Save', pending: 'Saving', done: 'Saved', retry: 'Retry' }} />)
    const button = screen.getByRole('button', { name: 'Save' })
    fireEvent.click(button)
    fireEvent.click(button)
    expect(run).toHaveBeenCalledTimes(1)
    expect(button.getAttribute('aria-busy')).toBe('true')
    await act(async () => {})
    expect(screen.getByRole('button', { name: 'Retry' })).toBe(button)
    await act(async () => {
      fireEvent.click(button)
    })
    expect(screen.getByRole('button', { name: 'Saved' })).toBe(button)
    act(() => vi.advanceTimersByTime(1800))
    expect(screen.getByRole('button', { name: 'Save' })).toBe(button)
  } finally {
    vi.useRealTimers()
  }
})

const archive = (change = vi.fn()) => (
  <SwipeArchive
    title="Draft"
    subtitle="Review"
    labels={{ archive: 'Archive', reveal: 'Actions', archived: 'Archived', undo: 'Undo' }}
    onChange={change}
  />
)
test('swiping only reveals the action, cancellation and vertical scrolling keep the row closed', () => {
  const change = vi.fn()
  render(archive(change))
  const grip = screen.getByText('Draft').parentElement!
  grip.setPointerCapture = vi.fn()
  const toggle = screen.getByLabelText('Actions')
  for (const [x, y, cancel] of [
    [100, 180, true],
    [100, 180, false],
    [160, 40, false],
    [80, 40, true],
    [80, 40, false],
  ] as const) {
    fireEvent.pointerDown(grip, { button: 0, pointerId: 1, clientX: 180, clientY: 40 })
    fireEvent.pointerMove(grip, { pointerId: 1, clientX: x, clientY: y })
    if (cancel) fireEvent.pointerCancel(grip, { pointerId: 1 })
    else fireEvent.pointerUp(grip, { pointerId: 1, clientX: x, clientY: y })
    expect(toggle.getAttribute('aria-expanded')).toBe(String(!cancel && x === 80))
  }
  expect(change).not.toHaveBeenCalled()
})
test('keyboard can reveal, cancel, archive and restore the row', async () => {
  const user = userEvent.setup(),
    change = vi.fn()
  render(archive(change))
  await user.tab()
  await user.keyboard('{Enter}{Escape}')
  expect(screen.getByLabelText('Actions').getAttribute('aria-expanded')).toBe('false')
  await user.keyboard('{Enter}{Tab}{Enter}')
  expect(change).toHaveBeenLastCalledWith(true)
  await user.click(screen.getByText('Undo'))
  expect(change).toHaveBeenLastCalledWith(false)
})
test('disclosure exposes only visible details and toggle exposes state', async () => {
  const user = userEvent.setup()
  render(
    <>
      <Trace />
      <Mark />
    </>,
  )
  expect(screen.queryByRole('list')).toBeNull()
  await user.click(screen.getByRole('button', { name: /检查通过/ }))
  expect(screen.getAllByRole('listitem')).toHaveLength(3)
  await user.click(screen.getByRole('button', { name: /检查通过/ }))
  expect(screen.queryByRole('list')).toBeNull()
  await user.click(screen.getByRole('button', { name: '收藏设计' }))
  expect(screen.getByRole('button', { name: '收藏设计' }).getAttribute('aria-pressed')).toBe('true')
})
test('slider and segmented choices use native keyboard actions', async () => {
  const user = userEvent.setup()
  render(
    <>
      <Chart />
      <Choice />
    </>,
  )
  const slider = screen.getByRole('slider')
  fireEvent.change(slider, { target: { value: '4' } })
  expect(slider.getAttribute('aria-valuetext')).toBe('04:00 34')
  await user.click(screen.getByRole('radio', { name: '周' }))
  await user.keyboard('{ArrowRight}')
  expect((screen.getByRole('radio', { name: '月' }) as HTMLInputElement).checked).toBe(true)
})
