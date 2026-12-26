import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { Button } from '../components/fastui/button'
import { Card } from '../components/fastui/card'
import { Dialog } from '../components/fastui/dialog'
import { Checkbox, OptionRow, Radio } from '../components/fastui/choice'
import { Field, Input, Textarea } from '../components/fastui/field'
import { Menu } from '../components/fastui/menu'
import { Progress } from '../components/fastui/progress'
import { Select } from '../components/fastui/select'
import { Skeleton } from '../components/fastui/skeleton'
import { Slider } from '../components/fastui/slider'
import { Tabs } from '../components/fastui/tabs'
import { ToastProvider, useToast, type ToastOptions } from '../components/fastui/toast'
import { Tooltip } from '../components/fastui/tooltip'

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() })

const describedText = (el: HTMLElement) => (el.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id)?.textContent).join('|')

describe('Field', () => {
  test('names the control and ties error and hint to it', () => {
    const { rerender } = render(<Field label="分支" hint="用英文" error="试试 feat/reload" required><Input /></Field>)
    const input = screen.getByRole<HTMLInputElement>('textbox', { name: /分支/ })
    expect(describedText(input)).toBe('试试 feat/reload|用英文')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(input.required).toBe(true)
    rerender(<Field label="分支" hint="用英文"><Input /></Field>)
    expect(describedText(input)).toBe('用英文')
    expect(input.getAttribute('aria-invalid')).toBe(null)
  })

  test('wires a Select the same way', () => {
    render(<Field label="规则" error="选一个"><Select options={[{ value: 'a', label: '甲' }]} /></Field>)
    const box = screen.getByRole('combobox', { name: '规则' })
    expect(describedText(box)).toBe('选一个')
    expect(box.getAttribute('aria-invalid')).toBe('true')
  })
})

test('Select works by keyboard, skips disabled options and keeps the second line out of the closed control', async () => {
  const user = userEvent.setup()
  const onChange = vi.fn()
  render(<Select aria-label="交给谁" onValueChange={onChange} options={[{ value: 'fe', label: '前端员工', description: '空闲' }, { value: 'qa', label: '测试员工', disabled: true }, { value: 'be', label: '后端员工', description: '忙' }]} />)
  const box = screen.getByRole('combobox')
  box.focus()
  await user.keyboard('{Enter}')
  expect(screen.getByRole('option', { name: /前端员工/ }).textContent).toContain('空闲')
  await user.keyboard('{ArrowDown}{Enter}')
  expect(onChange).toHaveBeenCalledWith('be')
  expect(box.textContent).toBe('后端员工')
  expect(document.activeElement).toBe(box)
})

describe('Tooltip', () => {
  test('a disabled button can be focused, explains itself and never acts', async () => {
    const user = userEvent.setup()
    const act = vi.fn()
    const submit = vi.fn((e: React.FormEvent) => e.preventDefault())
    render(<form onSubmit={submit}><Tooltip label="还有检查没通过"><Button type="submit" disabled onClick={act}>合并</Button></Tooltip></form>)
    await user.tab()
    const button = screen.getByRole('button', { name: '合并' })
    expect(document.activeElement).toBe(button)
    expect(button.getAttribute('aria-disabled')).toBe('true')
    expect((await screen.findByRole('tooltip')).textContent).toBe('还有检查没通过')
    await user.keyboard('{Enter}')
    await user.click(button)
    expect(act).not.toHaveBeenCalled()
    expect(submit).not.toHaveBeenCalled()
    expect(screen.getByRole('tooltip')).toBeTruthy()
  })

  test('an enabled button still acts', async () => {
    const act = vi.fn()
    render(<Tooltip label="重新运行"><Button aria-label="重新运行" onClick={act} /></Tooltip>)
    await userEvent.click(screen.getByRole('button'))
    expect(act).toHaveBeenCalledTimes(1)
  })
})

describe('Dialog', () => {
  const copy = { title: '删除？', description: '不能恢复', confirmLabel: '删除项目' }

  test('starts on cancel, Escape cancels and focus returns', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    render(<Dialog {...copy} trigger={<Button>打开</Button>} onConfirm={onConfirm} />)
    await user.click(screen.getByRole('button', { name: '打开' }))
    expect(screen.getByRole('alertdialog', { name: '删除？' })).toBeTruthy()
    expect(document.activeElement?.textContent).toBe('取消')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('alertdialog')).toBe(null)
    await waitFor(() => expect(document.activeElement?.textContent).toBe('打开'))
    expect(onConfirm).not.toHaveBeenCalled()
  })

  test('cannot be closed while working, stays open on failure and closes on success', async () => {
    const user = userEvent.setup()
    let fail = () => {}
    const onConfirm = vi.fn<() => Promise<void>>()
      .mockImplementationOnce(() => new Promise((_, reject) => { fail = () => reject(new Error('offline')) }))
      .mockResolvedValueOnce()
    render(<Dialog {...copy} trigger={<Button>打开</Button>} onConfirm={onConfirm} errorText="项目还在" />)
    await user.click(screen.getByRole('button', { name: '打开' }))
    await user.click(screen.getByRole('button', { name: '删除项目' }))
    await user.click(screen.getByRole('button', { name: '删除项目' }))
    await user.keyboard('{Escape}')
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('alertdialog')).toBeTruthy()
    await act(async () => fail())
    expect(screen.getByRole('alert').textContent).toBe('项目还在')
    await user.click(screen.getByRole('button', { name: '删除项目' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBe(null))
  })

  test('opened from a menu, returns focus to the menu button', async () => {
    const user = userEvent.setup()
    function Page() {
      const [open, setOpen] = useState(false)
      return <><Menu trigger={<Button>更多</Button>} items={[{ label: '删除', danger: true, onSelect: () => setOpen(true) }]} /><Dialog {...copy} open={open} onOpenChange={setOpen} onConfirm={() => {}} /></>
    }
    render(<Page />)
    await user.click(screen.getByRole('button', { name: '更多' }))
    await user.click(screen.getByRole('menuitem', { name: '删除' }))
    await screen.findByRole('alertdialog')
    await waitFor(() => expect(document.activeElement?.textContent).toBe('取消'))
    await user.keyboard('{Enter}')
    await waitFor(() => expect(document.activeElement?.textContent).toBe('更多'))
  })
})

test('Menu moves dangerous items last behind a separator and runs the chosen one once', async () => {
  const user = userEvent.setup()
  const stop = vi.fn()
  const rename = vi.fn()
  render(<Menu trigger={<Button>操作</Button>} items={[{ label: '终止', danger: true, onSelect: stop }, { label: '重命名', shortcut: 'F2', onSelect: rename }]} />)
  screen.getByRole('button').focus()
  await user.keyboard('{Enter}')
  const menu = screen.getByRole('menu')
  expect([...menu.children].map((el) => el.getAttribute('role'))).toEqual(['menuitem', 'separator', 'menuitem'])
  expect(within(menu).getAllByRole('menuitem').map((el) => el.textContent)).toEqual(['重命名 F2', '终止'])
  await user.keyboard('{End}{Enter}')
  await waitFor(() => expect(stop).toHaveBeenCalledTimes(1))
  expect(rename).not.toHaveBeenCalled()
})

test('Tabs: the indicator follows the active tab and any later size change', async () => {
  const user = userEvent.setup()
  let resized = () => {}
  const observed: Element[] = []
  vi.stubGlobal('ResizeObserver', class { constructor(cb: () => void) { resized = cb } observe(el: Element) { observed.push(el) } unobserve() {} disconnect() {} })
  let unit = 50
  const left = vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (this: HTMLElement) { return this.textContent === '运行' ? unit : 0 })
  const width = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(() => unit)
  const { container } = render(<Tabs label="项目" items={[{ value: 'a', label: '概览', content: '甲' }, { value: 'b', label: '运行', content: '乙' }]} />)
  const bar = () => container.querySelector<HTMLElement>('[data-indicator]')!.style
  expect(bar().transform).toBe('translateX(0px)')
  await user.tab()
  await user.keyboard('{ArrowRight}')
  expect(screen.getByRole('tabpanel').textContent).toBe('乙')
  expect(bar().transform).toBe('translateX(50px)')
  expect(observed).toContain(screen.getByRole('tab', { name: '运行' }))
  unit = 80
  act(() => resized())
  expect([bar().transform, bar().width]).toEqual(['translateX(80px)', '80px'])
  left.mockRestore()
  width.mockRestore()
})

describe('Toast', () => {
  const setup = (options: ToastOptions) => {
    vi.useFakeTimers()
    function Trigger() { const toast = useToast(); return <button onClick={() => toast.show(options)}>做</button> }
    render(<ToastProvider><Trigger /></ToastProvider>)
    const button = screen.getByRole('button', { name: '做' })
    button.focus()
    expect(screen.getByRole('region').getAttribute('aria-live')).toBe('polite')
    fireEvent.click(button)
    return button
  }
  const pass = (ms: number) => act(() => vi.advanceTimersByTime(ms))

  test('closes by itself, but not while hovered or focused', () => {
    setup({ message: '已归档', duration: 5000, action: { label: '撤销', onClick: () => {} } })
    pass(4000)
    fireEvent.pointerMove(screen.getByText('已归档'))
    pass(20000)
    expect(screen.getByText('已归档')).toBeTruthy()
    fireEvent.pointerLeave(screen.getByRole('region'))
    pass(500)
    act(() => screen.getByRole('button', { name: '撤销' }).focus())
    pass(20000)
    expect(screen.getByText('已归档')).toBeTruthy()
    act(() => screen.getByRole('button', { name: '做' }).focus())
    pass(499)
    expect(screen.getByText('已归档')).toBeTruthy()
    pass(1)
    expect(screen.queryByText('已归档')).toBe(null)
  })

  test('undo runs once, closes and gives focus back', () => {
    const undo = vi.fn()
    const button = setup({ message: '已归档', action: { label: '撤销', onClick: undo } })
    fireEvent.keyDown(document, { key: 'F8' })
    expect(document.activeElement).toBe(screen.getByRole('region'))
    act(() => screen.getByRole('button', { name: '撤销' }).focus())
    fireEvent.click(screen.getByRole('button', { name: '撤销' }))
    expect(undo).toHaveBeenCalledTimes(1)
    expect(screen.queryByText('已归档')).toBe(null)
    expect(document.activeElement).toBe(button)
  })

  test('a failure waits for the person', () => {
    setup({ message: '没保存成功', tone: 'danger', duration: 1000 })
    pass(600000)
    fireEvent.click(screen.getByRole('button', { name: '关闭' }))
    expect(screen.queryByText('没保存成功')).toBe(null)
  })
})

test('Skeleton stays hidden and silent for 300ms', () => {
  vi.useFakeTimers()
  render(<Skeleton />)
  const box = screen.getByRole('status')
  act(() => vi.advanceTimersByTime(299))
  expect([box.dataset.shown, box.textContent]).toEqual(['false', ''])
  act(() => vi.advanceTimersByTime(1))
  expect([box.dataset.shown, box.textContent]).toEqual(['true', '加载中'])
})

test('Card onSelect does not swallow the action button', async () => {
  const user = userEvent.setup()
  const select = vi.fn()
  const more = vi.fn()
  render(<Card title="网页小组" selected onSelect={select} action={<Button onClick={more}>更多</Button>} />)
  await user.click(screen.getByRole('button', { name: '更多' }))
  expect(select).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: '网页小组', pressed: true }))
  expect(select).toHaveBeenCalledTimes(1)
})

describe('Choice', () => {
  test('clicking anywhere on an option row picks its radio', async () => {
    const onChange = vi.fn()
    render(
      <div role="radiogroup" aria-label="允许多久">
        <OptionRow title="只这一次" description="下次还会问你" descriptionId="once-note"><Radio name="scope" aria-describedby="once-note" onChange={onChange} /></OptionRow>
      </div>,
    )
    await userEvent.click(screen.getByText('下次还会问你'))
    expect(onChange).toHaveBeenCalledTimes(1)
    expect((screen.getByRole('radio', { name: /只这一次/ }) as HTMLInputElement).checked).toBe(true)
    expect(describedText(screen.getByRole('radio'))).toBe('下次还会问你')
  })

  test('a disabled checkbox does not change', async () => {
    const onChange = vi.fn()
    render(<label><Checkbox disabled onChange={onChange} />合并后删除分支</label>)
    await userEvent.click(screen.getByRole('checkbox', { name: '合并后删除分支' }))
    expect(onChange).not.toHaveBeenCalled()
  })
})

describe('Slider', () => {
  test('reports numbers and fills up to the value', () => {
    const onValueChange = vi.fn()
    render(<Slider aria-label="预算" min={50} max={150} value={100} onValueChange={onValueChange} />)
    const slider = screen.getByRole('slider', { name: '预算' })
    expect(slider.style.getPropertyValue('--fu-at')).toBe('50%')
    fireEvent.change(slider, { target: { value: '120' } })
    expect(onValueChange).toHaveBeenCalledWith(120)
  })
})

describe('Progress', () => {
  test('keeps the value inside its range', () => {
    render(<Progress label="预算用量" role="meter" value={1200} max={1000} valueText="已用 1,200 元" />)
    const meter = screen.getByRole('meter', { name: '预算用量' })
    expect(meter.getAttribute('aria-valuenow')).toBe('1000')
    expect(meter.getAttribute('aria-valuetext')).toBe('已用 1,200 元')
    expect((meter.firstElementChild as HTMLElement).style.width).toBe('100%')
  })
})

describe('Textarea', () => {
  test('gets its label and error from Field', () => {
    render(<Field label="说明" error="写一句为什么"><Textarea /></Field>)
    const box = screen.getByRole('textbox', { name: '说明' })
    expect(box.getAttribute('aria-invalid')).toBe('true')
    expect(describedText(box)).toBe('写一句为什么')
  })
})
