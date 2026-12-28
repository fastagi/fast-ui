import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { AgentTree, type AgentTreeNode } from '../components/fastui/agent-tree'
import { ContextMeter } from '../components/fastui/context-meter'
import { formatDuration } from '../components/fastui/elapsed'
import { LogStream, type LogLine } from '../components/fastui/log-stream'
import { RunControls, type RunStatus } from '../components/fastui/run-controls'
import { RunTimeline, useRunReplay, type RecordedStep } from '../components/fastui/run-timeline'
import { ToolActivity, type ToolCall } from '../components/fastui/tool-activity'

afterEach(() => vi.useRealTimers())

describe('RunTimeline replay', () => {
  const recorded: RecordedStep[] = [
    { id: 'a', title: '读代码' },
    { id: 'b', title: '装依赖', needsPerson: true },
    { id: 'c', title: '跑测试' },
  ]
  function Replay() {
    const { allow, ...replay } = useRunReplay(recorded, { stepMs: 1000 })
    return <RunTimeline {...replay} steps={replay.steps.map((s) => (s.status === 'waiting' ? { ...s, content: <button onClick={allow}>允许</button> } : s))} />
  }
  const current = () => document.querySelector('[aria-current="step"]')?.textContent
  const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms))
  const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
  beforeEach(() => { vi.useFakeTimers() })

  test('stops at the step that needs a person until it is allowed, then finishes', () => {
    render(<Replay />)
    click('播放')
    tick(1000)
    expect(current()).toContain('装依赖')
    expect(screen.getByRole('status').textContent).toBe('等你处理')
    tick(20_000)
    expect(current()).toContain('装依赖')
    expect((screen.getByRole('button', { name: '播放' }) as HTMLButtonElement).disabled).toBe(true)
    click('允许')
    expect(current()).toContain('跑测试')
    tick(1000)
    expect(screen.getByRole('status').textContent).toBe('已完成')
    click('重播')
    expect(current()).toContain('读代码')
  })

  test('pause holds the step and scrubbing reaches any step without resuming', () => {
    render(<Replay />)
    click('播放')
    tick(500)
    click('暂停')
    tick(5000)
    expect(current()).toContain('读代码')
    click('播放')
    fireEvent.change(screen.getByRole('slider'), { target: { value: '2' } })
    tick(5000)
    expect(current()).toContain('跑测试')
    fireEvent.change(screen.getByRole('slider'), { target: { value: '0' } })
    expect(current()).toContain('读代码')
  })
})

describe('ToolActivity', () => {
  const call = (over: Partial<ToolCall> = {}): ToolCall => ({ id: '1', kind: 'execute', target: 'pnpm test', status: 'done', output: '结果', ...over })
  const row = (name = /pnpm test/) => screen.getByRole('button', { name })
  const isOpen = () => row().getAttribute('aria-expanded') === 'true'

  test('a failure opens by itself, and stays closed once a person closes it', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<ToolActivity calls={[call({ status: 'running' })]} />)
    expect(isOpen()).toBe(false)
    await user.click(row())
    await user.click(row())
    rerender(<ToolActivity calls={[call({ status: 'failed' })]} />)
    expect(isOpen()).toBe(true)
    await user.click(row())
    rerender(<ToolActivity calls={[call({ status: 'failed', durationMs: 10 }), call({ id: '2', target: 'next' })]} />)
    expect(isOpen()).toBe(false)
  })

  test('a row opened by hand stays open when it succeeds', async () => {
    const { rerender } = render(<ToolActivity calls={[call({ status: 'running' })]} />)
    await userEvent.click(row())
    rerender(<ToolActivity calls={[call()]} />)
    expect(isOpen()).toBe(true)
  })

  test('copies the exact output', async () => {
    const user = userEvent.setup()
    render(<ToolActivity calls={[call({ status: 'failed', input: 'in', output: 'a\n  b' })]} />)
    await user.click(screen.getByRole('button', { name: '复制输出' }))
    expect(await navigator.clipboard.readText()).toBe('a\n  b')
    expect(screen.getByRole('button', { name: '已复制输出' })).toBeTruthy()
  })

  test('keeps old rows when the connection fails and offers a retry', async () => {
    const retry = vi.fn()
    render(<ToolActivity calls={[call()]} connection="failed" onRetry={retry} />)
    expect(row()).toBeTruthy()
    expect(screen.getByRole('status').textContent).toContain('已断开')
    await userEvent.click(screen.getByRole('button', { name: '重新连接' }))
    expect(retry).toHaveBeenCalledOnce()
  })

  test('the running timer ticks', () => {
    vi.useFakeTimers()
    render(<ToolActivity calls={[call({ status: 'running', startedAt: Date.now() - 58_000 })]} />)
    expect(screen.getByRole('timer').textContent).toBe('58s')
    act(() => vi.advanceTimersByTime(3000))
    expect(screen.getByRole('timer').textContent).toBe('1m 01s')
  })
})

describe('LogStream', () => {
  const make = (n: number): LogLine[] => Array.from({ length: n }, (_, i) => ({ id: i, text: `line ${i}` }))
  /** jsdom has no layout: 20px per line in a 100px box. */
  function mount(n: number) {
    const view = render(<LogStream lines={make(n)} live />)
    const box = screen.getByRole('log')
    let count = n
    let top = 0
    Object.defineProperties(box, {
      scrollHeight: { get: () => count * 20 },
      clientHeight: { get: () => 100 },
      scrollTop: { get: () => top, set: (v: number) => { top = Math.max(0, Math.min(v, count * 20 - 100)) } },
    })
    const show = (next: number) => { count = next; view.rerender(<LogStream lines={make(next)} live />) }
    show(n)
    return { box, show }
  }

  test('follows the tail', () => {
    const { box, show } = mount(20)
    expect(box.scrollTop).toBe(300)
    show(30)
    expect(box.scrollTop).toBe(500)
    expect(screen.queryByRole('button')).toBeNull()
  })

  test('never moves a reader who scrolled up, and jumps back on request', async () => {
    const { box, show } = mount(20)
    box.scrollTop = 100
    fireEvent.scroll(box)
    show(23)
    expect(box.scrollTop).toBe(100)
    await userEvent.click(screen.getByRole('button', { name: /多了 3 行/ }))
    expect(box.scrollTop).toBe(360)
    expect(document.activeElement).toBe(box)
    show(30)
    expect(box.scrollTop).toBe(500)
  })

  test('a line that lands before the scroll event does not pull the reader down', () => {
    const { box, show } = mount(20)
    box.scrollTop = 100
    show(21)
    expect(box.scrollTop).toBe(100)
    expect(screen.getByRole('button', { name: /跳到最新/ })).toBeTruthy()
  })
})

describe('RunControls', () => {
  const button = (name: string) => screen.getByRole('button', { name })

  test('pauses and resumes', async () => {
    function Demo() {
      const [status, setStatus] = useState<RunStatus>('running')
      return <RunControls status={status} onPause={() => setStatus('paused')} onResume={() => setStatus('running')} />
    }
    render(<Demo />)
    await userEvent.click(button('暂停'))
    expect(screen.getByRole('status').textContent).toBe('已暂停')
    await userEvent.click(button('继续'))
    expect(screen.getByRole('status').textContent).toBe('运行中')
  })

  test('stops only after confirming, and Escape backs out', async () => {
    const user = userEvent.setup()
    const stop = vi.fn()
    render(<RunControls status="running" onStop={stop} />)
    await user.click(button('终止'))
    expect(stop).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(button('先不终止'))
    await user.keyboard('{Escape}')
    expect(document.activeElement).toBe(button('终止'))
    await user.click(button('终止'))
    await user.click(button('终止运行'))
    expect(stop).toHaveBeenCalledOnce()
  })

  test('drops the open question when the run ends by itself', async () => {
    const { rerender } = render(<RunControls status="running" onStop={() => {}} />)
    await userEvent.click(button('终止'))
    rerender(<RunControls status="succeeded" onStop={() => {}} />)
    expect(screen.queryByRole('button')).toBeNull()
    rerender(<RunControls status="running" onStop={() => {}} />)
    expect(screen.queryByRole('button', { name: '终止运行' })).toBeNull()
  })
})

describe('AgentTree', () => {
  const nodes: AgentTreeNode[] = [
    { id: 'r', title: '根', status: 'running', children: [
      { id: 'a', title: '甲', status: 'running', children: [{ id: 'a1', title: '甲一', status: 'waiting' }] },
      { id: 'b', title: '乙', status: 'queued' },
    ] },
  ]
  const focused = () => document.activeElement?.querySelector('[title]')?.textContent
  const item = (title: string) => screen.getByTitle(title).closest('li')!

  test('arrow keys walk, close and open branches', async () => {
    const user = userEvent.setup()
    render(<AgentTree nodes={nodes} />)
    await user.tab()
    expect(focused()).toBe('根')
    await user.keyboard('{ArrowRight}')
    expect(focused()).toBe('甲')
    await user.keyboard('{ArrowLeft}')
    expect(focused()).toBe('甲')
    expect(item('甲').getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByTitle('甲一')).toBeNull()
    expect(within(item('甲')).getByText('1 个等你')).toBeTruthy()
    await user.keyboard('{ArrowDown}')
    expect(focused()).toBe('乙')
    await user.keyboard('{ArrowUp}{ArrowRight}{ArrowRight}')
    expect(focused()).toBe('甲一')
    expect(item('甲一').getAttribute('aria-level')).toBe('3')
    await user.keyboard('{ArrowLeft}{End}')
    expect(focused()).toBe('乙')
    await user.keyboard('{Home}')
    expect(focused()).toBe('根')
    expect(document.querySelectorAll('li[tabindex="0"]')).toHaveLength(1)
  })

  test('Enter selects when onSelect is given and does not close the branch', async () => {
    const select = vi.fn()
    const user = userEvent.setup()
    render(<AgentTree nodes={nodes} onSelect={select} />)
    await user.tab()
    await user.keyboard('{Enter}')
    expect(select).toHaveBeenCalledWith(nodes[0])
    expect(screen.getByTitle('甲')).toBeTruthy()
  })
})

test('ContextMeter says full only when it is full, and survives a zero limit', () => {
  const meter = (tokens: number, limit: number) => <ContextMeter limit={limit} segments={[{ label: '已用', tokens }]} />
  const { rerender } = render(meter(199_900, 200_000))
  expect(screen.getByRole('meter').getAttribute('aria-valuenow')).toBe('99')
  expect(screen.getByText('快满了')).toBeTruthy()
  rerender(meter(230_000, 200_000))
  expect(screen.getByText('已满')).toBeTruthy()
  expect(screen.getByRole('meter').getAttribute('aria-valuenow')).toBe('100')
  rerender(meter(0, 0))
  expect(screen.getByText('0%')).toBeTruthy()
})

test('durations read naturally', () => {
  expect([0, 40, 4200, 48_000, 59_999, 123_000, 3_900_000].map(formatDuration)).toEqual(['0.0s', '40ms', '4.2s', '48s', '59s', '2m 03s', '1h 05m'])
})

test.each(['paused', 'cancelled'] as const)('a %s step and its tool show a frozen duration instead of live activity', (status) => {
  render(<>
    <RunTimeline steps={[{ id: 'test', title: '测试', status, startedAt: Date.now() - 10000, durationMs: 2100 }]} />
    <ToolActivity calls={[{ id: 'test', kind: 'execute', target: 'test', status, startedAt: Date.now() - 10000, durationMs: 2100 }]} />
  </>)
  expect(screen.queryAllByRole('timer')).toHaveLength(0)
  expect(screen.getAllByText(/2\.1s/)).toHaveLength(2)
  expect(screen.getAllByText(status === 'paused' ? '已暂停' : '已终止')).toHaveLength(2)
  expect(document.querySelectorAll('[aria-current=step]')).toHaveLength(status === 'paused' ? 1 : 0)
})
