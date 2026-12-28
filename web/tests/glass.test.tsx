import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'vitest'
import { Button } from '@/components/fastui/button'
import { GlassButton } from '@/components/fastui/glass'
import { GlassCollection } from '../gallery/ui/glass'
import { defaults, materials, normalize, resolveLook } from '../gallery/theme-design'
import { setLook } from '../gallery/look'

afterEach(() => {
  setLook(defaults)
  localStorage.removeItem('fastui-look')
})

test('old glass preview settings migrate to tint and the gallery never changes the website', async () => {
  const user = userEvent.setup()
  const restored = normalize({ ...defaults, theme: 'swiss', material: 3 })
  expect(restored.material).toBe(1)
  expect(resolveLook(restored).shape.h).toBe(32)
  expect(materials).toHaveLength(3)
  setLook(restored)
  const root = document.documentElement
  const css = root.style.cssText
  const saved = localStorage.getItem('fastui-look')
  const { container } = render(<><Button>普通按钮</Button><GlassCollection /></>)
  expect(container.querySelectorAll('.fu-glass-scene')).toHaveLength(8)
  await user.click(screen.getByRole('button', { name: '查看文件' }))
  await user.click(screen.getByRole('button', { name: '翡翠' }))
  expect(container.querySelectorAll('[data-example-tone=jade]')).toHaveLength(8)
  expect(screen.getByText('图标清单.svg')).toBeTruthy()
  expect(screen.getByText('普通按钮').closest('.fu-glass-button')).toBeNull()
  expect(root.style.cssText).toBe(css)
  expect(localStorage.getItem('fastui-look')).toBe(saved)
  expect(root.hasAttribute('data-fu-material')).toBe(false)
})

test('switch dependencies, tab navigation, filtering and progress work without a site-level glass theme', async () => {
  const user = userEvent.setup()
  render(<GlassCollection />)
  const toggle = screen.getByRole('switch', { name: '任务完成通知' })
  const sound = screen.getByRole('switch', { name: '播放提示音' }) as HTMLInputElement
  await user.click(sound)
  await user.click(toggle)
  expect(sound.disabled && sound.checked).toBe(true)
  await user.click(toggle)
  expect(sound.disabled).toBe(false)
  await user.click(screen.getByRole('tab', { name: '全部' }))
  await user.keyboard('{ArrowRight}')
  expect(screen.getByRole('tab', { name: '执行中' }).getAttribute('aria-selected')).toBe('true')
  await user.type(screen.getByRole('searchbox'), 'xyz')
  expect(screen.getByText('没有匹配的资源')).toBeTruthy()
  const controls = within(screen.getByRole('group', { name: '文字格式' }))
  await user.click(controls.getByRole('button', { name: '斜体' }))
  expect(controls.getByRole('button', { name: '斜体' }).getAttribute('aria-pressed')).toBe('true')
  for (let i = 0; i < 4; i++) await user.click(screen.getByRole('button', { name: '增加进度' }))
  expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('100')
  expect(screen.getByRole('button', { name: '增加进度' }).hasAttribute('disabled')).toBe(true)
})

test('busy glass buttons use the same accessible busy state as the base action', () => {
  render(<GlassButton loading>正在保存</GlassButton>)
  const button = screen.getByRole('button', { name: '正在保存' })
  expect(button.getAttribute('aria-busy')).toBe('true')
  expect(button.hasAttribute('disabled')).toBe(true)
})

test('glass search results and screenshot context identify a component family, independent of site materials', async () => {
  const { findComponents } = await import('../gallery/library')
  const { designContext } = await import('../gallery/ui/snapshot')
  expect(findComponents('液态玻璃').filter((entry) => entry.kind === 'glass')).toHaveLength(8)
  const context = (material: number) => designContext('GlassButton', { ...defaults, material }, 420, 256, '/components/glass-button')
  expect(context(0)).toEqual(context(1))
})

test('all eight glass scenes share the chosen background without losing entered text', async () => {
  const { docs } = await import('../gallery/catalog')
  const { glassOptions } = await import('../gallery/glass-options')
  const user = userEvent.setup()
  const { container } = render(<GlassCollection />)
  await user.type(screen.getByRole('searchbox'), '图标')
  for (const [value, label] of glassOptions) {
    await user.click(screen.getByRole('button', { name: label }))
    expect(container.querySelectorAll(`.fu-glass-scene[data-tone="${value}"]`)).toHaveLength(8)
    expect((screen.getByRole('searchbox') as HTMLInputElement).value).toBe('图标')
    for (const doc of docs.values()) {
      if (doc.source !== 'glass') continue
      expect(doc.code({ tone: value })).toContain(`tone = '${value}'`)
    }
  }
})

test('language changes update visible labels and exported examples without resetting local choices', async () => {
  const { setLanguage } = await import('../gallery/locale')
  const { docs } = await import('../gallery/catalog')
  const { act } = await import('@testing-library/react')
  const user = userEvent.setup()
  render(<GlassCollection />)
  await user.click(screen.getByRole('button', { name: '查看文件' }))
  await user.click(screen.getByRole('button', { name: '斜体' }))
  try {
    act(() => setLanguage('en'))
    expect(screen.getByRole('button', { name: 'Hide files' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Italic' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('switch', { name: 'Completion alerts' })).toBeTruthy()
    expect(screen.getByRole('tab', { name: 'Active' })).toBeTruthy()
    expect(screen.getByRole('progressbar', { name: 'Completed' })).toBeTruthy()
    await user.type(screen.getByRole('searchbox'), 'ICON')
    expect(screen.getByText('Icons')).toBeTruthy()
    for (const doc of docs.values()) {
      if (doc.source !== 'glass') continue
      expect(doc.code({ tone: 'jade' }, 'en')).toContain("tone = 'jade', en = true")
    }
  } finally { act(() => setLanguage('zh-CN')) }
})
