import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'vitest'
import { Bot } from 'lucide-react'
import { AgentAvatar } from '@/components/fastui/agent-avatar'
import { AgentSpriteProvider } from '@/components/fastui/agent-sprite-provider'
import { AvatarEditor } from '../gallery/ui/product-avatars'
import { defaultAvatars, normalizeAvatars, setAvatars, useAvatars } from '../gallery/product-avatars'

afterEach(() => setAvatars(defaultAvatars))

test('role overrides, name exceptions and explicit avatars have stable precedence', () => {
  const { container } = render(<AgentSpriteProvider roles={{ default: 'puff', qa: false, design: 'bloom' }} names={{ Atlas: 'spark' }} animated>
    <AgentAvatar name="QA"/>
    <AgentAvatar name="Atlas" agentRole="qa"/>
    <AgentAvatar name="前端" agentRole="design" size={36}/>
    <AgentAvatar name="Other"/>
    <AgentAvatar name="人" kind="person"/>
    <AgentAvatar name="产品" initial="P"/>
    <AgentAvatar name="后端" symbol={Bot}/>
    <AgentAvatar name="Image" src="missing.png"/>
  </AgentSpriteProvider>)
  const marks = () => Array.from(container.querySelectorAll('[data-sprite]'), el => el.getAttribute('data-sprite'))
  expect(marks()).toEqual(['spark', 'bloom', 'puff'])
  expect(container.querySelectorAll('[data-floating]')).toHaveLength(1)
  fireEvent.error(container.querySelector('img')!)
  expect(marks()).toEqual(['spark', 'bloom', 'puff', 'puff'])
})

test('mode changes preserve work in progress', () => {
  const view = (enabled: boolean) => <AgentSpriteProvider enabled={enabled}><input/><AgentAvatar name="前端员工"/></AgentSpriteProvider>
  const { container, rerender } = render(view(false))
  expect(container.querySelector('[data-sprite]')).toBeNull()
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'draft' } })
  rerender(view(true))
  expect(container.querySelector('[data-sprite]')?.getAttribute('data-sprite')).toBe('drift')
  expect(screen.getByDisplayValue('draft')).toBeTruthy()
})

test('invalid saved values fall back without losing valid opt-outs', () => {
  const config = normalizeAvatars({ enabled: 'true', roles: { frontend: 'bad', qa: false, default: 'mint' } })
  expect(config.enabled).toBe(false)
  expect(config.roles).toMatchObject({ frontend: 'drift', qa: false, default: 'mint' })
})

test('product picker applies only on confirm and preserves other roles', async () => {
  const user = userEvent.setup()
  function Test() {
    return <AgentSpriteProvider {...useAvatars()}><AvatarEditor sprite="rocket"/><AgentAvatar name="前端"/><AgentAvatar name="测试"/></AgentSpriteProvider>
  }
  const { container } = render(<Test/>)
  await user.click(screen.getByText('用于产品'))
  await user.click(screen.getByText('取消'))
  expect(container.querySelector('[data-sprite]')).toBeNull()
  await user.click(screen.getByText('用于产品'))
  await user.click(screen.getByText('测试'))
  await user.click(screen.getByText('应用到产品'))
  expect(Array.from(container.querySelectorAll('[data-sprite]'), el => el.getAttribute('data-sprite'))).toEqual(['drift', 'rocket'])
})
