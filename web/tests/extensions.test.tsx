import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { test, expect, vi } from 'vitest'
import { Table, Calendar, Highlight } from '@/components/fastui/records'
import { AutoComplete, ArrayField, Cascader, Transfer, Upload, Switch, PinCode } from '@/components/fastui/selection'
import { Sidebar, Resizable } from '@/components/fastui/arrangement'
import { ChatInput } from '@/components/fastui/conversation'
import { SideSheet, HotKeys } from '@/components/fastui/layers'
import { Carousel, MotionClip, scaleKeyframes } from '@/components/fastui/visuals'
import { ToastProvider, useToast } from '@/components/fastui/toast'
import { ButtonSheet } from '../gallery/ui/button-sheet'
import { entries } from '../gallery/catalog'
import { library } from '../gallery/library'

test('original extension routes are distinct and export the example they render', () => {
  const rows = library.filter((row) => row.kind === 'extensions')
  expect(rows.length).toBeGreaterThan(0)
  for (const row of rows) {
    if (row.kind !== 'extensions') throw Error()
    expect(row.item.doc?.source).toBe(row.item.module.id)
    expect(row.item.doc?.code({} as never, 'en')).not.toContain('en = false')
  }
  expect(new Set(entries.map((e) => e.slug)).size).toBe(entries.length)
})
test('numeric sorting keeps selected IDs and cycles back to source order', async () => {
  const user = userEvent.setup()
  const change = vi.fn()
  const rows = [
    { id: 'one', n: 10 },
    { id: 'two', n: 2 },
    { id: 'three', n: 12 },
  ]
  render(
    <Table
      rows={rows}
      columns={[{ title: 'Count', key: 'n' }]}
      caption="Projects"
      selectable
      onSelectionChange={change}
    />,
  )
  const sort = screen.getByRole('button', { name: 'Count' })
  await user.click(screen.getByLabelText('one'))
  expect((screen.getByLabelText('Projects') as HTMLInputElement).indeterminate).toBe(true)
  await user.click(sort)
  const ordered = () =>
    screen
      .getAllByRole('checkbox')
      .slice(1)
      .map((n) => n.getAttribute('aria-label'))
  expect(ordered()).toEqual(['two', 'one', 'three'])
  expect((screen.getByLabelText('one') as HTMLInputElement).checked).toBe(true)
  await user.click(sort)
  expect(ordered()).toEqual(['three', 'one', 'two'])
  await user.click(sort)
  expect(ordered()).toEqual(rows.map((r) => r.id))
  await user.click(screen.getByLabelText('Projects'))
  expect(change).toHaveBeenLastCalledWith(['one', 'two', 'three'])
})
test('calendar navigates across years and supports leap days', async () => {
  const user = userEvent.setup(),
    select = vi.fn()
  render(<Calendar initial={new Date(2023, 11, 31)} locale="en-US" onChange={select} />)
  for (const name of ['January 2024', 'February 2024', 'February 29, 2024'])
    await user.click(screen.getByRole('button', { name }))
  expect(select).toHaveBeenCalledWith(new Date(2024, 1, 29))
})
test('literal highlighting handles special characters without evaluating them', () => {
  const { container } = render(<Highlight text="(a.*) a.**" query="a.*" />)
  expect(container.querySelectorAll('mark')).toHaveLength(2)
})
test('autocomplete respects composition and keyboard dismissal', async () => {
  const user = userEvent.setup()
  render(<AutoComplete label="Find" options={['Atlas', 'Aurora', 'Cloud']} />)
  const input = screen.getByRole('combobox') as HTMLInputElement
  await user.type(input, 'a{ArrowDown}')
  fireEvent.keyDown(input, { key: 'Enter', isComposing: true })
  expect(input.value).toBe('a')
  await user.keyboard('{ArrowDown}{Enter}')
  expect(input.value).toBe('Aurora')
  expect(screen.queryByRole('listbox')).toBeNull()
  await user.click(input)
  await user.keyboard('{Escape}')
  expect(input.getAttribute('aria-expanded')).toBe('false')
})
test('changing parent clears children and reports a new path', async () => {
  const user = userEvent.setup(),
    change = vi.fn()
  render(
    <Cascader options={[{ label: 'A', children: [{ label: 'X' }] }, { label: 'B' }]} label="Path" onChange={change} />,
  )
  await user.selectOptions(screen.getByLabelText('Path 1'), 'A')
  await user.selectOptions(screen.getByLabelText('Path 2'), 'X')
  expect(change).toHaveBeenLastCalledWith(['A', 'X'])
  await user.selectOptions(screen.getByLabelText('Path 1'), 'B')
  expect(change).toHaveBeenLastCalledWith(['B'])
  expect(screen.queryByLabelText('Path 2')).toBeNull()
})
test('transfer and repeated form fields preserve item identity', async () => {
  const user = userEvent.setup(),
    change = vi.fn()
  render(
    <>
      <Transfer items={['A', 'B']} labels={['Left', 'Right']} onChange={change} />
      <ArrayField name="user" label="User" add="Add" />
    </>,
  )
  await user.click(screen.getByLabelText('Right A'))
  expect(change).toHaveBeenLastCalledWith(['A'])
  await user.click(screen.getByLabelText('Left A'))
  expect(change).toHaveBeenLastCalledWith([])
  await user.click(screen.getByText('Add'))
  await user.type(screen.getByLabelText('User 2'), 'Atlas')
  await user.click(screen.getByLabelText('− User 1'))
  expect((screen.getByLabelText('User 1') as HTMLInputElement).value).toBe('Atlas')
})
test('file staging is reversible and PIN input keeps leading zeros', async () => {
  const user = userEvent.setup(),
    change = vi.fn(),
    complete = vi.fn()
  render(
    <>
      <Upload label="Files" onChange={change} />
      <PinCode label="Code" onComplete={complete} />
    </>,
  )
  const file = new File(['ok'], 'a.txt', { type: 'text/plain' })
  await user.upload(screen.getByLabelText('Files'), file)
  expect(change).toHaveBeenLastCalledWith([file])
  await user.click(screen.getByText('a.txt'))
  expect(change).toHaveBeenLastCalledWith([])
  await user.type(screen.getByLabelText('Code'), '0a12345')
  expect(complete).toHaveBeenCalledWith('012345')
})
test('the drawer traps and returns keyboard focus', async () => {
  const user = userEvent.setup()
  render(
    <SideSheet label="Details" closeLabel="Close" title="Options">
      <Switch label="Sync" />
    </SideSheet>,
  )
  const trigger = screen.getByText('Details').closest('button')
  await user.click(trigger!)
  const input = within(screen.getByRole('dialog')).getByRole('switch') as HTMLInputElement
  await user.click(input)
  expect(input.checked).toBe(true)
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(trigger)
})
test('shortcuts stay scoped, and composition does not submit chat', async () => {
  const user = userEvent.setup(),
    run = vi.fn(),
    send = vi.fn()
  render(
    <>
      <HotKeys shortcut="K" onTrigger={run}>
        Focus
      </HotKeys>
      <ChatInput label="Compose" send="Send" onSend={send} />
    </>,
  )
  await user.tab()
  await user.keyboard('k')
  expect(run).toHaveBeenCalledTimes(1)
  const input = screen.getByLabelText('Compose')
  await user.type(input, 'ok')
  fireEvent.keyDown(input, { key: 'Enter', isComposing: true })
  expect(send).not.toHaveBeenCalled()
  await user.keyboard('{Enter}')
  expect(send).toHaveBeenCalledWith('ok')
  expect(run).toHaveBeenCalledTimes(1)
})
test('resize and carousel have bounded keyboard controls and wrap only slides', () => {
  render(
    <>
      <Resizable label="Panel" first="Left" second="Right" />
      <Carousel label="Slides" slides={['One', 'Two']} />
    </>,
  )
  const divider = screen.getByRole('separator')
  for (let i = 0; i < 20; i++) fireEvent.keyDown(divider, { key: 'ArrowRight' })
  expect(divider.getAttribute('aria-valuenow')).toBe('80')
  fireEvent.keyDown(screen.getByLabelText('Slides'), { key: 'ArrowLeft' })
  expect(screen.getByText('Two')).toBeTruthy()
})
test('reduced motion skips animations', () => {
  const media = vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList)
  try {
    render(
      <MotionClip label="Play" frames={[]}>
        Cue
      </MotionClip>,
    )
    fireEvent.click(screen.getByRole('button'))
    expect(media).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')
  } finally {
    media.mockRestore()
  }
})
test('semantic action styles expose every weight without removing the legacy examples', () => {
  const { container } = render(<ButtonSheet en={false} />)
  for (const key of ['success', 'warning', 'danger']) {
    const variants = Array.from(container.querySelectorAll('[data-fu-tone="' + key + '"]'), (n) =>
      n.getAttribute('data-fu-variant'),
    )
    expect(variants).toEqual(['primary', 'soft', 'secondary', 'ghost'])
  }
})
test('a zero-duration notice stays available until dismissed', () => {
  function Show() {
    const api = useToast()
    return <button onClick={() => api.show({ message: 'Report ready', duration: 0 })}>Show</button>
  }
  vi.useFakeTimers()
  try {
    render(
      <ToastProvider closeLabel="Close">
        <Show />
      </ToastProvider>,
    )
    fireEvent.click(screen.getByText('Show'))
    act(() => vi.advanceTimersByTime(60000))
    expect(screen.getByText('Report ready')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByText('Report ready')).toBeNull()
  } finally {
    vi.useRealTimers()
  }
})
test('sidebar retains the current page when reopened', async () => {
  const user = userEvent.setup()
  render(<Sidebar label="Team" items={[{ name: 'Inbox' }, { name: 'Projects' }]} />)
  await user.click(screen.getByText('Projects'))
  await user.click(screen.getByText('Team'))
  await user.click(screen.getByText('Team'))
  expect(screen.getByText('Projects').getAttribute('aria-current')).toBe('page')
})

test('scale tracks preserve duration and reject invalid key order', () => {
  const track = scaleKeyframes(
    {
      a: 1,
      k: [
        { t: 10, s: [100, 100] },
        { t: 15, s: [125, 80] },
        { t: 30, s: [100, 100] },
      ],
    },
    40,
  )
  expect(track.duration).toBe(500)
  expect(track.frames[1]).toMatchObject({ offset: 0.25, transform: 'scale(1.25,0.8)' })
  expect(() =>
    scaleKeyframes(
      {
        a: 1,
        k: [
          { t: 2, s: [1, 1] },
          { t: 2, s: [1, 1] },
        ],
      },
      24,
    ),
  ).toThrow()
})

test('upload can cancel, retry and ignore a late response from an earlier request', async () => {
  const user = userEvent.setup()
  let finish!: () => void
  const run = vi
    .fn<(_files: File[], signal: AbortSignal) => Promise<void>>()
    .mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve
        }),
    )
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce()
  render(<Upload label="Files" transfer={{ run, start: 'Start', retry: 'Retry', cancel: 'Cancel', done: 'Done' }} />)
  await user.upload(screen.getByLabelText('Files'), new File(['test'], 'report.txt'))
  await user.click(screen.getByText('Start'))
  await user.click(screen.getByText('Cancel'))
  expect(run.mock.calls[0][1].aborted).toBe(true)
  await user.click(screen.getByText('Start'))
  await act(async () => finish())
  await user.click(screen.getByText('Retry'))
  expect(screen.getByText('Done')).toBeTruthy()
})
test('tool configuration returns selected names without requesting network access', async () => {
  const { ToolSettings } = await import('@/components/fastui/conversation')
  const user = userEvent.setup(),
    save = vi.fn()
  render(<ToolSettings name="Studio" tools={['list']} endpoint="invalid" onConfigure={save} />)
  const button = screen.getByRole('button') as HTMLButtonElement
  expect(button.disabled).toBe(true)
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'https://tools.example.com/mcp' } })
  await user.click(screen.getByRole('switch'))
  await user.click(button)
  expect(save).toHaveBeenCalledWith({ endpoint: 'https://tools.example.com/mcp', enabled: ['list'] })
})
