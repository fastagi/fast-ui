import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { useState } from 'react'
import { existsSync } from 'node:fs'
import integrations from '../gallery/screens/integrations'
import { IntegrationsPage, type Integration } from '@/components/blocks/integrations-page'

const apps: Integration[] = [
  { id: 'a', name: 'Board', category: '项目', icon: null, description: '更新任务', permissions: ['创建任务'], connected: false },
  { id: 'b', name: 'Desk', category: '项目', icon: null, description: '查询记录', permissions: ['读取任务'], connected: true },
  { id: 'c', name: 'Channel', category: '沟通', icon: null, description: '发送消息', keywords: ['群聊'], permissions: ['发送提醒'], connected: false },
]
const button = (name: string | RegExp) => screen.getByRole('button', { name })
const query = () => screen.getByRole('textbox', { name: '搜索应用' })

function Fixture() {
  const [items, setItems] = useState(apps)
  return <IntegrationsPage apps={items} onConnectionChange={(id, connected) => {
    setItems((old) => old.map((item) => item.id === id ? { ...item, connected } : item))
  }} />
}

test('category, keyword and connection state compose, with a way out of empty results', async () => {
  const user = userEvent.setup()
  render(<Fixture />)
  await user.click(screen.getByRole('combobox', { name: '应用分类' }))
  await user.click(screen.getByRole('option', { name: '项目' }))
  expect(button(/全部 2/)).toBeTruthy()
  await user.type(query(), '  bOaRD  ')
  await user.click(button(/已连接 0/))
  await user.click(button('切换到可连接'))
  expect(document.activeElement).toBe(query())
  expect(button('连接 Board')).toBeTruthy()
  fireEvent.change(query(), { target: { value: '群聊' } })
  expect(screen.getByText('没有匹配的应用')).toBeTruthy()
  await user.click(button('查看全部应用'))
  expect(button(/全部 3/)).toBeTruthy()
  await user.type(query(), '群聊')
  expect(button('连接 Channel')).toBeTruthy()
  expect(screen.queryByText('Board')).toBeNull()
})

test('asks for permissions, returns focus if the filtered row moves, and supports cancellation and disconnect', async () => {
  const user = userEvent.setup()
  render(<Fixture />)
  await user.type(query(), 'Board')
  await user.click(button(/可连接 1/))
  await user.click(button('连接 Board'))
  expect(screen.getByText('创建任务')).toBeTruthy()
  expect(document.activeElement).toBe(button('取消'))
  await user.click(button('确认连接'))
  await waitFor(() => expect(document.activeElement).toBe(query()))
  expect(screen.getByText('当前范围内的应用都已连接')).toBeTruthy()
  await user.click(button('查看已连接'))
  await user.click(button('断开 Board'))
  await user.keyboard('{Escape}')
  expect(button('断开 Board')).toBeTruthy()
  await user.click(button('断开 Board'))
  await user.click(button('确认断开'))
  await user.click(button('切换到可连接'))
  expect(document.activeElement).toBe(query())
  expect(button('连接 Board')).toBeTruthy()
})

test('a pending action cannot be submitted twice, and rejection allows retry', async () => {
  let reject!: () => void
  const onChange = vi.fn().mockImplementationOnce(() => new Promise<void>((_, fail) => { reject = fail })).mockResolvedValue(undefined)
  const user = userEvent.setup()
  render(<IntegrationsPage apps={apps} onConnectionChange={onChange} />)
  await user.click(button('连接 Board'))
  const confirm = button('确认连接') as HTMLButtonElement
  await user.click(confirm)
  expect(confirm.disabled).toBe(true)
  fireEvent.click(confirm)
  expect(onChange).toHaveBeenCalledTimes(1)
  reject()
  expect(await screen.findByText(/操作未完成/)).toBeTruthy()
  await user.click(button('确认连接'))
  expect(onChange).toHaveBeenCalledTimes(2)
  expect(onChange).toHaveBeenLastCalledWith('a', true)
})

test('handles loading, empty, retry and offline without exposing active connection actions', () => {
  const retry = vi.fn()
  const props = { apps, onConnectionChange: vi.fn() }
  const view = render(<IntegrationsPage {...props} loading />)
  expect(screen.getByRole('status', { name: '正在加载应用' })).toBeTruthy()
  view.rerender(<IntegrationsPage {...props} apps={[]} />)
  expect(screen.getByText('暂无应用')).toBeTruthy()
  view.rerender(<IntegrationsPage {...props} error="网络故障" onRetry={retry} />)
  fireEvent.click(button('重试'))
  expect(document.activeElement).toBe(query())
  expect(retry).toHaveBeenCalledTimes(1)
  view.rerender(<IntegrationsPage {...props} offline />)
  expect((button('连接 Board') as HTMLButtonElement).disabled).toBe(true)
  expect((button('断开 Desk') as HTMLButtonElement).disabled).toBe(true)
  expect(within(screen.getByRole('group', { name: '连接状态' })).getAllByRole('button')).toHaveLength(3)
})

test('the gallery loads a local mark for each app and preserves search in standalone preview', () => {
  const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  const original = window.location.href
  try {
    window.history.replaceState(null, '', '/screens/integrations')
    const { container } = render(<integrations.Component />)
    const images = Array.from(container.querySelectorAll<HTMLImageElement>('img[src^="/integration-logos/"]'))
    expect(new Set(images.map((img) => img.src)).size).toBe(16)
    for (const img of images) expect(existsSync('gallery/public' + img.getAttribute('src'))).toBe(true)
    fireEvent.change(query(), { target: { value: 'Slack' } })
    fireEvent.click(button('独立预览'))
    expect(window.location.search).toBe('?preview=1')
    expect(button('断开 Slack')).toBeTruthy()
    fireEvent.click(button('退出独立预览'))
    expect(window.location.search).toBe('')
    expect((query() as HTMLInputElement).value).toBe('Slack')
  } finally {
    scroll.mockRestore()
    window.history.replaceState(null, '', original)
  }
})

test('desktop sidebar toggles without clearing the integration search', async () => {
  const user = userEvent.setup()
  const previous = sessionStorage.getItem('fastui-compact-nav')
  sessionStorage.removeItem('fastui-compact-nav')
  try {
    render(<integrations.Component />)
    await user.type(query(), 'Slack')
    await user.click(button('收起侧栏'))
    expect(button('展开侧栏').getAttribute('aria-expanded')).toBe('false')
    expect(screen.getAllByRole('link', { name: '应用集成' }).length).toBeGreaterThan(0)
    expect((query() as HTMLInputElement).value).toBe('Slack')
    await user.keyboard('{Enter}')
    expect(button('收起侧栏').getAttribute('aria-expanded')).toBe('true')
    expect((query() as HTMLInputElement).value).toBe('Slack')
  } finally {
    if (previous == null) sessionStorage.removeItem('fastui-compact-nav')
    else sessionStorage.setItem('fastui-compact-nav', previous)
  }
})
