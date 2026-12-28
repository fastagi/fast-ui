import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { motionKit } from '../gallery/kit-groups'
import { kitCode } from '../gallery/kit'
import { loadKit } from '../gallery/kit-index'
import { kitMarkdown } from '../gallery/pages'
import { Example as Cloud } from '../gallery/examples/frost-cloud'
import { Example as Team } from '../gallery/examples/agent-team'
import { Example as Layer } from '../gallery/examples/layer-stack'
import { Example as Marquee } from '../gallery/examples/logo-marquee'
import { ThinkingLoaderExample } from '../gallery/examples/thinking-loader'
import { SpinnerExample } from '../gallery/examples/spinner'
import { ScheduleExample } from '../gallery/examples/empty-state'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

it('the motion collection contains unique standalone bilingual examples', async () => {
  expect(new Set(motionKit.map((doc) => doc.slug)).size).toBe(28)
  for (const info of motionKit) {
    const doc = await loadKit(info.slug)
    const en = kitCode(doc, true)
    expect(en, info.slug).not.toEqual(doc.code)
    expect(await kitMarkdown(info, true)).toContain(en.trim())
    expect(await kitMarkdown(info)).toContain(doc.code.trim())
  }
})

it('cloud settings survive language changes and can be operated with the keyboard', async () => {
  const user = userEvent.setup()
  const view = render(<Cloud />)
  const button = screen.getByRole('button', { name: '暖色' })
  button.focus()
  await user.keyboard(' ')
  view.rerender(<Cloud en />)
  expect(screen.getByRole('button', { name: 'Warm' }).getAttribute('aria-pressed')).toBe('true')
  expect(document.activeElement).toBe(button)
  expect(screen.getByRole('img', { name: 'Frosted cloud' })).toBeTruthy()
})

it('reduced motion presents the completed team, stable layers and final loader results', () => {
  const normal = window.matchMedia.bind(window)
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => Object.defineProperty(normal(query), 'matches', { value: query.includes('reduced-motion'), configurable: true }))
  vi.useFakeTimers()
  render(<><Team en /><ThinkingLoaderExample en /><Layer en /><Marquee en /></>)
  expect(screen.getByRole('img', { name: /Design, development/ }).getAttribute('data-phase')).toBe('team')
  expect(screen.getByText('Plan ready')).toBeTruthy()
  expect(screen.getByRole('region', { name: 'Workspace tools' }).tabIndex).toBe(-1)
  act(() => vi.advanceTimersByTime(9000))
  expect(screen.getByRole('tab', { selected: true }).textContent).toContain('Events')
})

it('does not keep updating completed or unmounted task feedback', () => {
  vi.useFakeTimers()
  const view = render(<SpinnerExample en />)
  const action = screen.getByRole('button', { name: 'Check repository' })
  fireEvent.click(action)
  expect(action.getAttribute('aria-disabled')).toBe('true')
  for (let i = 0; i < 3; i++) act(() => vi.advanceTimersByTime(1100))
  expect(action.textContent).toContain('Run again')
  fireEvent.click(action)
  view.unmount()
  expect(vi.getTimerCount()).toBe(0)
})

it('the empty-state form keeps unsent input and restores focus on reset', async () => {
  const user = userEvent.setup()
  render(<ScheduleExample en />)
  await user.click(screen.getByText('Schedule a task'))
  await user.clear(screen.getByRole('textbox'))
  await user.type(screen.getByRole('textbox'), 'Verify{Escape}')
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Schedule a task' }))
  await user.click(screen.getByText('Schedule a task'))
  expect(screen.getByRole<HTMLInputElement>('textbox').value).toBe('Verify')
  await user.click(screen.getByText('Create task'))
  expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Search tasks' }))
  await user.click(screen.getByText('Reset demo'))
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Schedule a task' }))
})

it('static text in the two upstream illustrations round-trips between languages', async () => {
  for (const [slug, zh, en] of [['ghosted-chat', '暂无新消息', 'No new messages'], ['empty-calendar', '加入会议', 'Join meeting']]) {
    const demo = await loadKit(slug)
    const view = render(<>{demo.render(false)}</>)
    expect(screen.getAllByText(zh).length).toBeGreaterThan(0)
    view.rerender(<>{demo.render(true)}</>)
    expect(screen.getAllByText(en).length).toBeGreaterThan(0)
    view.rerender(<>{demo.render(false)}</>)
    expect(screen.getAllByText(zh).length).toBeGreaterThan(0)
    view.unmount()
  }
})

it('changing language does not restart the connection demo', async () => {
  const demo = await loadKit('integration-beam')
  const view = render(<>{demo.render(false)}</>)
  await userEvent.setup().click(screen.getByRole('button', { name: 'Slack，已连接' }))
  expect(screen.getByRole('button', { name: 'Slack，已暂停' }).getAttribute('aria-pressed')).toBe('false')
  view.rerender(<>{demo.render(true)}</>)
  expect(screen.getByRole('button', { name: 'Slack, paused' }).getAttribute('aria-pressed')).toBe('false')
})

it('freezes the final number and title in a detached snapshot without mutating the page', async () => {
  const { settleKitSnapshot } = await import('../gallery/ui/kit-snapshot')
  const view = render(<div data-snapshot-example data-kit="number-ticker">
    <span className="ui-nt"><span className="ui-nt__sr">1,305</span><span className="ui-nt__track">012345</span></span>
  </div>)
  const copy = view.container.cloneNode(true) as HTMLElement
  settleKitSnapshot(copy)
  expect(copy.textContent).toBe('1,305')
  expect(view.container.querySelector('.ui-nt__track')).toBeTruthy()
  const title = document.createElement('div')
  title.innerHTML = '<div data-snapshot-example data-kit="text-reveal"><span class="ui-trv__p" style="opacity:0;filter:blur(8px)">Review</span></div>'
  settleKitSnapshot(title)
  expect(title.querySelector('span')?.style.opacity).toBe('1')
  expect(title.querySelector('span')?.style.filter).toBe('none')
})
