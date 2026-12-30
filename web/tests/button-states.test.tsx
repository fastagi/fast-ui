import tokens from '../../tokens/themes.json'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { Button } from '@/components/fastui/button'
import { ButtonGuide } from '../gallery/ui/button-guide'

const example = () => within(screen.getByRole('region', { name: '场景搭配' }))
const choose = (name: string) => fireEvent.click(within(screen.getByRole('group', { name: '选择场景' })).getByRole('button', { name }))

test('disabled and busy actions cannot submit or navigate, including slotted links', async () => {
  const user = userEvent.setup()
  const run = vi.fn()
  const submit = vi.fn((e) => e.preventDefault())
  render(
    <form onSubmit={submit}>
      <Button loading onClick={run}>提交中</Button>
      <Button type="submit" aria-disabled="true" onClick={run}>不可提交</Button>
      <Button asChild disabled><a onClick={run} href="#blocked">链接</a></Button>
    </form>,
  )
  const pending = screen.getByRole('button', { name: '提交中' })
  expect(pending.getAttribute('aria-busy')).toBe('true')
  await user.click(pending)
  await user.click(screen.getByRole('button', { name: '不可提交' }))
  await user.click(screen.getByRole('link'))
  await user.keyboard('{Enter}')
  expect(run).not.toHaveBeenCalled()
  expect(submit).not.toHaveBeenCalled()
})

test('the guide pins all visual states and changing size does not reset the example', () => {
  render(<ButtonGuide />)
  const matrix = screen.getByRole('table')
  expect(matrix.querySelectorAll('button[data-fu-preview]')).toHaveLength(30)
  const input = example().getByRole('textbox') as HTMLInputElement
  fireEvent.change(input, { target: { value: '改动保留' } })
  fireEvent.click(within(screen.getByRole('group', { name: '对照尺寸' })).getByRole('button', { name: '紧凑' }))
  expect(matrix.querySelectorAll('button[data-fu-size=sm]')).toHaveLength(30)
  expect(input.value).toBe('改动保留')
})

test('save failure keeps edits and allows retry, success prevents duplicate saves', () => {
  vi.useFakeTimers()
  try {
    render(<ButtonGuide />)
    const input = example().getByRole('textbox') as HTMLInputElement
    const save = () => example().getByRole('button', { name: '保存' }) as HTMLButtonElement
    fireEvent.change(input, { target: { value: ' ' } })
    expect(save().disabled).toBe(true)
    fireEvent.change(input, { target: { value: '进度汇总' } })
    fireEvent.click(example().getByRole('checkbox'))
    fireEvent.click(save())
    expect(save().disabled).toBe(true)
    act(() => vi.advanceTimersByTime(1100))
    expect(input.value).toBe('进度汇总')
    fireEvent.click(example().getByRole('button', { name: '重试' }))
    act(() => vi.advanceTimersByTime(1100))
    expect(save().disabled).toBe(true)
  } finally { vi.useRealTimers() }
})

test('the filter remains selected after release and destructive actions require confirmation', async () => {
  const user = userEvent.setup()
  render(<ButtonGuide />)
  choose('筛选列表')
  const toggle = example().getByRole('button', { name: '只看待处理' })
  await user.click(toggle)
  expect(toggle.getAttribute('aria-pressed')).toBe('true')
  expect(example().queryByText('更新帮助文档')).toBeNull()
  choose('删除记录')
  await user.click(example().getAllByRole('button', { name: '删除记录' }).at(-1)!)
  expect(document.activeElement).toBe(screen.getByRole('button', { name: '取消' }))
  await user.keyboard('{Escape}')
  expect(example().getByText('发布前检查')).toBeTruthy()
})

test('matrix selection exposes the same palette as the active theme', () => {
  render(<ButtonGuide />)
  const matrix = screen.getByRole('table')
  fireEvent.click(within(matrix).getByRole('button', { name: '查看浅色强调的默认配色' }))
  const sample = matrix.querySelector('[data-fu-preview=rest][data-fu-variant=soft]')
  expect(sample).toBeTruthy()
  const details = within(screen.getByRole('region', { name: '按钮状态' })).getByRole('status')
  expect(details.textContent).toContain(tokens.themes.swiss.light.soft.toUpperCase())
  fireEvent.click(within(matrix).getByRole('button', { name: '查看浅色强调的按下配色' }))
  expect(details.textContent).not.toContain(tokens.themes.swiss.light.soft.toUpperCase())
})

test('button page lays out every variant and state without configuration',async()=>{
 const { default: doc }=await import('../gallery/docs/button')
 const {container}=render(<>{doc.render({} as never,'zh-CN')}</>)
 expect(Object.keys(doc.controls)).toEqual([])
 expect(container.querySelectorAll('.bs-looks .fu-button')).toHaveLength(11)
 expect(container.querySelectorAll('.bs-sizes .fu-button')).toHaveLength(20)
 for(const variant of ['primary','secondary','soft','danger','ghost']){
  expect(container.querySelectorAll('.bs-matrix [data-fu-preview][data-fu-variant="'+variant+'"]')).toHaveLength(6)
 }
 const toggle=within(screen.getByRole('region',{name:'按钮样式'})).getByRole('button',{name:'已选中'})
 fireEvent.click(toggle)
 expect(toggle.getAttribute('aria-pressed')).toBe('false')
})
