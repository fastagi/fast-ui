import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'vitest'
import { AgentSprite, spriteKinds } from '../components/fastui/agent-sprite'
import desktop from '../gallery/screens/desktop'
import { setLanguage } from '../gallery/locale'
import { sprites } from '../gallery/sprites'
import { entries } from '../gallery/catalog'
import { ComponentPage } from '../gallery/ui/component-page'

const original = location.href
afterEach(() => {
  cleanup()
  history.replaceState(null, '', original)
  localStorage.removeItem('fastui-desktop-v1')
  setLanguage('zh-CN')
})
const button = (name: string) => screen.getByRole('button', { name })

test('one hundred distinct silhouettes can be decorative or labelled and keep their native expressions', () => {
  const view = render(<>{spriteKinds.map(kind => <AgentSprite key={kind} kind={kind} aria-label={sprites[kind][0]} />)}</>)
  const images = screen.getAllByRole('img')
  expect(images).toHaveLength(100)
  expect(new Set(images.map(el => el.querySelector('path')?.getAttribute('d'))).size).toBe(100)
  expect(images.every(el => el.querySelector('circle'))).toBe(true)
  view.rerender(<AgentSprite kind="spark" dot={false} />)
  expect(view.container.querySelector('circle')).toBeNull()
  expect(screen.queryByRole('img')).toBeNull()
})

test('the gallery selection updates both the generated example and the desktop link', async () => {
  const user = userEvent.setup()
  const entry = entries.find((item) => item.slug === 'agent-sprite')!
  const view = render(<ComponentPage entry={entry} doc={entry.doc!} />)
  const choices = screen.getByRole('group', { name: '精灵造型' })
  await user.click(within(choices).getByRole('button', { name: '火苗' }))
  expect(screen.getByRole('link', { name: /在桌面试用/ }).getAttribute('href')).toContain('sprite=ember')
  expect(view.container.querySelector('code')?.textContent).toContain('kind="ember"')
})

test('desktop restores an applied sprite and expression, including a favorite', async () => {
  history.replaceState(null, '', '/screens/desktop?preview=1&sprite=ember&mood=smile')
  const user = userEvent.setup()
  const view = render(<desktop.Component />)
  expect(button('微笑').getAttribute('aria-pressed')).toBe('true')
  await user.click(button('收藏精灵'))
  await user.click(button('放到桌面'))
  const pet = button('火苗，打开工作台')
  pet.focus()
  await user.keyboard('{ArrowLeft}')
  expect(pet.style.left).toContain('68%')
  await user.keyboard('{Enter}')
  expect(button('收藏 1')).toBeTruthy()
  view.unmount()
  history.replaceState(null, '', '/screens/desktop?preview=1')
  render(<desktop.Component />)
  expect(button('微笑').getAttribute('aria-pressed')).toBe('true')
  expect(screen.getByRole('heading', { name: '火苗 Ember' })).toBeTruthy()
  await user.click(button('收藏 1'))
  expect(button('火苗 当前桌面精灵')).toBeTruthy()
})

test('inbox reads once, tasks can be completed and local input stays out of exports', async () => {
  const user = userEvent.setup()
  render(<desktop.Component />)
  await user.click(button('消息 3'))
  await user.click(screen.getByText('复查桌面窗口的间距'))
  expect(await screen.findByRole('button', { name: '消息 2' })).toBeTruthy()
  await user.click(button('任务 3'))
  await user.type(screen.getByRole('textbox'), 'Local draft{Enter}')
  const job = screen.getByRole('checkbox', { name: 'Local draft' })
  expect(job.closest('[data-snapshot-omit]')).toBeTruthy()
  expect(button('任务 4')).toBeTruthy()
  await user.click(job)
  expect(button('任务 3')).toBeTruthy()
  await user.click(button('EN'))
  expect(button('Tasks 3')).toBeTruthy()
})

test('the sprite library browses 100 companions, filters by family and selects the Mac preview URL', async () => {
  const { Sprites } = await import('../gallery/ui/sprites')
  const user = userEvent.setup()
  render(<Sprites />)
  const grid = within(screen.getByRole('group', {name:'精灵图鉴'}))
  expect(grid.getAllByRole('button')).toHaveLength(100)
  await user.click(button('旅行'))
  expect(grid.getAllByRole('button')).toHaveLength(11)
  await user.type(screen.getByRole('searchbox'), 'Rocket')
  expect(grid.getAllByRole('button')).toHaveLength(1)
  expect(screen.getByRole('link', {name:'在 Mac 中打开'}).getAttribute('href')).toBe('fastuisprites://select/rocket')
  await user.click(button('收藏精灵'))
  await user.click(button('清空'))
  await user.click(button('全部'))
  await user.click(button('我的收藏 1'))
  expect(grid.getByRole('button', {name:'火箭'})).toBeTruthy()
})
