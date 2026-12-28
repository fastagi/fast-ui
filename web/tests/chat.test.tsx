import { act, createEvent, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { Composer } from '@/components/fastui/composer'
import { MarkdownBlock } from '@/components/fastui/markdown-block'
import { Message, MessageList } from '@/components/fastui/message'
import messageDoc from '../gallery/docs/message'

const people = [{ id: 'a', name: '前端员工', keywords: 'qianduan' }, { id: 'b', name: '产品员工' }, { id: 'c', name: '测试员工' }]
const commands = [{ name: '计划', keywords: 'plan' }, { name: '验收' }]
const box = () => screen.getByRole('textbox') as HTMLTextAreaElement

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() })

test('Enter sends once and clears, Shift+Enter breaks the line, blank text does not send', async () => {
  const user = userEvent.setup(), onSend = vi.fn()
  render(<Composer onSend={onSend} />)
  await user.type(box(), '  {Enter}')
  expect(onSend).not.toHaveBeenCalled()
  await user.clear(box())
  await user.type(box(), '第一行{Shift>}{Enter}{/Shift}第二行{Enter}')
  expect(onSend.mock.calls).toEqual([['第一行\n第二行']])
  expect(box().value).toBe('')
})

test('Enter that confirms an input method never sends or picks', async () => {
  const user = userEvent.setup(), onSend = vi.fn()
  render(<Composer onSend={onSend} people={people} />)
  await user.type(box(), '修一下 @')
  for (const init of [{ key: 'Enter', isComposing: true }, { key: 'Enter', keyCode: 229 }]) {
    const event = createEvent.keyDown(box(), init)
    fireEvent(box(), event)
    expect(event.defaultPrevented).toBe(false)
  }
  expect(onSend).not.toHaveBeenCalled()
  expect(box().value).toBe('修一下 @')
})

test('@ menu filters, wraps with arrows, inserts at the caret and does not send', async () => {
  const user = userEvent.setup(), onSend = vi.fn()
  render(<Composer onSend={onSend} people={people} />)
  await user.type(box(), '请@')
  expect(screen.getAllByRole('option')).toHaveLength(3)
  await user.keyboard('{ArrowUp}')
  const last = screen.getByRole('option', { selected: true })
  expect(last.textContent).toContain('测试员工')
  expect(box().getAttribute('aria-activedescendant')).toBe(last.id)
  await user.keyboard('qian')
  expect(screen.getAllByRole('option')).toHaveLength(1)
  await user.keyboard('{Enter}看一下')
  expect(box().value).toBe('请@前端员工 看一下')
  expect(onSend).not.toHaveBeenCalled()
  await user.clear(box())
  await user.type(box(), 'a@')
  expect(screen.queryByRole('listbox')).toBeNull()
})

test('Escape closes the menu and keeps the text; / works by click and only at the start', async () => {
  const user = userEvent.setup(), onSend = vi.fn()
  render(<Composer onSend={onSend} commands={commands} />)
  await user.type(box(), '/')
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('listbox')).toBeNull()
  expect(box().value).toBe('/')
  await user.clear(box())
  await user.type(box(), '/pl')
  await user.click(screen.getByRole('option'))
  expect(box().value).toBe('/计划 ')
  expect(document.activeElement).toBe(box())
  await user.type(box(), '/')
  expect(screen.queryByRole('listbox')).toBeNull()
  await user.keyboard('{Enter}')
  expect(onSend).toHaveBeenCalledWith('/计划 /')
})

test('a failed send keeps the text and the same button retries', async () => {
  const user = userEvent.setup()
  const onSend = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(undefined)
  render(<Composer onSend={onSend} />)
  await user.type(box(), '修一下{Enter}')
  const retry = await screen.findByRole('button', { name: '重试发送' })
  expect(box().value).toBe('修一下')
  expect(screen.getByRole('status').textContent).toContain('没发出去')
  await user.click(retry)
  await waitFor(() => expect(box().value).toBe(''))
  expect(onSend).toHaveBeenCalledTimes(2)
})

test('missing details are mentioned but never block', async () => {
  const user = userEvent.setup(), onSend = vi.fn()
  render(<Composer onSend={onSend} check={(t) => (t.length < 6 ? '说具体一点' : undefined)} />)
  await user.type(box(), '改改')
  expect(screen.getByText('说具体一点')).toBeTruthy()
  await user.keyboard('{Enter}')
  expect(onSend).toHaveBeenCalledWith('改改')
})

test('while busy the one button stops, and Enter only sends when queueing is allowed', async () => {
  const user = userEvent.setup(), onSend = vi.fn(), onStop = vi.fn()
  const { rerender } = render(<Composer onSend={onSend} onStop={onStop} />)
  const button = screen.getByRole('button', { name: '发送' })
  rerender(<Composer onSend={onSend} onStop={onStop} busy />)
  expect(screen.getByRole('button', { name: '停止回复' })).toBe(button)
  await user.type(box(), '再补一句{Enter}')
  expect(onSend).not.toHaveBeenCalled()
  expect(onStop).not.toHaveBeenCalled()
  expect(box().value).toBe('再补一句')
  await user.click(button)
  expect(onStop).toHaveBeenCalledOnce()
  rerender(<Composer onSend={onSend} onStop={onStop} busy queueWhileBusy />)
  await user.type(box(), '{Enter}')
  expect(onSend).toHaveBeenCalledWith('再补一句')
})

test('attachments can be removed, and can be sent without text', async () => {
  const user = userEvent.setup(), onSend = vi.fn(), onRemove = vi.fn()
  render(<Composer onSend={onSend} attachments={[{ id: 'f1', name: '截图.png' }]} onRemoveAttachment={onRemove} />)
  await user.click(screen.getByRole('button', { name: '移除 截图.png' }))
  expect(onRemove).toHaveBeenCalledWith('f1')
  await user.click(screen.getByRole('button', { name: '发送' }))
  expect(onSend).toHaveBeenCalledWith('')
})

test('a stopped message keeps its text and cards, and drops the caret', () => {
  const { container, rerender } = render(<Message author="agent" status="streaming" text="写到一半" />)
  expect(container.querySelector('[data-caret]')).toBeTruthy()
  rerender(<Message author="agent" status="stopped" text="写到一半"><button>看改动</button></Message>)
  expect(container.querySelector('[data-caret]')).toBeNull()
  expect(screen.getByText('写到一半')).toBeTruthy()
  expect(screen.getByText('你停止了这条回复')).toBeTruthy()
  expect(screen.getByRole('button', { name: '看改动' })).toBeTruthy()
})

test('new text follows the reader at the bottom and leaves a reader who scrolled up alone', async () => {
  let grow = () => {}
  vi.stubGlobal('ResizeObserver', class { constructor(callback: () => void) { grow = callback } observe() {} disconnect() {} })
  const view = render(<MessageList jumpKey={1}>内容</MessageList>)
  const log = screen.getByRole('log')
  let height = 1000
  Object.defineProperties(log, { scrollHeight: { get: () => height }, clientHeight: { value: 400 } })
  const scrollTo = (top: number) => { log.scrollTop = top; fireEvent.scroll(log) }

  scrollTo(600)
  height = 1200
  act(() => grow())
  expect(log.scrollTop).toBe(1200)
  scrollTo(800)
  scrollTo(300)
  height = 1500
  act(() => grow())
  expect(log.scrollTop).toBe(300)
  await userEvent.click(screen.getByRole('button', { name: '回到最新' }))
  expect(log.scrollTop).toBe(1500)
  scrollTo(200)
  view.rerender(<MessageList jumpKey={2}>内容</MessageList>)
  expect(log.scrollTop).toBe(1500)
})

test('the message demo streams, stops midway and can go again', () => {
  vi.useFakeTimers()
  render(<>{messageDoc.render({ name: '前端员工', status: 'done', time: false, card: false } as never)}</>)
  fireEvent.change(box(), { target: { value: '窄屏也看看' } })
  fireEvent.keyDown(box(), { key: 'Enter' })
  act(() => { vi.advanceTimersByTime(350) })
  const reply = () => within(screen.getAllByRole('article').at(-1)!)
  expect(reply().getByText(/收到补充要求/)).toBeTruthy()
  expect(reply().queryByText(/找到了：完成状态/)).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: '停止回复' }))
  const partial = screen.getAllByRole('article').at(-1)!.textContent
  act(() => { vi.advanceTimersByTime(20000) })
  expect(screen.getAllByRole('article').at(-1)!.textContent).toBe(partial)
  expect(reply().getByText('你停止了这条回复')).toBeTruthy()
  fireEvent.change(box(), { target: { value: '继续' } })
  fireEvent.keyDown(box(), { key: 'Enter' })
  act(() => { vi.advanceTimersByTime(20000) })
  expect(reply().getByText('验收').tagName).toBe('STRONG')
})

test('markdown renders the supported syntax, with lists that keep their numbers', () => {
  const { container } = render(<MarkdownBlock text={'# 标题\n正文 **粗 `x`** 和 [文档](/docs)\n\n1. 一\n   - 子项\n2. 二\n\n```ts\nconst a = "**b**"\n```\n\n3. 三'} />)
  expect(screen.getByRole('heading', { name: '标题' })).toBeTruthy()
  expect(container.querySelector('strong code')!.textContent).toBe('x')
  expect(screen.getByRole('link', { name: '文档' }).getAttribute('href')).toBe('/docs')
  expect(container.querySelector('ol ul li')!.textContent).toBe('子项')
  expect(container.querySelector('pre')!.textContent).toBe('const a = "**b**"')
  expect(container.querySelectorAll('ol')[1].getAttribute('start')).toBe('3')
})

test('markdown never creates unsafe links or HTML', () => {
  const { container } = render(<MarkdownBlock text={'[a](javascript:alert(1)) [b](JaVaScript:alert) [c](data:text/html,x) [d](\u0001javascript:x) <img src=x onerror=alert(1)> [ok](https://a.example/x_(y)) https://b.example/z。'} />)
  expect([...container.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(['https://a.example/x_(y)', 'https://b.example/z'])
  expect(container.querySelector('img')).toBeNull()
  expect(container.textContent).toContain('<img src=x')
})

test('half-written markdown shows no stray markers at any cut', () => {
  const text = '## 原因\n\n只在 `ref` 里，**没有保存**，看 [说明](https://a.example/b)。\n\n- 读取\n- **保存 `x`**\n\n```ts\nsave()\n```\n\n完成'
  const { container, rerender } = render(<MarkdownBlock text="" streaming />)
  for (let i = 0; i <= text.length; i++) {
    rerender(<MarkdownBlock text={text.slice(0, i)} streaming />)
    expect(container.textContent, text.slice(0, i)).not.toMatch(/[`*[\]#]|\(https/)
    expect(container.querySelectorAll('[data-caret]')).toHaveLength(1)
  }
  expect(container.querySelector('pre')!.textContent).toBe('save()')
})

test('code copies exactly, and a blocked clipboard says so', async () => {
  const user = userEvent.setup()
  const write = vi.spyOn(navigator.clipboard, 'writeText')
  render(<MarkdownBlock text={'```\nsave(KEY)\n  next()\n```'} />)
  await user.click(screen.getByRole('button', { name: '复制代码' }))
  expect(write).toHaveBeenCalledWith('save(KEY)\n  next()')
  expect((await screen.findByRole('status')).textContent).toBe('已复制')
  write.mockRejectedValueOnce(new Error('denied'))
  await user.click(screen.getByRole('button', { name: '复制代码' }))
  await waitFor(() => expect(screen.getByRole('status').textContent).toContain('没复制成功'))
})
