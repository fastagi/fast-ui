import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { AgentAvatar } from '@/components/fastui/agent-avatar'
import { glyphs } from '../gallery/icons'
import { Icons, exportSvg } from '../gallery/ui/icons'

test('Chinese and English team aliases map to the same semantic shapes', () => {
  const view = render(<AgentAvatar name="前端员工" />)
  const paths = () => view.container.querySelector('svg')!.innerHTML
  const frontend = paths()
  view.rerender(<AgentAvatar name="Frontend" />)
  expect(paths()).toBe(frontend)
  view.rerender(<AgentAvatar name="后端员工" />)
  expect(paths()).not.toBe(frontend)
  expect(view.container.querySelector('.lucide-database')).toBeTruthy()
  view.rerender(<AgentAvatar name="测试员工" />)
  expect(view.container.querySelector('.lucide-flask-conical')).toBeTruthy()
  expect(new Set(glyphs.map((g) => g.name)).size).toBe(glyphs.length)
})

test('filters and exports a real Lucide path at the selected stroke and size with attribution', async () => {
  const user = userEvent.setup()
  render(<Icons />)
  const search = screen.getByRole('textbox', { name: '搜索图标' })
  fireEvent.change(search, { target: { value: '后端' } })
  await user.keyboard('{Tab}')
  await user.click(screen.getByRole('button', { name: '后端 · Database' }))
  const panel = screen.getByRole('complementary', { name: '图标详情' })
  await user.click(within(panel).getByRole('button', { name: '24' }))
  await user.click(within(panel).getByRole('button', { name: '2.5' }))
  const svg = panel.querySelector<SVGSVGElement>('.glyph-stage svg')!
  expect(svg.style.strokeWidth).toBe('2.5')
  const result = new DOMParser().parseFromString(exportSvg(svg, 24, 2.5, '#333333'), 'image/svg+xml')
  expect(result.querySelector('parsererror')).toBeNull()
  expect(result.documentElement.getAttribute('width')).toBe('24')
  expect(result.documentElement.getAttribute('stroke-width')).toBe('2.5')
  expect(result.querySelector('metadata')?.textContent).toContain('Lucide')
  expect(result.querySelector('path')).toBeTruthy()
  fireEvent.change(search, { target: { value: 'code-xml' } })
  expect(screen.getByRole('button', { name: '前端 · CodeXml' })).toBeTruthy()
  await user.click(screen.getByRole('button', { name: '导航' }))
  await user.click(screen.getByRole('button', { name: '清除筛选' }))
  expect(document.activeElement).toBe(search)
})

test('the navigation and role glyphs shown in the catalogue match the inbox', async () => {
  const { screenIcons } = await import('../gallery/navigation-icons')
  for (const [label, slug] of [['待处理', 'inbox'], ['工作台', 'workbench'], ['任务', 'tasks'], ['设备', 'devices'], ['应用集成', 'integrations']]) {
    expect(glyphs.find((g) => g.label === label)?.icon).toBe(screenIcons[slug])
  }
  for (const label of ['前端', '后端', '产品', '测试']) {
    const Icon = glyphs.find((g) => g.label === label)!.icon
    const view = render(<><AgentAvatar name={label + '员工'} /><Icon /></>)
    const [avatar, glyph] = view.container.querySelectorAll('svg')
    expect(avatar.innerHTML).toBe(glyph.innerHTML)
    view.unmount()
  }
})
