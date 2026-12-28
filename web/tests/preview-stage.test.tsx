import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { PreviewStage } from '../gallery/ui/preview-stage'
import { ScheduleExample } from '../gallery/examples/empty-state'

test('tab navigation keeps the running preview and replay resets only the example', async () => {
  const user = userEvent.setup()
  render(
    <PreviewStage title="示例" name="Example" summary="预览测试" ai={null} source={async () => 'source'} file="sample.tsx"
      copyExample="example" example={<p>用法示例</p>} controls={<input aria-label="参数值" />}>
      <input aria-label="示例值" />
    </PreviewStage>,
  )
  const input = screen.getByLabelText('示例值')
  await user.type(input, 'draft')
  await user.type(screen.getByLabelText('参数值'), 'value')
  await user.click(screen.getByRole('tab', { name: '用法代码' }))
  expect(within(screen.getByRole('tabpanel')).getByText('用法示例')).toBeTruthy()
  await user.keyboard('{ArrowLeft}')
  expect(screen.getByRole('textbox', { name: '示例值' })).toBe(input)
  expect((input as HTMLInputElement).value).toBe('draft')
  await user.click(screen.getByRole('tab', { name: '组件源码' }))
  expect(await screen.findByText('source')).toBeTruthy()
  expect(screen.queryByLabelText('参数值')).toBeNull()
  await user.click(screen.getByRole('button', { name: '重播' }))
  expect((screen.getByLabelText('示例值') as HTMLInputElement).value).toBe('')
})

test('the empty-state example supports cancellation, creation and recovery from no matches', async () => {
  const user = userEvent.setup()
  render(<ScheduleExample />)
  const click = (name: string) => user.click(screen.getByRole('button', { name }))
  await click('新建定时任务')
  await click('取消')
  await click('新建定时任务')
  await click('创建任务')
  await user.type(screen.getByLabelText('搜索定时任务'), 'z')
  await click('清除筛选')
  await click('清空示例')
  expect(screen.getByRole('button', { name: '新建定时任务' })).toBeTruthy()
})

async function openDemo(slug: string) {
  const { entries } = await import('../gallery/catalog')
  const { ComponentPage } = await import('../gallery/ui/component-page')
  const entry = entries.find((item) => item.slug === slug)!
  render(<ComponentPage entry={entry} doc={entry.doc!} />)
  return within(screen.getByRole('tabpanel', { name: '预览' }))
}

test('editing the field and adjusting unrelated parameters preserves the draft until reset', async () => {
  const user = userEvent.setup()
  const demo = await openDemo('field')
  const input = demo.getByRole('textbox') as HTMLInputElement
  await user.clear(input)
  await user.type(input, 'feat/local')
  expect(input.hasAttribute('aria-invalid')).toBe(false)
  await user.click(screen.getByRole('switch', { name: '不可用' }))
  expect(input.disabled).toBe(true)
  expect(demo.getByRole('textbox')).toBe(input)
  expect(input.value).toBe('feat/local')
  await user.click(screen.getByRole('button', { name: '还原' }))
  expect((demo.getByRole('textbox') as HTMLInputElement).disabled).toBe(false)
  expect(demo.getByRole('textbox').getAttribute('aria-invalid')).toBe('true')
})

test('changing tab width preserves the selected tab, changing the initial tab restarts the scenario', async () => {
  const user = userEvent.setup()
  const demo = await openDemo('tabs')
  const runs = demo.getByRole('tab', { name: /^运行\s*12$/ })
  await user.click(runs)
  await user.click(screen.getByRole('switch', { name: '撑满整行' }))
  expect(runs.getAttribute('aria-selected')).toBe('true')
  expect(demo.getByRole('tab', { selected: true })).toBe(runs)
  await user.click(screen.getByRole('combobox', { name: /一开始打开/ }))
  await user.click(screen.getByRole('option', { name: '设置' }))
  expect(demo.getByRole('tab', { selected: true }).textContent).toBe('设置')
})

test('select preserves the selected value when the second line or disabled state changes', async () => {
  const user = userEvent.setup()
  const demo = await openDemo('select')
  await user.click(demo.getByRole('combobox'))
  await user.click(screen.getByRole('option', { name: '只问高风险的' }))
  await user.click(screen.getByRole('switch', { name: '第二行说明' }))
  await user.click(screen.getByRole('switch', { name: '不可用' }))
  expect(demo.getByRole('combobox').textContent).toContain('只问高风险的')
  expect(demo.getByRole('combobox').hasAttribute('disabled')).toBe(true)
})

test('attachment controls leave a composer draft intact and do not send hidden sample files', async () => {
  const user = userEvent.setup()
  const preview = await openDemo('composer')
  const field = preview.getByRole('textbox') as HTMLTextAreaElement
  const files = screen.getByRole('switch', { name: '带附件' })
  await user.type(field, 'check the layout')
  await user.click(files)
  expect(preview.getByText('刷新后丢状态.png')).toBeTruthy()
  expect(field.value).toBe('check the layout')
  await user.click(files)
  expect(preview.queryByText('刷新后丢状态.png')).toBeNull()
  expect(preview.getByRole('textbox')).toBe(field)
  await user.clear(field)
  expect(preview.getByRole('button', { name: '发送' }).hasAttribute('disabled')).toBe(true)
})
